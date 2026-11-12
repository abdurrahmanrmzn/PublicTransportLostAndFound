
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
    const [claims, setClaims] = useState([]);
    const [claimsLoading, setClaimsLoading] = useState(true);
    const [pendingClaimsCount, setPendingClaimsCount] = useState(0);
    const [collectedItemsCount, setCollectedItemsCount] = useState(0);
    const [reviewingId, setReviewingId] = useState(null);
    const [collectionItems, setCollectionItems] = useState([]);
    const [collectionLoading, setCollectionLoading] = useState(true);
    const [collectingId, setCollectingId] = useState(null);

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

        // Load claims belonging to this depot
    async function loadClaims() {
        try {
            setError("");

            const response = await api.get("/claims");

            const pendingClaims = response.data.filter(
                (claim) => claim.status === "Pending"
            );

            const collectedItems = response.data.filter(
                (claim) => claim.found_item_status === "Collected"
            );

            setClaims(pendingClaims);
            setPendingClaimsCount(pendingClaims.length);
            setCollectedItemsCount(collectedItems.length);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load passenger claims."
            );
        } finally {
            setClaimsLoading(false);
        }
    }

    // Load approved claims awaiting collection
    async function loadCollectionItems() {
        try {
            setError("");

            const response = await api.get("/claims/awaiting-collection");

            setCollectionItems(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load items awaiting collection."
            );
        } finally {
            setCollectionLoading(false);
        }
    }

        useEffect(() => {
            loadPendingItems();
            loadClaims();
            loadCollectionItems();
        }, []);

        // Approve or reject a passenger claim
    async function handleReviewClaim(claimId, decision) {
        const confirmed = window.confirm(
            `Are you sure you want to ${decision} Claim #${claimId}?`
        );

        if (!confirmed) return;

        setReviewingId(claimId);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/claims/${claimId}/review`,
                { decision }
            );

            setSuccess(response.data.message);

            // Refresh claims after review
            await loadClaims();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to review passenger claim."
            );
        } finally {
            setReviewingId(null);
        }
    }

    // Confirm physical handover to the passenger
    async function handleConfirmCollection(itemId) {
        const confirmed = window.confirm(
            `Confirm that Found Item #${itemId} has been physically handed over to the passenger?`
        );

        if (!confirmed) return;

        setCollectingId(itemId);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/found-items/${itemId}/confirm-collection`
            );

            setSuccess(response.data.message);

            // Remove the collected item from the awaiting list
            setCollectionItems((prev) =>
                prev.filter((item) => item.found_item_id !== itemId)
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to confirm item collection."
            );
        } finally {
            setCollectingId(null);
        }
    }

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
                            {claimsLoading ? "..." : pendingClaimsCount}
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
                            {claimsLoading ? "..." : collectedItemsCount}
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
                                            <strong>Starting Point:</strong>{" "}
                                            {item.start_point || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Destination:</strong>{" "}
                                            {item.end_point || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Specific Location:</strong>{" "}
                                            {item.location_details || "Not specified"}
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

                                    {/* Uploaded item images */}
                                    <div className="mt-5">
                                        <h4 className="mb-3 text-sm font-semibold text-slate-700">
                                            Item Photos
                                        </h4>

                                        {item.images?.length > 0 ? (
                                            <div className="grid grid-cols-3 gap-3">
                                                {item.images.map((image) => (
                                                    <a
                                                        key={image.image_id}
                                                        href={`http://localhost:5000${image.image_path}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <img
                                                            src={`http://localhost:5000${image.image_path}`}
                                                            alt={`Found item ${item.found_item_id}`}
                                                            className="h-28 w-full rounded-lg border border-slate-200 object-cover hover:opacity-80"
                                                        />
                                                    </a>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-500">
                                                No photos uploaded.
                                            </p>
                                        )}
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

                {/* Pending Claims */}
                <section className="mt-12">

                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-slate-800">
                            Pending Passenger Claims
                        </h2>

                        <button
                            onClick={loadClaims}
                            disabled={claimsLoading}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Refresh Claims
                        </button>
                    </div>

                    {claimsLoading ? (
                        <p className="mt-6 text-slate-500">
                            Loading passenger claims...
                        </p>
                    ) : claims.length === 0 ? (
                        <div className="mt-6 rounded-xl bg-white p-8 text-center shadow-sm">
                            <h3 className="font-semibold text-slate-700">
                                No Pending Claims
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                There are currently no passenger claims awaiting review.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-6 grid gap-6 md:grid-cols-2">

                            {claims.map((claim) => (
                                <div
                                    key={claim.claim_id}
                                    className="rounded-xl bg-white p-6 shadow-sm"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-800">
                                                Claim #{claim.claim_id}
                                            </h3>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Found Item #{claim.found_item_id}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
                                            Pending
                                        </span>
                                    </div>

                                    <div className="mt-5 space-y-3 text-sm text-slate-600">

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Claimant
                                            </p>
                                            <p>{claim.claimant_name}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Found Item Description
                                            </p>
                                            <p>{claim.found_item_description}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Passenger's Lost Item
                                            </p>
                                            <p>{claim.lost_item_description}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Ownership Evidence
                                            </p>
                                            <p className="whitespace-pre-wrap">
                                                {claim.evidence}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Submitted Date
                                            </p>
                                            <p>
                                                {new Date(claim.created_at).toLocaleDateString()}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="mt-6 flex gap-3">

                                        <button
                                            onClick={() =>
                                                handleReviewClaim(claim.claim_id, "approve")
                                            }
                                            disabled={reviewingId === claim.claim_id}
                                            className="flex-1 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                        >
                                            {reviewingId === claim.claim_id
                                                ? "Processing..."
                                                : "Approve"}
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleReviewClaim(claim.claim_id, "reject")
                                            }
                                            disabled={reviewingId === claim.claim_id}
                                            className="flex-1 rounded-lg bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                        >
                                            {reviewingId === claim.claim_id
                                                ? "Processing..."
                                                : "Reject"}
                                        </button>

                                    </div>
                                </div>
                            ))}

                        </div>
                    )}
                </section>

                {/* Awaiting Collection */}
                <section className="mt-12">

                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-slate-800">
                            Awaiting Collection
                        </h2>

                        <button
                            onClick={loadCollectionItems}
                            disabled={collectionLoading}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Refresh
                        </button>
                    </div>

                    {collectionLoading ? (
                        <p className="mt-6 text-slate-500">
                            Loading items awaiting collection...
                        </p>
                    ) : collectionItems.length === 0 ? (
                        <div className="mt-6 rounded-xl bg-white p-8 text-center shadow-sm">
                            <h3 className="font-semibold text-slate-700">
                                No Items Awaiting Collection
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                There are currently no approved items awaiting passenger collection.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-6 grid gap-6 md:grid-cols-2">

                            {collectionItems.map((item) => (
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
                                                Claim #{item.claim_id}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                                            Awaiting Collection
                                        </span>
                                    </div>

                                    <div className="mt-5 space-y-3 text-sm text-slate-600">

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Item Description
                                            </p>
                                            <p>{item.found_item_description}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Colour
                                            </p>
                                            <p>{item.colour || "Not specified"}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Passenger
                                            </p>
                                            <p>{item.claimant_name}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Passenger ID
                                            </p>
                                            <p>{item.claimant_id}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Ownership Evidence
                                            </p>
                                            <p className="whitespace-pre-wrap">
                                                {item.evidence}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Starting Point
                                            </p>
                                            <p>{item.start_point || "Not specified"}</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold text-slate-700">
                                                Destination
                                            </p>
                                            <p>{item.end_point || "Not specified"}</p>
                                        </div>

                                    </div>

                                    <button
                                        onClick={() =>
                                            handleConfirmCollection(item.found_item_id)
                                        }
                                        disabled={collectingId === item.found_item_id}
                                        className="mt-6 w-full rounded-lg bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {collectingId === item.found_item_id
                                            ? "Processing..."
                                            : "Confirm Physical Collection"}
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
