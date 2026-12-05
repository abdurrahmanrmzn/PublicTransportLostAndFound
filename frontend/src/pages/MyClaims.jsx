
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function MyClaims() {
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchClaims() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/claims");
                setClaims(response.data || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to retrieve your claims."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchClaims();
    }, []);

    function getClaimStatusClass(status) {
        switch (status) {
            case "Approved":
                return "bg-green-100 text-green-700 ring-green-200";
            case "Rejected":
                return "bg-red-100 text-red-700 ring-red-200";
            default:
                return "bg-amber-100 text-amber-700 ring-amber-200";
        }
    }

    function getCollectionStatus(status) {
        switch (status) {
            case "AwaitingCollection":
                return "Ready for Collection";
            case "Collected":
                return "Collected";
            default:
                return status || "Not Available";
        }
    }

    function getCollectionStatusClass(status) {
        switch (status) {
            case "AwaitingCollection":
                return "bg-blue-100 text-blue-700";
            case "Collected":
                return "bg-green-100 text-green-700";
            default:
                return "bg-slate-100 text-slate-600";
        }
    }

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    if (loading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <p className="text-sm font-medium text-slate-500">
                    Loading your claims...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12">
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="text-red-700">{error}</p>

                    <Link
                        to="/passenger/dashboard"
                        className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Page Heading */}
                <div className="mb-8">
                    <div className="mb-3">
                        <Link
                            to="/passenger/dashboard"
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        My Claims
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Track the progress of your submitted claims and item recovery.
                    </p>
                </div>

                {/* Claim Summary */}
                <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">
                        Total Submitted Claims
                    </p>

                    <p className="mt-2 text-3xl font-bold text-blue-600">
                        {claims.length}
                    </p>
                </div>

                {/* Empty State */}
                {claims.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">
                            📄
                        </div>

                        <h2 className="mt-5 text-xl font-semibold text-slate-800">
                            No Claims Submitted
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Your submitted claims will appear here.
                        </p>

                        <Link
                            to="/passenger/browse-found-items"
                            className="mt-6 inline-flex items-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            Browse Found Items
                        </Link>
                    </div>
                ) : (
                    /* Responsive Claim Grid */
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                        {claims.map((claim) => (
                            <div
                                key={claim.claim_id}
                                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                            >
                                {/* Claim Header */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            Claim Reference
                                        </p>

                                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                                            Claim #{claim.claim_id}
                                        </h2>
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${getClaimStatusClass(claim.status)}`}
                                    >
                                        {claim.status || "Pending"}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col p-5">

                                    {/* Item Comparison */}
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <span className="text-lg">🔎</span>
                                                <h3 className="text-sm font-semibold text-slate-800">
                                                    Your Lost Item
                                                </h3>
                                            </div>

                                            <p className="text-sm leading-relaxed text-slate-600">
                                                {claim.lost_item_description}
                                            </p>
                                        </div>

                                        <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <span className="text-lg">📦</span>
                                                <h3 className="text-sm font-semibold text-slate-800">
                                                    Claimed Found Item
                                                </h3>
                                            </div>

                                            <p className="text-sm leading-relaxed text-slate-600">
                                                {claim.found_item_description}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Claim Evidence */}
                                    <div className="mt-5">
                                        <h3 className="text-sm font-semibold text-slate-800">
                                            Claim Evidence
                                        </h3>

                                        <div className="mt-2 rounded-lg bg-slate-50 p-4">
                                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                                                {claim.evidence || "No evidence provided."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Dates */}
                                    <div className="mt-5 grid grid-cols-1 gap-4 border-b border-slate-100 pb-5 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs font-medium text-slate-400">
                                                Submitted Date
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-slate-700">
                                                {formatDate(claim.created_at)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-medium text-slate-400">
                                                Decision Date
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-slate-700">
                                                {formatDate(claim.reviewed_at)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Collection Status - Approved Claims Only */}
                                    {claim.status === "Approved" && (
                                        <div className="mt-5">
                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Collection Status
                                            </p>

                                            <span
                                                className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getCollectionStatusClass(claim.found_item_status)}`}
                                            >
                                                {getCollectionStatus(claim.found_item_status)}
                                            </span>
                                        </div>
                                    )}

                                    {/* Depot Feedback */}
                                    {claim.decision_notes && (
                                        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                                            <h3 className="text-sm font-semibold text-slate-800">
                                                Depot Staff Feedback
                                            </h3>

                                            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                                                {claim.decision_notes}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                                    <p className="text-xs text-slate-400">
                                        TransitFind · Claim #{claim.claim_id}
                                    </p>
                                </div>
                            </div>
                        ))}

                    </div>
                )}
            </div>
        </div>
    );
}

export default MyClaims;
