
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function DepotDashboard() {
    const { user, logout } = useAuth();

    const [pendingItems, setPendingItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmingId, setConfirmingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load pending found items
    async function loadPendingItems() {
        try {
            setError("");

            const response = await api.get("/found-items/pending");

            setPendingItems(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load pending found items."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPendingItems();
    }, []);

    // Confirm physical receipt
    async function handleConfirmReceipt(itemId) {
        const confirmed = window.confirm(
            `Confirm that Found Item #${itemId} has been physically received at your depot?`
        );

        if (!confirmed) return;

        setConfirmingId(itemId);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/found-items/${itemId}/confirm-receipt`
            );

            setSuccess(response.data.message);

            // Remove confirmed item from pending list
            setPendingItems((prev) =>
                prev.filter((item) => item.found_item_id !== itemId)
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to confirm item receipt."
            );
        } finally {
            setConfirmingId(null);
        }
    }

    const cardClass =
        "rounded-xl bg-white p-6 shadow-sm";

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Header */}
            <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-blue-700">
                        Lost & Found
                    </h1>

                    <p className="text-sm text-slate-500">
                        Depot Staff Portal
                    </p>
                </div>

                <button
                    onClick={logout}
                    className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
                >
                    Logout
                </button>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">

                {/* Welcome */}
                <h2 className="text-3xl font-bold text-slate-800">
                    Welcome, {user?.fullName}
                </h2>

                <p className="mt-2 text-slate-600">
                    Manage found items and passenger claims at your depot.
                </p>

                {/* Dashboard summary */}
                <div className="mt-8 grid gap-6 md:grid-cols-3">

                    <div className={cardClass}>
                        <p className="text-sm text-slate-500">
                            Pending Found Items
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-blue-700">
                            {loading ? "..." : pendingItems.length}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Reports awaiting depot confirmation.
                        </p>
                    </div>

                    <div className={cardClass}>
                        <p className="text-sm text-slate-500">
                            Manage Claims
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-blue-700">
                            —
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Review passenger claims and verify ownership.
                        </p>
                    </div>

                    <div className={cardClass}>
                        <p className="text-sm text-slate-500">
                            Collected Items
                        </p>

                        <h3 className="mt-3 text-3xl font-bold text-blue-700">
                            —
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            View items successfully returned to passengers.
                        </p>
                    </div>

                </div>

                {/* Pending items */}
                <section className="mt-10">

                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-slate-800">
                            Pending Found Items
                        </h2>

                        <button
                            onClick={loadPendingItems}
                            disabled={loading}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Refresh
                        </button>
                    </div>

                    {success && (
                        <div className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                            {success}
                        </div>
                    )}

                    {error && (
                        <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <p className="mt-6 text-slate-500">
                            Loading pending items...
                        </p>
                    ) : pendingItems.length === 0 ? (
                        <div className="mt-6 rounded-xl bg-white p-8 text-center shadow-sm">
                            <h3 className="font-semibold text-slate-700">
                                No Pending Found Items
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                There are currently no reports awaiting depot confirmation.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-6 grid gap-6 md:grid-cols-2">

                            {pendingItems.map((item) => (
                                <div
                                    key={item.found_item_id}
                                    className="rounded-xl bg-white p-6 shadow-sm"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-800">
                                                Found Item #{item.found_item_id}
                                            </h3>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {item.category_name}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
                                            Pending
                                        </span>
                                    </div>

                                    <div className="mt-5 space-y-2 text-sm text-slate-600">
                                        <p>
                                            <strong>Description:</strong>{" "}
                                            {item.description}
                                        </p>

                                        <p>
                                            <strong>Colour:</strong>{" "}
                                            {item.colour || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Transport:</strong>{" "}
                                            {item.transport_type}
                                        </p>

                                        <p>
                                            <strong>Route:</strong>{" "}
                                            {item.route_name || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Location:</strong>{" "}
                                            {item.location_name || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Date Found:</strong>{" "}
                                            {new Date(item.found_date).toLocaleDateString()}
                                        </p>

                                        <p>
                                            <strong>Reported By:</strong>{" "}
                                            {item.reporter_name}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() =>
                                            handleConfirmReceipt(item.found_item_id)
                                        }
                                        disabled={confirmingId === item.found_item_id}
                                        className="mt-6 w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {confirmingId === item.found_item_id
                                            ? "Confirming..."
                                            : "Confirm Physical Receipt"}
                                    </button>
                                </div>
                            ))}

                        </div>
                    )}

                </section>
            </main>
        </div>
    );
}

export default DepotDashboard;
