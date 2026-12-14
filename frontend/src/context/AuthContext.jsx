
import { createContext, useContext, useEffect, useState } from 'react';
import api, { setTokens, clearTokens, refreshSession } from '../api/client';

const AuthContext = createContext(null);
const REFRESH_KEY = 'gt_refresh';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Shared authentication function for login and email verification.
    const completeLogin = async (credentials) => {
        if (!credentials?.accessToken || !credentials?.refreshToken) {
            throw new Error('Invalid authentication credentials');
        }

        setTokens(credentials);

        localStorage.setItem(
            REFRESH_KEY,
            credentials.refreshToken
        );

        try {
            const { data } = await api.get('/user/profile');

            setUser(data.user);

            return data.user;
        } catch (error) {
            localStorage.removeItem(REFRESH_KEY);
            clearTokens();
            setUser(null);
            throw error;
        }
    };

    useEffect(() => {
        const stored = localStorage.getItem(REFRESH_KEY);

        if (!stored) {
            setLoading(false);
            return;
        }

        (async () => {
            try {
                const credentials = await refreshSession(stored);

                if (!credentials?.accessToken || !credentials?.refreshToken) {
                    throw new Error('Invalid authentication credentials');
                }

                localStorage.setItem(
                    REFRESH_KEY,
                    credentials.refreshToken
                );

                const { data } = await api.get('/user/profile');

                setUser(data.user);

            } catch (error) {
                localStorage.removeItem(REFRESH_KEY);
                clearTokens();
                setUser(null);

            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // Normal login.
    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', {
            email,
            password
        });

        return completeLogin(data.credentials);
    };

    // Logout.
    const logout = async () => {
        try {
            await api.post('/user/logout');
        } catch (error) {
            // Clear local authentication regardless.
        }

        localStorage.removeItem(REFRESH_KEY);
        clearTokens();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                completeLogin
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);

    if (!ctx) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return ctx;
}
