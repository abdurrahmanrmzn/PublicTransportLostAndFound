
import { useEffect, useState } from "react";
import api from "../services/api";

function MatchingSuggestions() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchMatches() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/matches");
                setMatches(response.data.matches || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to retrieve matching suggestions."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchMatches();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">
                    Loading matching suggestions...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen p-8 text-center">
                <p className="text-red-600">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
            <div className="max-w-6xl mx-auto">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Matching Suggestions
                    </h1>

                    <p className="text-gray-600 mt-2">
                        Found items that may match your lost-item reports.
                    </p>
                </div>

                {matches.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
                        <h2 className="text-xl font-semibold text-gray-800">
                            No matching suggestions yet
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Submit a lost-item report or check again later.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">

                        <div className="bg-white border border-gray-200 rounded-xl p-5">
                            <p className="text-gray-500 text-sm">
                                Potential matches found
                            </p>

                            <p className="text-3xl font-bold text-indigo-600 mt-1">
                                {matches.length}
                            </p>
                        </div>

                        {matches.map((item, index) => (
                            <div
                                key={`${item.lostItemId}-${item.foundItemId}`}
                                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
                            >
                                <div className="p-5 sm:p-6">

                                    <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            Potential Match #{index + 1}
                                        </h2>

                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                                            {item.matchScore}% Match
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                        {/* Passenger's Lost Item */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="font-semibold text-gray-800 mb-3">
                                                Your Lost Item
                                            </h3>

                                            <p className="text-gray-700 mb-2">
                                                {item.lostItemDescription}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Category: {item.lostCategoryName}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Colour: {item.lostColour || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Transport: {item.lostTransportType}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Route: {item.lostRouteName || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Starting Point: {item.lostStartPoint || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Destination: {item.lostEndPoint || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Location: {item.lostLocationName || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Specific Location: {item.lostLocationDetails || "Not specified"}
                                            </p>
                                        </div>

                                        {/* Potential Found Item */}
                                        <div className="bg-indigo-50 rounded-lg p-4">
                                            <h3 className="font-semibold text-gray-800 mb-3">
                                                Potential Found Item
                                            </h3>

                                            {item.images?.length > 0 && (
                                                <img
                                                    src={`http://localhost:5000${item.images[0].image_path}`}
                                                    alt="Found item"
                                                    className="w-full h-44 object-cover rounded-lg mb-3"
                                                />
                                            )}

                                            <p className="text-gray-700 mb-2">
                                                {item.description}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Category: {item.categoryName}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Colour: {item.colour || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Route: {item.routeName || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Starting Point: {item.startPoint || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Destination: {item.endPoint || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Location: {item.locationName || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Specific Location: {item.locationDetails || "Not specified"}
                                            </p>

                                            <p className="text-sm text-gray-500">
                                                Depot: {item.depotName || "Not specified"}
                                            </p>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default MatchingSuggestions;
