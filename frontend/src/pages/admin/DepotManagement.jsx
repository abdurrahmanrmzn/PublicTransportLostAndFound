
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const emptyForm = {
    depotName: "",
    address: "",
    contactNumber: ""
};

function DepotManagement() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [depots, setDepots] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingDepot, setEditingDepot] = useState(null);
    const [formData, setFormData] = useState(emptyForm);

    // DEBOUNCE SEARCH
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // LOAD DEPOTS
    async function loadDepots() {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/depots/admin/all");

            setDepots(response.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve depot information."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDepots();
    }, []);

    // OPEN ADD FORM
    function openAddForm() {
        setEditingDepot(null);
        setFormData(emptyForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    }

    // OPEN EDIT FORM
    function openEditForm(depot) {
        setEditingDepot(depot);

        setFormData({
            depotName: depot.depot_name,
            address: depot.address,
            contactNumber: depot.contact_number || ""
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    }

    // FORM INPUT HANDLING
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // ADD / UPDATE DEPOT
    async function handleSubmit(e) {
        e.preventDefault();

        if (!formData.depotName.trim() || !formData.address.trim()) {
            setError("Depot name and address are required.");
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const payload = {
                depotName: formData.depotName.trim(),
                address: formData.address.trim(),
                contactNumber: formData.contactNumber.trim()
            };

            let response;

            if (editingDepot) {
                response = await api.put(
                    `/depots/admin/${editingDepot.depot_id}`,
                    payload
                );
            } else {
                response = await api.post(
                    "/depots/admin",
                    payload
                );
            }

            setSuccess(response.data.message);
            setShowForm(false);
            setFormData(emptyForm);
            setEditingDepot(null);

            await loadDepots();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save depot information."
            );
        } finally {
            setProcessing(false);
        }
    }

    // ACTIVATE / DEACTIVATE DEPOT
    async function handleStatusChange(depot) {
        const newStatus = !depot.is_active;

        const action = newStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${depot.depot_name}?`
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const response = await api.patch(
                `/depots/admin/${depot.depot_id}/status`,
                {
                    isActive: newStatus
                }
            );

            setSuccess(response.data.message);

            await loadDepots();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update depot status."
            );
        } finally {
            setProcessing(false);
        }
    }

    // LOGOUT
    async function handleLogout() {
        await logout();
        navigate("/login", { replace: true });
    }

    // SEARCH FILTER
    const filteredDepots = depots.filter(depot =>
        depot.depot_name
            .toLowerCase()
            .includes(debouncedSearch.trim().toLowerCase())
    );

    // SUMMARY COUNTS
    const totalActive = depots.filter(
        depot => depot.is_active
    ).length;

    const totalInactive = depots.filter(
        depot => !depot.is_active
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
                            Depot Management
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
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            Depot Management
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Add, update and manage transport depots.
                        </p>
                    </div>

                    <button
                        onClick={openAddForm}
                        className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        + Add New Depot
                    </button>

                </div>

                {/* SUMMARY CARDS */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

                    {[
                        {
                            title: "Total Depots",
                            value: depots.length,
                            color: "text-blue-700"
                        },
                        {
                            title: "Active Depots",
                            value: totalActive,
                            color: "text-green-700"
                        },
                        {
                            title: "Inactive Depots",
                            value: totalInactive,
                            color: "text-red-600"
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

                {/* ADD / EDIT FORM */}
                {showForm && (
                    <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">

                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">
                                    {editingDepot ? "Edit Depot" : "Add New Depot"}
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the depot information below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setError("");
                                }}
                                className="text-sm font-medium text-slate-500 hover:text-red-600"
                            >
                                Close
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Depot Name *
                                    </label>

                                    <input
                                        type="text"
                                        name="depotName"
                                        value={formData.depotName}
                                        onChange={handleChange}
                                        maxLength={150}
                                        required
                                        placeholder="Enter depot name"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Contact Number
                                    </label>

                                    <input
                                        type="text"
                                        name="contactNumber"
                                        value={formData.contactNumber}
                                        onChange={handleChange}
                                        maxLength={30}
                                        placeholder="Enter contact number"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Address *
                                    </label>

                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        maxLength={300}
                                        required
                                        rows={3}
                                        placeholder="Enter depot address"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                            </div>

                            <div className="mt-6 flex justify-end gap-3">

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    disabled={processing}
                                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {processing
                                        ? "Saving..."
                                        : editingDepot
                                            ? "Update Depot"
                                            : "Add Depot"}
                                </button>

                            </div>

                        </form>
                    </section>
                )}

                {/* DEPOT TABLE */}
                <section className="rounded-xl bg-white shadow-sm">

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">

                        <div>
                            <h3 className="text-lg font-bold text-slate-800">
                                Registered Depots
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                View and manage all transport depots.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search depot name..."
                                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-64"
                            />

                            <button
                                onClick={loadDepots}
                                disabled={loading || processing}
                                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Refresh
                            </button>
                        </div>

                    </div>

                    {loading ? (
                        <div className="p-10 text-center text-slate-500">
                            Loading depots...
                        </div>
                    ) : filteredDepots.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="font-medium text-slate-700">
                                No depots found
                            </p>

                            <p className="mt-2 text-sm text-slate-500">
                                Try another search or add a new depot.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">

                            <table className="w-full text-left text-sm">

                                <thead className="bg-slate-50 text-slate-600">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">
                                            Depot
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Address
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Contact Number
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Registered
                                        </th>

                                        <th className="px-6 py-4 font-semibold">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 text-center font-semibold">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredDepots.map(depot => (
                                        <tr key={depot.depot_id}>

                                            <td className="px-6 py-4 font-semibold text-slate-800">
                                                {depot.depot_name}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {depot.address}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {depot.contact_number || "—"}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {new Date(
                                                    depot.created_at
                                                ).toLocaleDateString()}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    depot.is_active
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}>
                                                    {depot.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">

                                                    <button
                                                        onClick={() => openEditForm(depot)}
                                                        disabled={processing}
                                                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => handleStatusChange(depot)}
                                                        disabled={processing}
                                                        className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                                                            depot.is_active
                                                                ? "bg-red-600 hover:bg-red-700"
                                                                : "bg-green-600 hover:bg-green-700"
                                                        }`}
                                                    >
                                                        {depot.is_active ? "Deactivate" : "Activate"}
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

export default DepotManagement;
