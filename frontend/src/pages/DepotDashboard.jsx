
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

// Reusable SVG icons
function Icon({ name, size = 22, className = "" }) {
    const common = {
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round"
    };

    const icons = {
        package: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8" />
                <path d="M12 13v9" />
            </>
        ),
        clipboard: (
            <>
                <rect x="4" y="4" width="16" height="17" rx="2" />
                <path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5" />
            </>
        ),
        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 2.5 2.5L16 9" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
        bus: (
            <>
                <rect x="3" y="3" width="18" height="16" rx="3" />
                <path d="M3 10h18M7 19v2M17 19v2M7 15h.01M17 15h.01" />
                <path d="M7 6h10" />
            </>
        ),
        refresh: (
            <>
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12M4 12l2.7 5a7 7 0 0 0 11.7-2" />
            </>
        ),
        arrow: (
            <>
                <path d="M5 12h14M13 6l6 6-6 6" />
            </>
        ),
        image: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
            </>
        ),
        chart: (
            <>
                <path d="M3 3v18h18" />
                <path d="m8 14 4-4 4 3 5-7" />
            </>
        ),
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        )
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            className={className}
            {...common}
        >
            {icons[name] || icons.package}
        </svg>
    );
}

function DepotDashboard() {
    const { user } = useAuth();

    const [pendingItems, setPendingItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmingId, setConfirmingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [claims, setClaims] = useState([]);
    const [claimSummary, setClaimSummary] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
    });
    const [claimsLoading, setClaimsLoading] = useState(true);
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

    // Load all depot claims and calculate claim statistics
    async function loadClaims() {
        try {
            setError("");

            const response = await api.get("/claims");
            const allClaims = response.data;

            const pending = allClaims.filter(
                (claim) => claim.status?.toLowerCase() === "pending"
            );

            const approved = allClaims.filter(
                (claim) => claim.status?.toLowerCase() === "approved"
            );

            const rejected = allClaims.filter(
                (claim) => claim.status?.toLowerCase() === "rejected"
            );

            const collected = allClaims.filter(
                (claim) =>
                    claim.found_item_status?.toLowerCase() === "collected"
            );

            setClaims(pending);

            setClaimSummary({
                total: allClaims.length,
                pending: pending.length,
                approved: approved.length,
                rejected: rejected.length
            });

            setCollectedItemsCount(collected.length);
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

            await Promise.all([
                loadClaims(),
                loadCollectionItems()
            ]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to review passenger claim."
            );
        } finally {
            setReviewingId(null);
        }
    }

    // Confirm physical handover to passenger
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

            setCollectionItems((prev) =>
                prev.filter((item) => item.found_item_id !== itemId)
            );

            await loadClaims();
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

    const reviewedClaims =
        claimSummary.approved + claimSummary.rejected;

    const reviewProgress =
        claimSummary.total > 0
            ? Math.round(
                (reviewedClaims / claimSummary.total) * 100
            )
            : 0;

    const stats = [
        {
            title: "Pending Found Items",
            value: loading ? "..." : pendingItems.length,
            description: "Awaiting physical confirmation",
            icon: "package",
            color: "blue",
            link: "#pending-items"
        },
        {
            title: "Pending Claims",
            value: claimsLoading ? "..." : claimSummary.pending,
            description: "Awaiting ownership verification",
            icon: "clipboard",
            color: "amber",
            link: "#manage-claims"
        },
        {
            title: "Awaiting Collection",
            value: collectionLoading ? "..." : collectionItems.length,
            description: "Approved items awaiting handover",
            icon: "clock",
            color: "purple",
            link: "#awaiting-collection"
        },
        {
            title: "Collected Items",
            value: claimsLoading ? "..." : collectedItemsCount,
            description: "Successfully returned to passengers",
            icon: "check",
            color: "green",
            link: "#"
        }
    ];

    const colorStyles = {
        blue: {
            icon: "bg-blue-100 text-blue-700",
            number: "text-blue-700",
            accent: "border-t-blue-500"
        },
        amber: {
            icon: "bg-amber-100 text-amber-700",
            number: "text-amber-700",
            accent: "border-t-amber-500"
        },
        purple: {
            icon: "bg-violet-100 text-violet-700",
            number: "text-violet-700",
            accent: "border-t-violet-500"
        },
        green: {
            icon: "bg-emerald-100 text-emerald-700",
            number: "text-emerald-700",
            accent: "border-t-emerald-500"
        }
    };

    const cardClass =
        "rounded-xl border border-slate-200 bg-white shadow-sm";

    const refreshButtonClass =
        "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

    const claimBreakdown = [
        {
            label: "Pending",
            count: claimSummary.pending,
            color: "bg-amber-500",
            textColor: "text-amber-700"
        },
        {
            label: "Approved",
            count: claimSummary.approved,
            color: "bg-green-500",
            textColor: "text-green-700"
        },
        {
            label: "Rejected",
            count: claimSummary.rejected,
            color: "bg-red-500",
            textColor: "text-red-700"
        }
    ];

    return (
        <main className="mx-auto w-full max-w-7xl space-y-10 px-5 py-7 md:px-8 md:py-9">

            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-blue-950 to-blue-800 p-6 text-white shadow-lg md:p-9">
                <div className="relative z-10 max-w-2xl">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
                        <Icon name="bus" size={15} />
                        DEPOT OPERATIONS
                    </div>

                    <h1 className="text-2xl font-bold leading-tight md:text-3xl lg:text-4xl">
                        Welcome back, {user?.fullName || "Depot Staff"}!
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
                        Manage found items, verify passenger claims and
                        coordinate successful item recovery at your depot.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <a
                            href="#pending-items"
                            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-blue-950 transition hover:-translate-y-0.5 hover:bg-blue-50"
                        >
                            Review Pending Items
                            <Icon name="arrow" size={16} />
                        </a>

                        <a
                            href="#manage-claims"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                        >
                            Manage Claims
                        </a>
                    </div>
                </div>

                <div className="pointer-events-none absolute -right-12 -top-20 hidden h-80 w-80 items-center justify-center rounded-full border border-white/10 bg-white/5 md:flex">
                    <div className="flex h-56 w-56 items-center justify-center rounded-full border border-white/10 bg-white/5">
                        <Icon name="bus" size={110} className="text-white/30" />
                    </div>
                </div>
            </section>

            {/* KPI Statistics */}
            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-bold text-slate-800">
                        Operations Overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Current item recovery and claim statistics.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const colors = colorStyles[stat.color];

                        return (
                            <a
                                key={stat.title}
                                href={stat.link}
                                className={`group rounded-xl border border-t-4 border-slate-200 ${colors.accent} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors.icon}`}>
                                        <Icon name={stat.icon} size={23} />
                                    </div>

                                    <Icon
                                        name="arrow"
                                        size={17}
                                        className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
                                    />
                                </div>

                                <p className={`mt-5 text-3xl font-bold tabular-nums ${colors.number}`}>
                                    {stat.value}
                                </p>

                                <h3 className="mt-1 font-semibold text-slate-800">
                                    {stat.title}
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {stat.description}
                                </p>
                            </a>
                        );
                    })}
                </div>
            </section>

            {/* Depot Performance & Operational Insights */}
            <section className={`${cardClass} p-5 md:p-7`}>
                <div className="mb-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                            <Icon name="chart" size={22} />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                Depot Performance & Operational Insights
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Claim processing statistics for this depot.
                            </p>
                        </div>
                    </div>
                </div>

                {claimsLoading ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                        Loading operational insights...
                    </p>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-2">

                        {/* Claim Status Breakdown */}
                        <div className="rounded-xl border border-slate-200 p-5">
                            <h3 className="font-semibold text-slate-800">
                                Claim Status Breakdown
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Distribution of claims by their current status.
                            </p>

                            {claimSummary.total === 0 ? (
                                <div className="py-10 text-center">
                                    <Icon
                                        name="clipboard"
                                        size={30}
                                        className="mx-auto text-slate-300"
                                    />
                                    <p className="mt-3 text-sm text-slate-500">
                                        No claim records available.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-slate-100">
                                        {claimBreakdown.map((item) => (
                                            item.count > 0 && (
                                                <div
                                                    key={item.label}
                                                    className={`${item.color} transition-all`}
                                                    style={{
                                                        width: `${(item.count / claimSummary.total) * 100}%`
                                                    }}
                                                    title={`${item.label}: ${item.count}`}
                                                />
                                            )
                                        ))}
                                    </div>

                                    <div className="mt-6 space-y-4">
                                        {claimBreakdown.map((item) => (
                                            <div
                                                key={item.label}
                                                className="flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className={`h-3 w-3 rounded-full ${item.color}`} />
                                                    <span className="text-sm text-slate-600">
                                                        {item.label}
                                                    </span>
                                                </div>

                                                <span className={`font-bold tabular-nums ${item.textColor}`}>
                                                    {item.count}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 border-t border-slate-100 pt-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-600">
                                                Total Claims
                                            </span>
                                            <span className="text-lg font-bold text-slate-900">
                                                {claimSummary.total}
                                            </span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Claim Review Progress */}
                        <div className="rounded-xl border border-slate-200 p-5">
                            <h3 className="font-semibold text-slate-800">
                                Claim Review Progress
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Reviewed claims compared with all recorded claims.
                            </p>

                            <div className="mt-7 flex items-end justify-between">
                                <div>
                                    <p className="text-4xl font-bold text-blue-700 tabular-nums">
                                        {reviewProgress}%
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Claims reviewed
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-xl font-bold text-slate-800 tabular-nums">
                                        {reviewedClaims}/{claimSummary.total}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Reviewed / Total
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                    style={{ width: `${reviewProgress}%` }}
                                />
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-lg bg-green-50 p-4">
                                    <p className="text-xs font-medium text-green-700">
                                        Approved
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-green-700">
                                        {claimSummary.approved}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-red-50 p-4">
                                    <p className="text-xs font-medium text-red-700">
                                        Rejected
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-red-700">
                                        {claimSummary.rejected}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                <span className="text-sm text-slate-500">
                                    Still awaiting review
                                </span>
                                <span className="font-bold text-amber-700">
                                    {claimSummary.pending}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Global Feedback */}
            {(success || error) && (
                <div
                    className={`rounded-xl border p-4 text-sm ${
                        error
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-green-200 bg-green-50 text-green-700"
                    }`}
                >
                    {error || success}
                </div>
            )}

            {/* Pending Found Items */}
            <section
                id="pending-items"
                className="scroll-mt-24"
            >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 md:text-2xl">
                            Pending Found Items
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Review and confirm items physically received at your depot.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadPendingItems}
                        disabled={loading}
                        className={refreshButtonClass}
                    >
                        <Icon name="refresh" size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className={`${cardClass} p-8 text-center text-sm text-slate-500`}>
                        Loading pending items...
                    </div>
                ) : pendingItems.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center`}>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <Icon name="package" size={27} />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-800">
                            No Pending Found Items
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            There are currently no reports awaiting depot confirmation.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-2">
                        {pendingItems.map((item) => (
                            <div
                                key={item.found_item_id}
                                className={`${cardClass} overflow-hidden transition hover:shadow-md`}
                            >
                                <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                            Found Item
                                        </p>

                                        <h3 className="mt-1 text-lg font-bold text-slate-800">
                                            Item #{item.found_item_id}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {item.category_name}
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
                                        Pending
                                    </span>
                                </div>

                                <div className="p-5">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Description
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.description}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Colour
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.colour || "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Transport
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.transport_type}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Route
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.route_name || "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Location
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.location_name || "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Starting Point
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.start_point || "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Destination
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.end_point || "Not specified"}
                                            </p>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Specific Location
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.location_details || "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Date Found
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {new Date(item.found_date).toLocaleDateString()}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Reported By
                                            </p>
                                            <p className="mt-1 text-sm text-slate-700">
                                                {item.reporter_name}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Item Images */}
                                    <div className="mt-6 border-t border-slate-100 pt-5">
                                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                            <Icon name="image" size={17} />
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
                                                            className="h-28 w-full rounded-lg border border-slate-200 object-cover transition hover:opacity-80"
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
                                        type="button"
                                        onClick={() =>
                                            handleConfirmReceipt(item.found_item_id)
                                        }
                                        disabled={confirmingId === item.found_item_id}
                                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Icon name="check" size={17} />
                                        {confirmingId === item.found_item_id
                                            ? "Confirming..."
                                            : "Confirm Physical Receipt"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Pending Claims */}
            <section
                id="manage-claims"
                className="scroll-mt-24"
            >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 md:text-2xl">
                            Pending Passenger Claims
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Verify passenger ownership evidence and review claims.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadClaims}
                        disabled={claimsLoading}
                        className={refreshButtonClass}
                    >
                        <Icon name="refresh" size={16} />
                        Refresh Claims
                    </button>
                </div>

                {claimsLoading ? (
                    <div className={`${cardClass} p-8 text-center text-sm text-slate-500`}>
                        Loading passenger claims...
                    </div>
                ) : claims.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center`}>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                            <Icon name="clipboard" size={27} />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-800">
                            No Pending Claims
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            There are currently no passenger claims awaiting review.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-2">
                        {claims.map((claim) => (
                            <div
                                key={claim.claim_id}
                                className={`${cardClass} overflow-hidden transition hover:shadow-md`}
                            >
                                <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                            Passenger Claim
                                        </p>

                                        <h3 className="mt-1 text-lg font-bold text-slate-800">
                                            Claim #{claim.claim_id}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Found Item #{claim.found_item_id}
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
                                        Pending
                                    </span>
                                </div>

                                <div className="space-y-4 p-5 text-sm">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Claimant
                                        </p>
                                        <p className="mt-1 font-medium text-slate-800">
                                            {claim.claimant_name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Found Item Description
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {claim.found_item_description}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Passenger's Lost Item
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {claim.lost_item_description}
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-slate-50 p-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Ownership Evidence
                                        </p>
                                        <p className="mt-2 whitespace-pre-wrap text-slate-700">
                                            {claim.evidence}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Submitted Date
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {new Date(claim.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-3 border-t border-slate-100 p-5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleReviewClaim(claim.claim_id, "approve")
                                        }
                                        disabled={reviewingId === claim.claim_id}
                                        className="flex-1 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                                    >
                                        {reviewingId === claim.claim_id
                                            ? "Processing..."
                                            : "Approve Claim"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleReviewClaim(claim.claim_id, "reject")
                                        }
                                        disabled={reviewingId === claim.claim_id}
                                        className="flex-1 rounded-lg bg-red-600 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                                    >
                                        {reviewingId === claim.claim_id
                                            ? "Processing..."
                                            : "Reject Claim"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Awaiting Collection */}
            <section
                id="awaiting-collection"
                className="scroll-mt-24"
            >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 md:text-2xl">
                            Awaiting Collection
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage approved items waiting for passenger collection.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadCollectionItems}
                        disabled={collectionLoading}
                        className={refreshButtonClass}
                    >
                        <Icon name="refresh" size={16} />
                        Refresh
                    </button>
                </div>

                {collectionLoading ? (
                    <div className={`${cardClass} p-8 text-center text-sm text-slate-500`}>
                        Loading items awaiting collection...
                    </div>
                ) : collectionItems.length === 0 ? (
                    <div className={`${cardClass} p-10 text-center`}>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                            <Icon name="clock" size={27} />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-800">
                            No Items Awaiting Collection
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            There are currently no approved items awaiting passenger collection.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-2">
                        {collectionItems.map((item) => (
                            <div
                                key={item.found_item_id}
                                className={`${cardClass} overflow-hidden transition hover:shadow-md`}
                            >
                                <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                            Approved Item
                                        </p>

                                        <h3 className="mt-1 text-lg font-bold text-slate-800">
                                            Found Item #{item.found_item_id}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Claim #{item.claim_id}
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-800">
                                        Awaiting Collection
                                    </span>
                                </div>

                                <div className="space-y-4 p-5 text-sm">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Item Description
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {item.found_item_description}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Colour
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {item.colour || "Not specified"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Passenger
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {item.claimant_name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                            Passenger ID
                                        </p>
                                        <p className="mt-1 text-slate-700">
                                            {item.claimant_id}
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-slate-50 p-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Ownership Evidence
                                        </p>
                                        <p className="mt-2 whitespace-pre-wrap text-slate-700">
                                            {item.evidence}
                                        </p>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Starting Point
                                            </p>
                                            <p className="mt-1 text-slate-700">
                                                {item.start_point || "Not specified"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Destination
                                            </p>
                                            <p className="mt-1 text-slate-700">
                                                {item.end_point || "Not specified"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 p-5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleConfirmCollection(item.found_item_id)
                                        }
                                        disabled={collectingId === item.found_item_id}
                                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Icon name="check" size={17} />
                                        {collectingId === item.found_item_id
                                            ? "Processing..."
                                            : "Confirm Physical Collection"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
                TransitFind | Public Transport Lost and Found Management System
            </footer>

        </main>
    );
}

export default DepotDashboard;
