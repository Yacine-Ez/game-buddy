import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'gamebuddy_token';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) {
            setLoading(false);
            return;
        }

        setAuthToken(token);

        api.get('/me')
            .then(({ data }) => setUser(data.user))
            .catch(() => {
                localStorage.removeItem(TOKEN_KEY);
                setToken('');
                setAuthToken(null);
            })
            .finally(() => setLoading(false));
    }, [token]);

    const persistSession = (nextToken, nextUser) => {
        localStorage.setItem(TOKEN_KEY, nextToken);
        setToken(nextToken);
        setAuthToken(nextToken);
        setUser(nextUser);
    };

    const login = async (payload) => {
        const { data } = await api.post('/login', payload);
        persistSession(data.token, data.user);
        return data;
    };

    const register = async (payload) => {
        const { data } = await api.post('/register', payload);
        persistSession(data.token, data.user);
        return data;
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            localStorage.removeItem(TOKEN_KEY);
            setToken('');
            setAuthToken(null);
            setUser(null);
        }
    };

    const refreshUser = async () => {
        const { data } = await api.get('/me');
        setUser(data.user);
        return data.user;
    };

    const value = useMemo(
        () => ({
            user,
            token,
            loading,
            login,
            register,
            logout,
            setUser,
            refreshUser,
            isAuthenticated: Boolean(token),
        }),
        [user, token, loading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return context;
}
