import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import api, { setAccessToken } from '../api/client';

const API = "http://localhost:3000";
const AuthContext = createContext(null);

let bootstrapped = false;

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (bootstrapped) return;
        bootstrapped = true;

        (async () => {
            try {
                const { data } = await axios.post(API + '/auth/refresh-token', {}, { withCredentials: true });
                setAccessToken(data.data.accessToken);

                const me = await api.get('/auth/me');
                setUser(me.data.data.user);
            } catch (err) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const login = async (email, password) => {
        const { data } = await axios.post(API + '/auth/login', { email, password }, { withCredentials: true });
        setAccessToken(data.data.accessToken);

        const me = await api.get('/auth/me');
        setUser(me.data.data.user);
        return me.data.data.user;
    };

    const logout = async () => {
        try {
            await axios.post(API + '/auth/logout', {}, { withCredentials: true });
        } catch (err) {
        }
        setAccessToken(null);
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