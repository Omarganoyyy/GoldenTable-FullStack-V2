import axios from 'axios';

export const BASE_URL = 'http://localhost:3000';

export const REFRESH_KEY = 'gt_refresh';

let accessToken = null;
let refreshToken = localStorage.getItem(REFRESH_KEY);

export const setTokens = (credentials) => {
    accessToken = credentials?.accessToken ?? null;
    refreshToken = credentials?.refreshToken ?? null;

    if (credentials?.refreshToken) {
        localStorage.setItem(REFRESH_KEY, credentials.refreshToken);
    }
};

export const clearTokens = () => {
    accessToken = null;
    refreshToken = null;
    localStorage.removeItem(REFRESH_KEY);
};

export const getRefreshToken = () => refreshToken;

export const refreshSession = async (token) => {
    const { data } = await axios.post(
        `${BASE_URL}/auth/refresh-token`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const credentials = data.credentials;

    if (!credentials?.accessToken || !credentials?.refreshToken) {
        throw new Error('Invalid authentication credentials');
    }

    setTokens(credentials);

    return credentials;
};

export const errorMessage = (err) => {
    const data = err?.response?.data;

    const validationMessage =
        data?.validationError?.flatMap(
            (item) => item.details ?? []
        )[0]?.message;

    return (
        validationMessage ??
        data?.error?.message ??
        data?.message ??
        data?.error_message ??
        (err?.request
            ? 'Unable to reach the server. Check your connection and try again.'
            : err?.message || 'Something went wrong. Please try again.')
    );
};

const api = axios.create({
    baseURL: BASE_URL
});

// Attach the access token to every authenticated request.
api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
});

let refreshing = null;

// Handle expired access tokens.
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const original = error.config;

        const isAuthEndpoint = [
            '/auth/login',
            '/auth/refresh-token'
        ].some((endpoint) => original?.url?.includes(endpoint));

        if (
            error.response?.status !== 401 ||
            !original ||
            original._retry ||
            isAuthEndpoint ||
            !refreshToken
        ) {
            return Promise.reject(error);
        }

        original._retry = true;

        try {
            // Reuse an ongoing refresh request instead of sending multiple.
            if (!refreshing) {
                refreshing = refreshSession(refreshToken)
                    .finally(() => {
                        refreshing = null;
                    });
            }

            const credentials = await refreshing;

            original.headers = original.headers ?? {};

            original.headers.Authorization =
                `Bearer ${credentials.accessToken}`;

            return api(original);

        } catch (refreshError) {
            clearTokens();
            window.location.href = '/login';

            return Promise.reject(refreshError);
        }
    }
);

export default api;