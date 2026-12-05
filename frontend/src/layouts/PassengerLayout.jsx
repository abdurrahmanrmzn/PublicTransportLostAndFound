
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Custom SVG icons
function Icon({ name, size = 20, className = "" }) {
    const common = {
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round"
    };

    const icons = {
        dashboard: (
            <>
                <rect x="3" y="3" width="8" height="8" rx="1.5" />
                <rect x="13" y="3" width="8" height="5" rx="1.5" />
                <rect x="13" y="10" width="8" height="11" rx="1.5" />
                <rect x="3" y="13" width="8" height="8" rx="1.5" />
            </>
        ),
        search: (
            <>
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 5 5" />
            </>
        ),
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
        logout: (
            <>
                <path d="M10 17l5-5-5-5M15 12H3" />
                <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
            </>
        ),
        menu: (
            <>
                <path d="M4 6h16M4 12h16M4 18h16" />
            </>
        ),
        close: (
            <>
                <path d="m18 6-12 12M6 6l12 12" />
            </>
        ),
        bus: (
            <>
                <rect x="3" y="3" width="18" height="16" rx="3" />
                <path d="M3 10h18M7 19v2M17 19v2M7 15h.01M17 15h.01" />
                <path d="M7 6h10" />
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
            {icons[name] || icons.dashboard}
        </svg>
    );
}

function PassengerLayout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        { label: "Dashboard", path: "/passenger/dashboard", icon: "dashboard" },
        { label: "Browse Found Items", path: "/passenger/browse-found-items", icon: "search" },
        { label: "Report Lost Item", path: "/passenger/report-lost-item", icon: "lost" },
        { label: "Report Found Item", path: "/passenger/report-found-item", icon: "found" },
        { label: "Matching Suggestions", path: "/passenger/matching-suggestions", icon: "matching" },
        { label: "My Claims", path: "/passenger/my-claims", icon: "claims" },
        { label: "Notifications", path: "/passenger/notifications", icon: "notifications" }
    ];

    const currentPage = navigation.find(
        (item) => item.path === location.pathname
    );

    const pageTitle = currentPage?.label || "Passenger Portal";

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col bg-slate-950 text-white transition-transform duration-300 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                } lg:translate-x-0`}
            >
                {/* Brand */}
                <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
                        <Icon name="bus" size={23} />
                    </div>

                    <div>
                        <h1 className="text-base font-bold tracking-wide">
                            Lost & Found
                        </h1>
                        <p className="text-xs text-slate-400">
                            Passenger Portal
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close navigation"
                        className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
                    >
                        <Icon name="close" />
                    </button>
                </div>

                {/* Navigation Heading */}
                <div className="shrink-0 px-5 pb-2 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                        Main Menu
                    </p>
                </div>

                {/* Navigation Links - No Internal Scrollbar */}
                <nav className="shrink-0 space-y-1 px-3">
                    {navigation.map((item) => {
                        const active = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                                    active
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                                        : "text-slate-400 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                <Icon name={item.icon} size={19} />

                                <span>{item.label}</span>

                                {active && (
                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Push Profile to Bottom */}
                <div className="mt-auto shrink-0 border-t border-white/10 p-3">
                    <div className="mb-2 flex items-center gap-3 rounded-lg bg-white/5 p-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold">
                            {user?.fullName?.charAt(0)?.toUpperCase() || "P"}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {user?.fullName || "Passenger"}
                            </p>
                            <p className="text-xs text-slate-400">
                                Passenger Account
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
                    >
                        <Icon name="logout" size={19} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="min-h-screen lg:ml-64">

                {/* Top Navigation */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:px-8">

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation"
                            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
                        >
                            <Icon name="menu" size={23} />
                        </button>

                        <div>
                            <h2 className="text-sm font-bold text-slate-800 md:text-base">
                                {pageTitle}
                            </h2>
                            <p className="hidden text-xs text-slate-500 sm:block">
                                TransitFind Passenger Portal
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/passenger/notifications"
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                        <Icon name="notifications" size={18} />
                        <span className="hidden sm:inline">Notifications</span>
                    </Link>
                </header>

                {/* Nested Page Content */}
                <Outlet />

            </div>
        </div>
    );
}

export default PassengerLayout;
