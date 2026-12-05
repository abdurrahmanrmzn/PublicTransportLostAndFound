
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [role, setRole] = useState("Passenger");

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        depotId: ""
    });

    const [depots, setDepots] = useState([]);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingDepots, setLoadingDepots] = useState(false);

    // LOAD ACTIVE DEPOTS
    useEffect(() => {
        async function loadDepots() {
            try {
                setLoadingDepots(true);

                const response = await api.get("/depots");
                setDepots(response.data);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load available depots."
                );
            } finally {
                setLoadingDepots(false);
            }
        }

        loadDepots();
    }, []);

    // HANDLE INPUT CHANGES
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    // HANDLE ROLE CHANGE
    function handleRoleChange(e) {
        setRole(e.target.value);
        setError("");

        setFormData((prev) => ({
            ...prev,
            depotId: ""
        }));
    }

    // SUBMIT REGISTRATION
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (role === "DepotStaff" && !formData.depotId) {
            setError("Please select your assigned depot.");
            return;
        }

        try {
            setLoading(true);

            const endpoint =
                role === "Passenger"
                    ? "/auth/register"
                    : "/auth/register-depot-staff";

            const payload = {
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password,
                confirmPassword: formData.confirmPassword
            };

            if (role === "DepotStaff") {
                payload.depotId = Number(formData.depotId);
            }

            const response = await api.post(endpoint, payload);

            navigate("/login", {
                replace: true,
                state: {
                    message: response.data.message
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-8">

            <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

                {/* HEADER */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-blue-700">
                        TransitFind
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Public Transport Lost and Found System
                    </p>
                </div>

                <h2 className="mb-2 text-2xl font-semibold text-slate-800">
                    Create Account
                </h2>

                <p className="mb-6 text-sm text-slate-500">
                    Register to access the TransitFind system.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* ACCOUNT TYPE */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Register As
                        </label>

                        <select
                            value={role}
                            onChange={handleRoleChange}
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="Passenger">
                                Passenger
                            </option>

                            <option value="DepotStaff">
                                Depot Staff
                            </option>
                        </select>
                    </div>

                    {/* FULL NAME */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            minLength={2}
                            maxLength={100}
                            autoComplete="name"
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* EMAIL */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            maxLength={254}
                            autoComplete="email"
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* DEPOT SELECTION */}
                    {role === "DepotStaff" && (
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Assigned Depot
                            </label>

                            <select
                                name="depotId"
                                value={formData.depotId}
                                onChange={handleChange}
                                required
                                disabled={loadingDepots || depots.length === 0}
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            >
                                <option value="">
                                    {loadingDepots
                                        ? "Loading depots..."
                                        : "Select your depot"}
                                </option>

                                {depots.map((depot) => (
                                    <option
                                        key={depot.depot_id}
                                        value={depot.depot_id}
                                    >
                                        {depot.depot_name}
                                    </option>
                                ))}
                            </select>

                            {depots.length === 0 && !loadingDepots && (
                                <p className="mt-2 text-xs text-red-600">
                                    No active depots are currently available.
                                </p>
                            )}
                        </div>
                    )}

                    {/* PASSWORD */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a password"
                                minLength={8}
                                maxLength={128}
                                autoComplete="new-password"
                                required
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-16 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600 hover:text-blue-800"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {/* CONFIRM PASSWORD */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Confirm Password
                        </label>

                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
                                maxLength={128}
                                autoComplete="new-password"
                                required
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-16 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600 hover:text-blue-800"
                            >
                                {showConfirmPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {/* STAFF APPROVAL NOTICE */}
                    {role === "DepotStaff" && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                            Your registration will be submitted for administrator approval. You can log in after your account is approved.
                        </div>
                    )}

                    {/* ERROR */}
                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {/* SUBMIT */}
                    <button
                        type="submit"
                        disabled={
                            loading ||
                            loadingDepots ||
                            (role === "DepotStaff" && depots.length === 0)
                        }
                        className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading
                            ? "Creating Account..."
                            : role === "Passenger"
                                ? "Create Passenger Account"
                                : "Submit Staff Registration"}
                    </button>

                </form>

                {/* LOGIN LINK */}
                <p className="mt-6 text-center text-sm text-slate-600">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-blue-600 hover:text-blue-800"
                    >
                        Sign In
                    </Link>
                </p>

                <p className="mt-6 text-center text-xs text-slate-500">
                    Public Transport Lost and Found Management System
                </p>

            </div>
        </div>
    );
}

export default Register;
