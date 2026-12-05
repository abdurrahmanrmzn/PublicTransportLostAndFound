
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [pendingStaff, setPendingStaff] = useState([]);
    const [stats, setStats] = useState({
        totalPassengers: 0,
        totalDepotStaff: 0,
        totalActiveDepots: 0,
        pendingStaff: 0
    });

    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // LOAD DASHBOARD DATA
    async function loadDashboardData() {
        try {
            setError("");

            const [statsResponse, staffResponse] = await Promise.all([
                api.get("/auth/admin/dashboard-stats"),
                api.get("/auth/admin/pending-depot-staff")
            ]);

            setStats(statsResponse.data);
            setPendingStaff(staffResponse.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard information."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboardData();
    }, []);

    // APPROVE STAFF
    async function handleApprove(userId) {
        try {
            setProcessingId(userId);
            setError("");
            setSuccess("");

            const response = await api.patch(
                `/auth/admin/approve-depot-staff/${userId}`
            );

            setSuccess(response.data.message);

            await loadDashboardData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to approve this account."
            );
        } finally {
            setProcessingId(null);
        }
    }

    // REJECT STAFF
    async function handleReject(userId) {
        const confirmed = window.confirm(
            "Are you sure you want to reject this registration? The pending account will be permanently deleted."
        );

        if (!confirmed) return;

        try {
            setProcessingId(userId);
            setError("");
            setSuccess("");

            const response = await api.delete(
                `/auth/admin/reject-depot-staff/${userId}`
            );

            setSuccess(response.data.message);

            await loadDashboardData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reject this registration."
            );
        } finally {
            setProcessingId(null);
        }
    }

    // LOGOUT
    async function handleLogout() {
        await logout();
        navigate("/login", { replace: true });
    }

    // SUMMARY CARD
    const summaryCards = [
        {
            title: "Total Passengers",
            value: stats.totalPassengers,
            color: "text-blue-700"
        },
        {
            title: "Approved Depot Staff",
            value: stats.totalDepotStaff,
            color: "text-green-700"
        },
        {
            title: "Active Depots",
            value: stats.totalActiveDepots,
            color: "text-purple-700"
        },
        {
            title: "Pending Registrations",
            value: stats.pendingStaff,
            color: "text-orange-600"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}
            <header className="bg-slate-900 text-white shadow">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
                    <div>
                        <h1 className="text-2xl font-bold">
                            TransitFind Admin
                        </h1>
                        <p className="mt-1 text-sm text-slate-300">
                            Administration Dashboard
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold">
                                {user?.fullName}
                            </p>
                            <p className="text-xs text-slate-300">
                                Administrator
                            </p>
                        </div>
                        <button
                            onClick={() => navigate("/admin/users")}
                            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-600"
                        >
                            Manage Users
                        </button>

                        <button
                            onClick={() => navigate("/admin/depots")}
                            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-600"
                        >
                            Manage Depots
                        </button>

                        <button
                            onClick={handleLogout}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-700"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

                {/* WELCOME */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-800">
                        Welcome, Administrator
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage users, depots and Depot Staff registrations.
                    </p>
                </div>

                {/* DASHBOARD STATISTICS */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    {summaryCards.map((card) => (
                        <div
                            key={card.title}
                            className="rounded-xl bg-white p-6 shadow-sm"
                        >
                            <p className="text-sm font-medium text-slate-500">
                                {card.title}
                            </p>

                            <p className={`mt-3 text-3xl font-bold ${card.color}`}>
                                {loading ? "..." : card.value}
                            </p>
                        </div>
                    ))}

                </div>

                {/* ADMIN PROFILE */}
                <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">
                        Administrator
                    </p>

                    <p className="mt-2 text-lg font-semibold text-slate-800">
                        {user?.fullName}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        {user?.email}
                    </p>
                </div>

                {/* NOTIFICATIONS */}
                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {/* STAFF APPROVALS */}
                <section className="rounded-xl bg-white shadow-sm">

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">
                                Pending Depot Staff Registrations
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Review and manage staff account requests.
                            </p>
                        </div>

                        <button
                            onClick={loadDashboardData}
                            disabled={loading || processingId !== null}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-slate-500">
                            Loading registrations...
                        </div>
                    ) : pendingStaff.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="font-medium text-slate-700">
                                No pending registrations
                            </p>

                            <p className="mt-2 text-sm text-slate-500">
                                New Depot Staff requests will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 text-slate-600">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">
                                            Staff Member
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Email
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Assigned Depot
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Registered
                                        </th>

                                        <th className="px-6 py-4 text-center font-semibold">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {pendingStaff.map((staff) => (
                                        <tr key={staff.user_id}>

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {staff.full_name}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {staff.email}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {staff.depot_name}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {new Date(
                                                    staff.created_at
                                                ).toLocaleDateString()}
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">

                                                    <button
                                                        onClick={() =>
                                                            handleApprove(staff.user_id)
                                                        }
                                                        disabled={processingId !== null}
                                                        className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        {processingId === staff.user_id
                                                            ? "Processing..."
                                                            : "Approve"}
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleReject(staff.user_id)
                                                        }
                                                        disabled={processingId !== null}
                                                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                                    >
                                                        {processingId === staff.user_id
                                                            ? "Processing..."
                                                            : "Reject"}
                                                    </button>

                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </section>

                <p className="mt-8 text-center text-xs text-slate-400">
                    TransitFind — Public Transport Lost and Found System
                </p>

            </main>
        </div>
    );
}

export default AdminDashboard;
