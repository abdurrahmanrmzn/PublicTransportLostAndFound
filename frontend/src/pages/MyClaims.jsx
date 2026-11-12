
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
                return "bg-green-100 text-green-700";
            case "Rejected":
                return "bg-red-100 text-red-700";
            default:
                return "bg-yellow-100 text-yellow-700";
        }
    }

    function getCollectionStatus(status) {
        switch (status) {
            case "AwaitingCollection":
                return "Ready for Collection";
            case "Collected":
                return "Collected";
            case "Published":
                return "Awaiting Claim Decision";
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
                return "bg-gray-100 text-gray-600";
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
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">Loading your claims...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen p-8 text-center">
                <p className="text-red-600">{error}</p>

                <Link
                    to="/passenger/dashboard"
                    className="inline-block mt-4 text-blue-600 hover:underline"
                >
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
            <div className="max-w-6xl mx-auto">

                <div className="mb-8">
                    <Link
                        to="/passenger/dashboard"
                        className="text-sm text-blue-600 hover:underline"
                    >
                        ← Back to Dashboard
                    </Link>

                    <h1 className="text-3xl font-bold text-gray-900 mt-4">
                        My Claims
                    </h1>

                    <p className="text-gray-600 mt-2">
                        Track the progress of your submitted claims.
                    </p>
                </div>

                {claims.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
                        <h2 className="text-xl font-semibold text-gray-800">
                            No Claims Submitted
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Your submitted claims will appear here.
                        </p>

                        <Link
                            to="/passenger/browse-found-items"
                            className="inline-block mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Browse Found Items
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">

                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <p className="text-sm text-gray-500">
                                Total Submitted Claims
                            </p>

                            <p className="text-3xl font-bold text-indigo-600 mt-1">
                                {claims.length}
                            </p>
                        </div>

                        {claims.map((claim) => (
                            <div
                                key={claim.claim_id}
                                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6"
                            >
                                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Claim #{claim.claim_id}
                                    </h2>

                                    <span
                                        className={`px-3 py-1 rounded-full text-sm font-semibold ${getClaimStatusClass(claim.status)}`}
                                    >
                                        {claim.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <h3 className="font-semibold text-gray-800 mb-3">
                                            Your Lost Item
                                        </h3>

                                        <p className="text-sm text-gray-600">
                                            {claim.lost_item_description}
                                        </p>
                                    </div>

                                    <div className="bg-indigo-50 rounded-lg p-4">
                                        <h3 className="font-semibold text-gray-800 mb-3">
                                            Claimed Found Item
                                        </h3>

                                        <p className="text-sm text-gray-600">
                                            {claim.found_item_description}
                                        </p>
                                    </div>

                                </div>

                                <div className="mt-5">
                                    <h3 className="font-semibold text-gray-800">
                                        Claim Evidence
                                    </h3>

                                    <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                                        {claim.evidence}
                                    </p>
                                </div>

                                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Submitted Date
                                        </p>

                                        <p className="text-sm font-medium text-gray-800 mt-1">
                                            {formatDate(claim.created_at)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Decision Date
                                        </p>

                                        <p className="text-sm font-medium text-gray-800 mt-1">
                                            {formatDate(claim.reviewed_at)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-gray-200 pt-5">
                                    <p className="text-sm text-gray-500 mb-2">
                                        Collection Status
                                    </p>

                                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getCollectionStatusClass(claim.found_item_status)}`}>
                                        {getCollectionStatus(claim.found_item_status)}
                                    </span>
                                </div>

                                {claim.decision_notes && (
                                    <div className="mt-5 bg-gray-50 rounded-lg p-4">
                                        <h3 className="font-semibold text-gray-800">
                                            Depot Staff Feedback
                                        </h3>

                                        <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                                            {claim.decision_notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyClaims;
