import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL;
const API = BASE_URL + '/api/v1';

let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };

const api = axios.create({
    baseURL: API,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = 'Bearer ' + accessToken;
    return config;
});

let refreshing = null;

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;

        if (error.response?.status !== 401 || original._retry) {
            return Promise.reject(error);
        }

        original._retry = true;

        try {
            if (!refreshing) refreshing = axios.post(API + '/auth/refresh', {}, { withCredentials: true });
            const { data } = await refreshing;
            refreshing = null;

            const newToken = data.data.accessToken;
            setAccessToken(newToken);
            original.headers.Authorization = 'Bearer ' + newToken;
            return api(original);
        } catch (err) {
            refreshing = null;
            setAccessToken(null);
            window.location.href = '/login';
            return Promise.reject(err);
        }
    }
);

export default api;