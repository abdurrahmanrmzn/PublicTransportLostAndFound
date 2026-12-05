
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

    function Detail({ label, value }) {
        if (
            value === null ||
            value === undefined ||
            String(value).trim() === ""
        ) {
            return null;
        }

        return (
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-2 last:border-0">
                <span className="text-sm text-slate-500">{label}</span>
                <span className="text-right text-sm font-medium text-slate-800">
                    {value}
                </span>
            </div>
        );
    }

    function ItemDetails({ item, type }) {
        const isLost = type === "lost";

        const details = isLost
            ? [
                ["Category", item.lostCategoryName],
                ["Colour", item.lostColour],
                ["Transport", item.lostTransportType],
                ["Route", item.lostRouteName],
                ["Starting Point", item.lostStartPoint],
                ["Destination", item.lostEndPoint],
                ["Location", item.lostLocationName],
                ["Specific Location", item.lostLocationDetails],
            ]
            : [
                ["Category", item.categoryName],
                ["Colour", item.colour],
                ["Transport", item.transportType],
                ["Route", item.routeName],
                ["Starting Point", item.startPoint],
                ["Destination", item.endPoint],
                ["Location", item.locationName],
                ["Specific Location", item.locationDetails],
                ["Depot", item.depotName],
            ];

        return (
            <div className="mt-3">
                <h4 className="mb-2 text-sm font-semibold text-slate-700">
                    Item Information
                </h4>

                <div>
                    {details.map(([label, value]) => (
                        <Detail
                            key={label}
                            label={label}
                            value={value}
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center px-4">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                    <p className="text-sm text-slate-500">
                        Loading matching suggestions...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-12">
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                    <h2 className="font-semibold text-red-800">
                        Unable to load suggestions
                    </h2>
                    <p className="mt-2 text-sm text-red-600">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Page Heading */}
                <div className="mb-8">
                    <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                        Passenger Portal
                    </span>

                    <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Matching Suggestions
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 sm:text-base">
                        Found items that may match your lost-item reports.
                    </p>
                </div>

                {/* Empty State */}
                {matches.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
                            🔍
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-slate-800">
                            No matching suggestions yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            Once a suitable found item is reported, potential
                            matches for your lost-item reports will appear here.
                        </p>

                        <Link
                            to="/passenger/report-lost-item"
                            className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            Report a Lost Item
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Match Summary */}
                        <div className="mb-6 rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-slate-500">
                                Potential matches found
                            </p>

                            <div className="mt-1 flex items-center gap-3">
                                <span className="text-3xl font-bold text-blue-600">
                                    {matches.length}
                                </span>
                                <span className="text-sm text-slate-500">
                                    potential matches for your lost items
                                </span>
                            </div>
                        </div>

                        {/* Match Cards */}
                        <div className="space-y-6">
                            {matches.map((item, index) => {
                                const imageUrl = item.images?.[0]?.image_path
                                    ? `http://localhost:5000${item.images[0].image_path}`
                                    : null;

                                return (
                                    <article
                                        key={`${item.lostItemId}-${item.foundItemId}`}
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                                    >
                                        {/* Card Header */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                                                    Suggested Match
                                                </p>

                                                <h2 className="mt-1 text-lg font-bold text-slate-900">
                                                    Potential Match #{index + 1}
                                                </h2>
                                            </div>

                                            <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                                                {item.matchScore}% Match
                                            </span>
                                        </div>

                                        {/* Comparison */}
                                        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 md:gap-6 md:p-6">

                                            {/* Lost Item */}
                                            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                                                <div className="mb-4 flex items-center gap-2">
                                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                                                        <span className="text-lg">🔎</span>
                                                    </span>

                                                    <h3 className="font-bold text-slate-800">
                                                        Your Lost Item
                                                    </h3>
                                                </div>

                                                <div className="rounded-lg bg-white p-4">
                                                    <p className="break-words text-base font-semibold leading-6 text-slate-900">
                                                        {item.lostItemDescription}
                                                    </p>

                                                    <ItemDetails
                                                        item={item}
                                                        type="lost"
                                                    />
                                                </div>
                                            </section>

                                            {/* Found Item */}
                                            <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5">
                                                <div className="mb-4 flex items-center gap-2">
                                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                                                        <span className="text-lg">📦</span>
                                                    </span>

                                                    <h3 className="font-bold text-slate-800">
                                                        Potential Found Item
                                                    </h3>
                                                </div>

                                                <div className="rounded-lg bg-white p-4">
                                                    {imageUrl ? (
                                                        <img
                                                            src={imageUrl}
                                                            alt="Potential found item"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                            className="mb-4 h-48 w-full rounded-lg border border-slate-100 object-cover sm:h-56"
                                                        />
                                                    ) : (
                                                        <div className="mb-4 flex h-40 items-center justify-center rounded-lg bg-slate-100">
                                                            <div className="text-center">
                                                                <span className="text-4xl">📦</span>
                                                                <p className="mt-2 text-sm text-slate-500">
                                                                    No image available
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    <p className="break-words text-base font-semibold leading-6 text-slate-900">
                                                        {item.description}
                                                    </p>

                                                    <ItemDetails
                                                        item={item}
                                                        type="found"
                                                    />
                                                </div>
                                            </section>
                                        </div>

                                        {/* Card Footer */}
                                        <div className="flex flex-col gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                            <p className="text-xs leading-5 text-slate-500">
                                                This is a potential match, not a confirmed recovery.
                                            </p>

                                            <Link
                                                to="/passenger/browse-found-items"
                                                className="inline-flex items-center justify-center rounded-lg border border-blue-200 px-5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                                            >
                                                Browse Found Items
                                                <span className="ml-2">→</span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}

            </div>
        </div>
    );
}

export default MatchingSuggestions;
