
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
        async function fetchLostItems() {
            try {
                const response = await api.get("/lost-items");
                setLostItems(response.data || []);
            } catch (error) {
                console.error("Failed to retrieve lost items:", error);
            }
        }
        async function fetchFoundItems() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/found-items");
                setFoundItems(response.data);
            } catch (error) {
                console.error("Error fetching found items:", error);
                setError("Unable to load found items. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        fetchFoundItems();
        fetchLostItems();
    }, []);

    const categories = [
        "All",
        ...new Set(foundItems.map((item) => item.category_name))
    ];

    const filteredItems = foundItems.filter((item) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            item.description.toLowerCase().includes(search) ||
            item.category_name.toLowerCase().includes(search) ||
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

    async function handleSubmitClaim() {
        if (!selectedLostItem || !evidence.trim()) {
            setClaimError("Please select your lost-item report and provide claim evidence.");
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
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
                    <Link
                        to="/passenger/dashboard"
                        className="text-xl font-bold text-blue-700"
                    >
                        Lost & Found
                    </Link>

                    <Link
                        to="/passenger/dashboard"
                        className="text-sm font-medium text-slate-600 hover:text-blue-600"
                    >
                        Dashboard
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-6 py-10">

                {/* Page heading */}
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Browse Found Items
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Search for belongings reported as found on buses and trains.
                    </p>
                </div>

                {/* Search and filters */}
                <div className="mt-8 grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-3">

                    <input
                        type="text"
                        placeholder="Search items, colour, route or location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:col-span-3"
                    />

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
                        className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="All">All Transport Types</option>
                        <option value="Bus">Bus</option>
                        <option value="Train">Train</option>
                    </select>

                    <div className="flex items-center text-sm text-slate-500">
                        Showing {filteredItems.length} of {foundItems.length} items
                    </div>

                </div>

                {/* Items */}
                <div className="mt-8">

                    {loading && (
                        <p className="py-10 text-center text-slate-500">
                            Loading found items...
                        </p>
                    )}

                    {error && (
                        <p className="py-10 text-center text-red-600">
                            {error}
                        </p>
                    )}

                    {!loading && !error && filteredItems.length === 0 && (
                        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                            <h2 className="text-lg font-semibold text-slate-700">
                                No items found
                            </h2>
                            <p className="mt-2 text-sm text-slate-500">
                                Try changing your search or filters.
                            </p>
                        </div>
                    )}

                    {!loading && !error && filteredItems.length > 0 && (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                            {filteredItems.map((item) => (
                                <div
                                    key={item.found_item_id}
                                    className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >

                                    {/* Image */}
                                    <div className="flex h-52 items-center justify-center bg-slate-100">
                                        {item.images?.length > 0 ? (
                                            <img
                                                src={`http://localhost:5000${item.images[0].image_path}`}
                                                alt={item.description}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="text-center text-slate-400">
                                                <p className="text-4xl">📦</p>
                                                <p className="mt-2 text-sm">
                                                    No image available
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Details */}
                                    <div className="p-5">

                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                                                {item.category_name}
                                            </span>

                                            <span className="text-xs text-slate-400">
                                                {formatDate(item.found_date)}
                                            </span>
                                        </div>

                                        <h2 className="mt-4 line-clamp-2 text-lg font-semibold text-slate-800">
                                            {item.description}
                                        </h2>

                                        <div className="mt-4 space-y-2 text-sm text-slate-600">

                                            <p>
                                                <span className="font-medium">Colour:</span>{" "}
                                                {item.colour || "Not specified"}
                                            </p>

                                            <p>
                                                <span className="font-medium">Transport:</span>{" "}
                                                {item.transport_type}
                                            </p>

                                            <p>
                                                <span className="font-medium">Route:</span>{" "}
                                                {item.route_name || "Not specified"}
                                            </p>

                                            <p>
                                                <span className="font-medium">Location:</span>{" "}
                                                {item.location_name || "Not specified"}
                                            </p>

                                            <p>
                                                <span className="font-medium">Depot:</span>{" "}
                                                {item.depot_name || "Not specified"}
                                            </p>

                                        </div>

                                        <div className="mt-5 border-t border-slate-100 pt-4">
                                            <button
                                                onClick={() => {
                                                    setSelectedItem(item);
                                                    setSelectedLostItem("");
                                                    setEvidence("");
                                                    setClaimMessage("");
                                                    setClaimError("");
                                                }}
                                                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                                            >
                                                Submit Claim
                                            </button>
                                        </div>

                                    </div>
                                </div>
                            ))}

                        </div>
                    )}

                </div>
                {/* Claim Submission Modal */}
                    {selectedItem && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold text-slate-800">
                                        Submit Item Claim
                                    </h2>

                                    <button
                                        onClick={() => setSelectedItem(null)}
                                        disabled={claimLoading}
                                        className="text-2xl text-slate-400 hover:text-slate-700"
                                    >
                                        &times;
                                    </button>
                                </div>

                                <div className="mt-5 rounded-lg bg-slate-50 p-4">
                                    <p className="text-sm text-slate-500">
                                        Found Item
                                    </p>

                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedItem.description}
                                    </p>
                                </div>

                                <div className="mt-5">
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Select Your Lost Item
                                    </label>

                                    <select
                                        value={selectedLostItem}
                                        onChange={(e) => setSelectedLostItem(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Select a lost-item report</option>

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
                                        <p className="mt-2 text-sm text-red-600">
                                            No lost-item reports found. Please submit a lost-item report first.
                                        </p>
                                    )}
                                </div>

                                <div className="mt-5">
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Claim Evidence
                                    </label>

                                    <textarea
                                        rows="4"
                                        value={evidence}
                                        onChange={(e) => setEvidence(e.target.value)}
                                        placeholder="Explain why this item belongs to you. Include identifying details."
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                {claimError && (
                                    <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                        {claimError}
                                    </p>
                                )}

                                {claimMessage && (
                                    <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                                        {claimMessage}
                                    </p>
                                )}

                                <div className="mt-6 flex justify-end gap-3">
                                    <button
                                        onClick={() => setSelectedItem(null)}
                                        disabled={claimLoading}
                                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={handleSubmitClaim}
                                        disabled={claimLoading || lostItems.length === 0}
                                        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {claimLoading ? "Submitting..." : "Submit Claim"}
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}
            </main>
        </div>
    );
}

export default BrowseFoundItems;
