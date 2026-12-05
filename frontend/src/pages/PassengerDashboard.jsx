
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

// Reusable inline icons
function Icon({ name, size = 20, className = "" }) {
    const common = {
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round"
    };

    const icons = {
        lost: (
            <>
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <path d="M8 8h8M8 12h5M8 16h3" />
            </>
        ),
        found: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 2.5 2.5L16 9" />
            </>
        ),
        matching: (
            <>
                <circle cx="8" cy="8" r="5" />
                <circle cx="16" cy="16" r="5" />
                <path d="m12 8 4 4" />
            </>
        ),
        claims: (
            <>
                <path d="M7 3h10l4 4v14H3V3h4Z" />
                <path d="M14 3v5h7M7 13h10M7 17h7" />
            </>
        ),
        notifications: (
            <>
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
            </>
        ),
        arrow: (
            <>
                <path d="M5 12h14M13 6l6 6-6 6" />
            </>
        ),
        bus: (
            <>
                <rect x="3" y="3" width="18" height="16" rx="3" />
                <path d="M3 10h18M7 19v2M17 19v2M7 15h.01M17 15h.01" />
                <path d="M7 6h10" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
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
            {icons[name] || icons.bus}
        </svg>
    );
}

function PassengerDashboard() {
    const { user } = useAuth();

    const [statistics, setStatistics] = useState({
        lostReports: null,
        claims: null,
        matches: null
    });

    const [recentActivities, setRecentActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dataError, setDataError] = useState(false);

    useEffect(() => {
        async function fetchDashboardData() {
            setLoading(true);
            setDataError(false);

            try {
                const results = await Promise.allSettled([
                    api.get("/lost-items"),
                    api.get("/claims"),
                    api.get("/matches"),
                    api.get("/notifications")
                ]);

                const getData = (index) =>
                    results[index].status === "fulfilled"
                        ? results[index].value.data
                        : null;

                const lostItems = getData(0);
                const claims = getData(1);
                const matches = getData(2);
                const notifications = getData(3);

                if (
                    !lostItems ||
                    !claims ||
                    !matches ||
                    !notifications
                ) {
                    setDataError(true);
                }

                setStatistics({
                    lostReports: Array.isArray(lostItems)
                        ? lostItems.length
                        : null,

                    claims: Array.isArray(claims)
                        ? claims.length
                        : null,

                    matches: matches?.totalMatches ?? null
                });

                // Combine API records into recent activity
                const activities = [];

                if (Array.isArray(lostItems)) {
                    lostItems.forEach((item) => {
                        activities.push({
                            id: `lost-${item.lost_item_id}`,
                            title: "Lost item reported",
                            description: item.description,
                            date: item.created_at,
                            icon: "lost",
                            color: "blue"
                        });
                    });
                }

                if (Array.isArray(claims)) {
                    claims.forEach((claim) => {
                        activities.push({
                            id: `claim-${claim.claim_id}`,
                            title: "Claim submitted",
                            description:
                                claim.found_item_description ||
                                claim.lost_item_description ||
                                "A claim was submitted.",
                            status: claim.status,
                            date: claim.created_at,
                            icon: "claims",
                            color: "amber"
                        });
                    });
                }

                if (Array.isArray(notifications)) {
                    notifications.forEach((notification) => {
                        activities.push({
                            id: `notification-${notification.notification_id}`,
                            title: notification.type
                                ? notification.type
                                    .replace(/([A-Z])/g, " $1")
                                    .trim()
                                : "Notification",
                            description: notification.message,
                            date: notification.created_at,
                            icon: "notifications",
                            color: "purple"
                        });
                    });
                }

                activities.sort(
                    (a, b) =>
                        new Date(b.date).getTime() -
                        new Date(a.date).getTime()
                );

                setRecentActivities(activities.slice(0, 5));
            } catch (error) {
                console.error("Dashboard loading error:", error);
                setDataError(true);
            } finally {
                setLoading(false);
            }
        }

        fetchDashboardData();
    }, []);

    const quickActions = [
        {
            title: "Report Lost Item",
            description: "Report something you lost during your journey.",
            path: "/passenger/report-lost-item",
            icon: "lost",
            color: "blue"
        },
        {
            title: "Report Found Item",
            description: "Help someone recover their lost belongings.",
            path: "/passenger/report-found-item",
            icon: "found",
            color: "green"
        },
        {
            title: "Browse Found Items",
            description: "Search through items reported by passengers.",
            path: "/passenger/browse-found-items",
            icon: "matching",
            color: "purple"
        },
        {
            title: "Track My Claims",
            description: "Check the progress of your submitted claims.",
            path: "/passenger/my-claims",
            icon: "claims",
            color: "amber"
        }
    ];

    const statCards = [
        {
            title: "My Lost Reports",
            value: statistics.lostReports,
            description: "Items reported as lost",
            icon: "lost",
            color: "blue"
        },
        {
            title: "My Claims",
            value: statistics.claims,
            description: "Claims submitted",
            icon: "claims",
            color: "amber"
        },
        {
            title: "Potential Matches",
            value: statistics.matches,
            description: "Possible matching items",
            icon: "matching",
            color: "green"
        }
    ];

    function formatDate(date) {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString("en-LK", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function getStatusClass(status) {
        const value = status?.toLowerCase();

        if (value === "approved" || value === "collected") {
            return "bg-green-100 text-green-700";
        }

        if (value === "rejected") {
            return "bg-red-100 text-red-700";
        }

        if (value === "pending" || value === "awaitingcollection") {
            return "bg-amber-100 text-amber-700";
        }

        return "bg-slate-100 text-slate-600";
    }

    const colorStyles = {
        blue: {
            icon: "bg-blue-100 text-blue-700",
            value: "text-blue-700",
            border: "hover:border-blue-300"
        },
        green: {
            icon: "bg-emerald-100 text-emerald-700",
            value: "text-emerald-700",
            border: "hover:border-emerald-300"
        },
        purple: {
            icon: "bg-violet-100 text-violet-700",
            value: "text-violet-700",
            border: "hover:border-violet-300"
        },
        amber: {
            icon: "bg-amber-100 text-amber-700",
            value: "text-amber-700",
            border: "hover:border-amber-300"
        }
    };

    return (
        <>
            <style>{`
                @keyframes dashboardFade {
                    from {
                        opacity: 0;
                        transform: translateY(12px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .dashboard-animate {
                    animation: dashboardFade 0.45s ease-out both;
                }

                .dashboard-delay-1 {
                    animation-delay: 0.08s;
                }

                .dashboard-delay-2 {
                    animation-delay: 0.16s;
                }

                .dashboard-delay-3 {
                    animation-delay: 0.24s;
                }

                @media (prefers-reduced-motion: reduce) {
                    .dashboard-animate {
                        animation: none;
                    }
                }
            `}</style>

            <main className="mx-auto w-full max-w-7xl space-y-8 px-5 py-7 md:px-8 md:py-9">

                {/* Welcome Banner */}
                <section className="dashboard-animate relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-700 p-6 text-white shadow-lg md:p-9">

                    <div className="relative z-10 max-w-2xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
                            <Icon name="bus" size={15} />
                            PASSENGER PORTAL
                        </div>

                        <h1 className="text-2xl font-bold leading-tight md:text-3xl lg:text-4xl">
                            Welcome back, {user?.fullName || "Passenger"}!
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
                            Your journey matters. Report lost belongings,
                            discover potential matches and track your
                            recovery claims in one place.
                        </p>

                        <Link
                            to="/passenger/report-lost-item"
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-blue-900 shadow transition hover:-translate-y-0.5 hover:bg-blue-50"
                        >
                            Report a Lost Item
                            <Icon name="arrow" size={17} />
                        </Link>
                    </div>

                    <div className="pointer-events-none absolute -right-10 -top-16 hidden h-72 w-72 items-center justify-center rounded-full border border-white/10 bg-white/5 md:flex">
                        <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-white/5">
                            <Icon name="bus" size={100} className="text-white/30" />
                        </div>
                    </div>
                </section>

                {/* Statistics */}
                <section className="dashboard-animate dashboard-delay-1">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Your Overview
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                A summary of your lost and found activities.
                            </p>
                        </div>

                        {loading && (
                            <span className="text-xs text-slate-400">
                                Updating...
                            </span>
                        )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {statCards.map((stat) => {
                            const colors = colorStyles[stat.color];

                            return (
                                <div
                                    key={stat.title}
                                    className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors.icon}`}>
                                            <Icon name={stat.icon} size={23} />
                                        </div>

                                        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                            Overview
                                        </span>
                                    </div>

                                    <p className="mt-5 text-3xl font-bold text-slate-900 tabular-nums">
                                        {stat.value === null ? "—" : stat.value}
                                    </p>

                                    <h3 className="mt-1 font-semibold text-slate-700">
                                        {stat.title}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {dataError && (
                        <p className="mt-3 text-xs text-amber-700">
                            Some dashboard information could not be loaded.
                            Please refresh the page to try again.
                        </p>
                    )}
                </section>

                {/* Quick Actions */}
                <section className="dashboard-animate dashboard-delay-2">
                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-800">
                            Quick Actions
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Access the services you need.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {quickActions.map((action) => {
                            const colors = colorStyles[action.color];

                            return (
                                <Link
                                    key={action.title}
                                    to={action.path}
                                    className={`group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${colors.border}`}
                                >
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors.icon}`}>
                                        <Icon name={action.icon} size={22} />
                                    </div>

                                    <h3 className="mt-4 font-bold text-slate-800">
                                        {action.title}
                                    </h3>

                                    <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                                        {action.description}
                                    </p>

                                    <div className={`mt-4 inline-flex items-center gap-2 text-sm font-semibold ${colors.value}`}>
                                        Open service
                                        <Icon
                                            name="arrow"
                                            size={16}
                                            className="transition-transform group-hover:translate-x-1"
                                        />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Recent Activity */}
                <section className="dashboard-animate dashboard-delay-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Recent Activity
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your latest reports, claims and notifications.
                            </p>
                        </div>

                        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                            Latest 5
                        </span>
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((item) => (
                                <div key={item} className="flex animate-pulse gap-4">
                                    <div className="h-10 w-10 rounded-full bg-slate-200" />
                                    <div className="flex-1 space-y-2 py-1">
                                        <div className="h-3 w-1/3 rounded bg-slate-200" />
                                        <div className="h-3 w-2/3 rounded bg-slate-100" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : recentActivities.length === 0 ? (
                        <div className="py-10 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                <Icon name="clock" size={26} />
                            </div>

                            <h3 className="mt-4 font-semibold text-slate-700">
                                No recent activity
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Your latest reports and updates will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {recentActivities.map((activity, index) => {
                                const colors = colorStyles[activity.color];

                                return (
                                    <div
                                        key={activity.id}
                                        className="flex gap-4"
                                    >
                                        <div className="relative flex flex-col items-center">
                                            <div className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colors.icon}`}>
                                                <Icon name={activity.icon} size={19} />
                                            </div>

                                            {index !== recentActivities.length - 1 && (
                                                <div className="absolute top-10 h-full w-px bg-slate-200" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1 pb-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-semibold text-slate-800">
                                                    {activity.title}
                                                </h3>

                                                {activity.status && (
                                                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${getStatusClass(activity.status)}`}>
                                                        {activity.status}
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-1 break-words text-sm text-slate-500">
                                                {activity.description || "Activity recorded."}
                                            </p>

                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                                                <Icon name="clock" size={13} />
                                                {formatDate(activity.date)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
                    Public Transport Lost and Found Management System
                </footer>

            </main>
        </>
    );
}

export default PassengerDashboard;
