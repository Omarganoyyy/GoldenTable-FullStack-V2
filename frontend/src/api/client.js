// src/api/client.js
// Matches the actual backend contract: { message, credentials: { accessToken, refreshToken } }
// and routes mounted at /auth, /user, /restaurant with no /api/v1 prefix.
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

// one place that knows how to trade a refresh token for a new pair
export const refreshSession = async (token) => {
    const { data } = await axios.post(
        BASE_URL + '/auth/refresh-token',
        {},
        { headers: { Authorization: 'Bearer ' + token } }
    );
    setTokens(data.credentials);
    return data.credentials;
};

// the backend sends { message } and { error_message, validationError },
// not { error: { message } }. Without this every failure looks identical.
export const errorMessage = (err) =>
    err.response?.data?.error?.message ??
    err.response?.data?.error_message ??
    err.response?.data?.message ??
    err.response?.data?.validationError?.[0]?.details?.[0]?.message ??
    'Something went wrong, try again';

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

        if (error.response?.status !== 401 || original._retry || isRefreshCall || !refreshToken) {
            return Promise.reject(error);
        }

        original._retry = true;

        try {
            if (!refreshing) refreshing = refreshSession(refreshToken);
            const credentials = await refreshing;
            refreshing = null;

            original.headers.Authorization = 'Bearer ' + credentials.accessToken;
            return api(original);
        } catch (err) {
            refreshing = null;
            clearTokens();
            localStorage.removeItem('gt_refresh');
            window.location.href = '/login';
            return Promise.reject(err);
        }
    }
);

export default api;
