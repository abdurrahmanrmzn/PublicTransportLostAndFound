
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = sessionStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return sessionStorage.getItem("token") || null;
    });

    const [loading, setLoading] = useState(false);

    async function login(email, password) {
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password,
            });

            const { token: accessToken, user: userData } = response.data;

            sessionStorage.setItem("token", accessToken);
            sessionStorage.setItem("user", JSON.stringify(userData));

            setToken(accessToken);
            setUser(userData);

            api.defaults.headers.common.Authorization =
                `Bearer ${accessToken}`;

            return { success: true, user: userData };

        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Unable to connect to the server.",
            };
        } finally {
            setLoading(false);
        }
    }

    function logout() {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        delete api.defaults.headers.common.Authorization;

        setToken(null);
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{ user, token, loading, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
