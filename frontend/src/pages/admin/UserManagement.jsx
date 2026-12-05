
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function UserManagement() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [role, setRole] = useState("All");

    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // DEBOUNCE SEARCH INPUT
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // LOAD USERS
    async function loadUsers() {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (role !== "All") {
                params.role = role;
            }

           if (debouncedSearch.trim()) {
                params.search = debouncedSearch.trim();
            }

            const response = await api.get("/admin/users", {
                params
            });

            setUsers(response.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve user information."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
    loadUsers();
    }, [role, debouncedSearch]);

    // ACTIVATE / DEACTIVATE USER
    async function handleStatusChange(selectedUser) {
        const newStatus = !selectedUser.is_active;

        const action = newStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${selectedUser.full_name}'s account?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(selectedUser.user_id);
            setError("");
            setSuccess("");

            const response = await api.patch(
                `/admin/users/${selectedUser.user_id}/status`,
                {
                    isActive: newStatus
                }
            );

            setSuccess(response.data.message);

            await loadUsers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update the user account."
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

    // STATUS BADGE
    function getStatus(userItem) {
        if (
            userItem.role === "DepotStaff" &&
            !userItem.is_approved
        ) {
            return {
                label: "Pending Approval",
                style: "bg-orange-100 text-orange-700"
            };
        }

        if (userItem.is_active) {
            return {
                label: "Active",
                style: "bg-green-100 text-green-700"
            };
        }

        return {
            label: "Deactivated",
            style: "bg-red-100 text-red-700"
        };
    }
    

    // SUMMARY COUNTS
    const totalPassengers = users.filter(
        item => item.role === "Passenger"
    ).length;

    const totalStaff = users.filter(
        item => item.role === "DepotStaff"
    ).length;

    const pendingUsers = users.filter(
        item => item.role === "DepotStaff" && !item.is_approved
    ).length;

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
                            User Management
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold">
                                {user?.fullName}
                            </p>

                            <p className="text-xs text-slate-300">
                                Administrator
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/admin/dashboard")}
                            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-600"
                        >
                            Dashboard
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

                {/* PAGE INTRODUCTION */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-800">
                        User Management
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        View, search and manage Passenger and Depot Staff accounts.
                    </p>
                </div>

                {/* SUMMARY CARDS */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    {[
                        {
                            title: "Total Users",
                            value: users.length,
                            color: "text-blue-700"
                        },
                        {
                            title: "Passengers",
                            value: totalPassengers,
                            color: "text-purple-700"
                        },
                        {
                            title: "Depot Staff",
                            value: totalStaff,
                            color: "text-green-700"
                        },
                        {
                            title: "Pending Approval",
                            value: pendingUsers,
                            color: "text-orange-600"
                        }
                    ].map(card => (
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

                {/* MESSAGES */}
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

                {/* USER TABLE */}
                <section className="rounded-xl bg-white shadow-sm">

                    {/* TABLE HEADER */}
                    <div className="border-b border-slate-200 p-6">

                        <div className="mb-5">
                            <h3 className="text-lg font-bold text-slate-800">
                                Registered Users
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage account access and view registration details.
                            </p>
                        </div>

                        {/* SEARCH AND FILTER */}
                        <div className="flex flex-col gap-3 sm:flex-row">

                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search by name or email..."
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <select
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-52"
                            >
                                <option value="All">All Users</option>
                                <option value="Passenger">Passengers</option>
                                <option value="DepotStaff">Depot Staff</option>
                            </select>

                            <button
                                onClick={loadUsers}
                                disabled={loading || processingId !== null}
                                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Refresh
                            </button>

                        </div>
                    </div>

                    {/* TABLE CONTENT */}
                    {loading ? (
                        <div className="p-10 text-center text-slate-500">
                            Loading users...
                        </div>
                    ) : users.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="font-medium text-slate-700">
                                No users found
                            </p>

                            <p className="mt-2 text-sm text-slate-500">
                                Try changing your search or role filter.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">

                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 text-slate-600">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">
                                            User
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Role
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Assigned Depot
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Registered
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 text-center font-semibold">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {users.map(item => {
                                        const status = getStatus(item);

                                        const isPending =
                                            item.role === "DepotStaff" &&
                                            !item.is_approved;

                                        return (
                                            <tr key={item.user_id}>

                                                <td className="px-6 py-4">
                                                    <p className="font-semibold text-slate-800">
                                                        {item.full_name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {item.email}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="text-slate-700">
                                                        {item.role === "DepotStaff"
                                                            ? "Depot Staff"
                                                            : "Passenger"}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-slate-600">
                                                    {item.depot_name || "—"}
                                                </td>

                                                <td className="px-6 py-4 text-slate-600">
                                                    {new Date(
                                                        item.created_at
                                                    ).toLocaleDateString()}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${status.style}`}>
                                                        {status.label}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-center">

                                                    {isPending ? (
                                                        <span className="text-xs text-slate-400">
                                                            Awaiting approval
                                                        </span>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleStatusChange(item)}
                                                            disabled={processingId !== null}
                                                            className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                                                                item.is_active
                                                                    ? "bg-red-600 hover:bg-red-700"
                                                                    : "bg-green-600 hover:bg-green-700"
                                                            }`}
                                                        >
                                                            {processingId === item.user_id
                                                                ? "Processing..."
                                                                : item.is_active
                                                                    ? "Deactivate"
                                                                    : "Activate"}
                                                        </button>
                                                    )}

                                                </td>

                                            </tr>
                                        );
                                    })}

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

export default UserManagement;
