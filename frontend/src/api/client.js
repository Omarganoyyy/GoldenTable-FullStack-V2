import axios from 'axios';

export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

let accessToken = null;
let refreshToken = null;

export const setTokens = (credentials) => {
    accessToken = credentials?.accessToken ?? null;
    refreshToken = credentials?.refreshToken ?? null;
};

export const clearTokens = () => {
    accessToken = null;
    refreshToken = null;
};

export const getRefreshToken = () => refreshToken;

export const refreshSession = async (token) => {
    const { data } = await axios.post(
        BASE_URL + '/auth/refresh-token',
        {},
        { headers: { Authorization: 'Bearer ' + token } }
    );
    setTokens(data.credentials);
    if (data.credentials?.refreshToken) localStorage.setItem('gt_refresh', data.credentials.refreshToken);
    return data.credentials;
};

export const errorMessage = (err) => {
    const data = err?.response?.data;
    const validationMessage = data?.validationError?.flatMap((item) => item.details ?? [])[0]?.message;
    return validationMessage ?? data?.error?.message ?? data?.message ??
        data?.error_message ??
        (err?.request ? 'Unable to reach the server. Check your connection and try again.' : err?.message || 'Something went wrong. Please try again.');
};

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = 'Bearer ' + accessToken;
    return config;
});

let refreshing = null;

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        const isRefreshCall = original?.url?.includes('/auth/refresh-token');

        if (error.response?.status !== 401 || !original || original._retry || isRefreshCall || !refreshToken) {
            return Promise.reject(error);
        }

        original._retry = true;

        try {
            if (!refreshing) refreshing = refreshSession(refreshToken).finally(() => { refreshing = null; });
            const credentials = await refreshing;

            original.headers.Authorization = 'Bearer ' + credentials.accessToken;
            return api(original);
        } catch (err) {
            clearTokens();
            localStorage.removeItem('gt_refresh');
            window.location.href = '/login';
            return Promise.reject(err);
        }
    }
);

export default api;
