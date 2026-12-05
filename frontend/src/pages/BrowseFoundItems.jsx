
import { useEffect, useState } from "react";
import api from "../services/api";

function BrowseFoundItems() {
    const [foundItems, setFoundItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [transportFilter, setTransportFilter] = useState("All");

    const [selectedItem, setSelectedItem] = useState(null);
    const [lostItems, setLostItems] = useState([]);
    const [selectedLostItem, setSelectedLostItem] = useState("");
    const [evidence, setEvidence] = useState("");
    const [claimLoading, setClaimLoading] = useState(false);
    const [claimMessage, setClaimMessage] = useState("");
    const [claimError, setClaimError] = useState("");

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError("");

                const [foundResponse, lostResponse] = await Promise.all([
                    api.get("/found-items"),
                    api.get("/lost-items")
                ]);

                setFoundItems(foundResponse.data || []);
                setLostItems(lostResponse.data || []);
            } catch (error) {
                console.error("Error fetching items:", error);
                setError("Unable to load found items. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    const categories = [
        "All",
        ...new Set(foundItems.map((item) => item.category_name))
    ];

    const filteredItems = foundItems.filter((item) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            (item.description || "").toLowerCase().includes(search) ||
            (item.category_name || "").toLowerCase().includes(search) ||
            (item.colour || "").toLowerCase().includes(search) ||
            (item.route_name || "").toLowerCase().includes(search) ||
            (item.location_name || "").toLowerCase().includes(search);

        const matchesCategory =
            categoryFilter === "All" ||
            item.category_name === categoryFilter;

        const matchesTransport =
            transportFilter === "All" ||
            item.transport_type === transportFilter;

        return matchesSearch && matchesCategory && matchesTransport;
    });

    function resetFilters() {
        setSearchTerm("");
        setCategoryFilter("All");
        setTransportFilter("All");
    }

    function closeClaimModal() {
        if (claimLoading) return;

        setSelectedItem(null);
        setSelectedLostItem("");
        setEvidence("");
        setClaimMessage("");
        setClaimError("");
    }

    async function handleSubmitClaim() {
        if (!selectedLostItem || !evidence.trim()) {
            setClaimError(
                "Please select your lost-item report and provide claim evidence."
            );
            return;
        }

        try {
            setClaimLoading(true);
            setClaimError("");
            setClaimMessage("");

            const response = await api.post("/claims", {
                foundItemId: selectedItem.found_item_id,
                lostItemId: Number(selectedLostItem),
                evidence: evidence.trim()
            });

            setClaimMessage(
                response.data.message || "Claim submitted successfully."
            );

            setSelectedLostItem("");
            setEvidence("");

        } catch (error) {
            setClaimError(
                error.response?.data?.message ||
                "Failed to submit your claim."
            );
        } finally {
            setClaimLoading(false);
        }
    }

    function formatDate(date) {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getImageUrl(imagePath) {
        if (!imagePath) return "";

        if (imagePath.startsWith("http")) {
            return imagePath;
        }

        return `http://localhost:5000${imagePath}`;
    }

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Page content */}
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

                {/* Page heading */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                            Browse Found Items
                        </h1>

                        <p className="mt-2 text-sm text-slate-500 sm:text-base">
                            Search for belongings reported as found on buses and trains.
                        </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
                        {filteredItems.length} items available
                    </div>
                </div>

                {/* Search and filters */}
                <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

                    <div className="relative">
                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                            ⌕
                        </span>

                        <input
                            type="text"
                            placeholder="Search by item, colour, route or location..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                aria-label="Clear search"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-slate-400 hover:text-slate-700"
                            >
                                ×
                            </button>
                        )}
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category === "All" ? "All Categories" : category}
                                </option>
                            ))}
                        </select>

                        <select
                            value={transportFilter}
                            onChange={(e) => setTransportFilter(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="All">All Transport Types</option>
                            <option value="Bus">Bus</option>
                            <option value="Train">Train</option>
                        </select>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                            Reset Filters
                        </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                            Showing {filteredItems.length} of {foundItems.length} items
                        </span>

                        <span>Updated found-item listings</span>
                    </div>
                </section>

                {/* Items */}
                <section className="mt-7">

                    {loading && (
                        <div className="rounded-2xl bg-white py-16 text-center shadow-sm">
                            <p className="text-sm text-slate-500">
                                Loading found items...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {!loading && !error && filteredItems.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
                            <div className="text-5xl">🔎</div>

                            <h2 className="mt-4 text-lg font-semibold text-slate-800">
                                No items found
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Try changing your search or filters.
                            </p>

                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}

                    {!loading && !error && filteredItems.length > 0 && (
                        <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">

                            {filteredItems.map((item) => (
                                <article
                                    key={item.found_item_id}
                                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                                >

                                    {/* Item image */}
                                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">

                                        {item.images?.length > 0 ? (
                                            <img
                                                src={getImageUrl(item.images[0].image_path)}
                                                alt={item.description}
                                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="flex h-full flex-col items-center justify-center text-slate-400">
                                                <span className="text-5xl">📦</span>
                                                <span className="mt-2 text-sm">
                                                    No image available
                                                </span>
                                            </div>
                                        )}

                                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                                            {item.category_name}
                                        </span>
                                    </div>

                                    {/* Item information */}
                                    <div className="flex flex-1 flex-col p-5">

                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-slate-500">
                                                Found on
                                            </span>

                                            <span className="text-xs font-medium text-slate-500">
                                                {formatDate(item.found_date)}
                                            </span>
                                        </div>

                                        <h2 className="mt-3 line-clamp-2 text-lg font-bold leading-snug text-slate-900">
                                            {item.description}
                                        </h2>

                                        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">

                                            {item.colour && (
                                                <div className="flex justify-between gap-3">
                                                    <span className="text-slate-500">Colour</span>
                                                    <span className="text-right font-medium text-slate-800">
                                                        {item.colour}
                                                    </span>
                                                </div>
                                            )}

                                            {item.transport_type && (
                                                <div className="flex justify-between gap-3">
                                                    <span className="text-slate-500">Transport</span>
                                                    <span className="text-right font-medium text-slate-800">
                                                        {item.transport_type}
                                                    </span>
                                                </div>
                                            )}

                                            {item.route_name && (
                                                <div className="flex justify-between gap-3">
                                                    <span className="text-slate-500">Route</span>
                                                    <span className="text-right font-medium text-slate-800">
                                                        {item.route_name}
                                                    </span>
                                                </div>
                                            )}

                                            {item.location_name && (
                                                <div className="flex justify-between gap-3">
                                                    <span className="text-slate-500">Location</span>
                                                    <span className="text-right font-medium text-slate-800">
                                                        {item.location_name}
                                                    </span>
                                                </div>
                                            )}

                                            {item.depot_name && (
                                                <div className="flex justify-between gap-3">
                                                    <span className="text-slate-500">Depot</span>
                                                    <span className="text-right font-medium text-slate-800">
                                                        {item.depot_name}
                                                    </span>
                                                </div>
                                            )}

                                        </div>

                                        {/* Claim action */}
                                        <div className="mt-auto border-t border-slate-100 pt-5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedItem(item);
                                                    setSelectedLostItem("");
                                                    setEvidence("");
                                                    setClaimMessage("");
                                                    setClaimError("");
                                                }}
                                                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                                            >
                                                Submit Claim
                                            </button>
                                        </div>

                                    </div>
                                </article>
                            ))}

                        </div>
                    )}
                </section>

                {/* Claim submission modal */}
                {selectedItem && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) {
                                closeClaimModal();
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="claim-modal-title"
                            className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
                        >

                            {/* Modal header */}
                            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                                <div>
                                    <h2
                                        id="claim-modal-title"
                                        className="text-xl font-bold text-slate-900"
                                    >
                                        Submit Item Claim
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Provide details to verify ownership.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeClaimModal}
                                    disabled={claimLoading}
                                    aria-label="Close claim form"
                                    className="rounded-lg px-3 py-1 text-2xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="space-y-5 p-6">

                                {/* Selected item */}
                                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                                        Found Item
                                    </p>

                                    <p className="mt-2 font-semibold text-slate-900">
                                        {selectedItem.description}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {selectedItem.category_name} · {selectedItem.transport_type}
                                    </p>
                                </div>

                                {/* Lost item selection */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Select Your Lost Item
                                    </label>

                                    <select
                                        value={selectedLostItem}
                                        onChange={(e) => setSelectedLostItem(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                    >
                                        <option value="">
                                            Select a lost-item report
                                        </option>

                                        {lostItems.map((item) => (
                                            <option
                                                key={item.lost_item_id}
                                                value={item.lost_item_id}
                                            >
                                                {item.description}
                                            </option>
                                        ))}
                                    </select>

                                    {lostItems.length === 0 && (
                                        <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                                            No lost-item reports found. Please submit a lost-item report first.
                                        </p>
                                    )}
                                </div>

                                {/* Claim evidence */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Claim Evidence
                                    </label>

                                    <textarea
                                        rows="4"
                                        value={evidence}
                                        onChange={(e) => setEvidence(e.target.value)}
                                        placeholder="Explain why this item belongs to you. Include identifying details."
                                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                    />

                                    <p className="mt-2 text-xs text-slate-400">
                                        Provide specific details that can help verify ownership.
                                    </p>
                                </div>

                                {claimError && (
                                    <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                        {claimError}
                                    </p>
                                )}

                                {claimMessage && (
                                    <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                        {claimMessage}
                                    </p>
                                )}

                                {/* Modal actions */}
                                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeClaimModal}
                                        disabled={claimLoading}
                                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleSubmitClaim}
                                        disabled={claimLoading || lostItems.length === 0}
                                        className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {claimLoading ? "Submitting..." : "Submit Claim"}
                                    </button>
                                </div>

                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}

export default BrowseFoundItems;
