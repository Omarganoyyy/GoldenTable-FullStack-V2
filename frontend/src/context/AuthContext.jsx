import { createContext, useContext, useEffect, useState } from 'react';
import api, { setTokens, clearTokens, refreshSession } from '../api/client';

const AuthContext = createContext(null);
const REFRESH_KEY = 'gt_refresh';

let bootstrapped = false;

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (bootstrapped) return;
        bootstrapped = true;

        const stored = localStorage.getItem(REFRESH_KEY);
        if (!stored) {
            setLoading(false);
            return;
        }

        (async () => {
            try {
                const credentials = await refreshSession(stored);
                localStorage.setItem(REFRESH_KEY, credentials.refreshToken);

                const { data } = await api.get('/user/profile');
                setUser(data.user);
            } catch (err) {
                localStorage.removeItem(REFRESH_KEY);
                clearTokens();
                setUser(null);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        setTokens(data.credentials);
        localStorage.setItem(REFRESH_KEY, data.credentials.refreshToken);

        const profile = await api.get('/user/profile');
        setUser(profile.data.user);
        return profile.data.user;
    };

    const logout = async () => {
        try {
            await api.post('/user/logout');
        } catch (err) {
            // the session is gone locally either way
        }
        localStorage.removeItem(REFRESH_KEY);
        clearTokens();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
