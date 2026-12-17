
import { createContext, useContext, useEffect, useState } from 'react';
import api, {
    setTokens,
    clearTokens,
    refreshSession,
    REFRESH_KEY
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Complete login after receiving credentials.
    const completeLogin = async (credentials) => {
        if (!credentials?.accessToken || !credentials?.refreshToken) {
            throw new Error('Invalid authentication credentials');
        }

        setTokens(credentials);

        localStorage.setItem(REFRESH_KEY, credentials.refreshToken);

        try {
            const { data } = await api.get('/user/profile');

            setUser(data.user);

            return data.user;
        } catch (error) {
            clearTokens();
            localStorage.removeItem(REFRESH_KEY);
            setUser(null);

            throw error;
        }
    };

    // Restore authentication after refreshing the browser.
    useEffect(() => {
        const restoreSession = async () => {
            const storedRefreshToken = localStorage.getItem(REFRESH_KEY);

            if (!storedRefreshToken) {
                setLoading(false);
                return;
            }

            try {
                await refreshSession(storedRefreshToken);

                const { data } = await api.get('/user/profile');

                setUser(data.user);
            } catch (error) {
                clearTokens();
                localStorage.removeItem(REFRESH_KEY);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    // Login.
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
            // Clear local authentication even if the request fails.
        } finally {
            clearTokens();
            localStorage.removeItem(REFRESH_KEY);
            setUser(null);
        }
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
