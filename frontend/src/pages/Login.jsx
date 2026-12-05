
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
    const { login, loading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message;

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        const result = await login(email, password);

        if (!result.success) {
            setError(result.message);
            return;
        }

        if (result.user.role === "Passenger") {
            navigate("/passenger/dashboard");
        } else if (result.user.role === "DepotStaff") {
            navigate("/depot/dashboard");
        } else if (result.user.role === "Admin") {
            navigate("/admin/dashboard");
        } else {
            setError("Your account has an unsupported role.");
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
            <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-blue-700">
                        Lost & Found
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Public Transport Lost and Found System
                    </p>
                </div>

                <h2 className="mb-6 text-2xl font-semibold text-slate-800">
                    Welcome Back
                </h2>
                {successMessage && (
                    <p
                        role="status"
                        className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
                    >
                        {successMessage}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>
                <p className="mt-6 text-center text-sm text-slate-600">
                    Don't have an account?{" "}
                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className="font-semibold text-blue-600 hover:text-blue-800"
                    >
                        Create Account
                    </button>
                </p>

                <p className="mt-6 text-center text-xs text-slate-500">
                    Public Transport Lost and Found Management System
                </p>
            </div>
        </div>
    );
}

export default Login;
