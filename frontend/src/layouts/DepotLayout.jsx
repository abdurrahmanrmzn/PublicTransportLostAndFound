
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DepotLayout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        {
            label: "Dashboard",
            path: "/depot/dashboard",
            icon: "▦",
            hash: ""
        },
        {
            label: "Pending Found Items",
            path: "/depot/dashboard#pending-items",
            icon: "▤",
            hash: "#pending-items"
        },
        {
            label: "Manage Claims",
            path: "/depot/dashboard#manage-claims",
            icon: "✓",
            hash: "#manage-claims"
        },
        {
            label: "Awaiting Collection",
            path: "/depot/dashboard#awaiting-collection",
            icon: "▣",
            hash: "#awaiting-collection"
        }
    ];

    // Scroll to the selected dashboard section.
    useEffect(() => {
        if (!location.hash) {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
            return;
        }

        const sectionId = location.hash.substring(1);

        requestAnimationFrame(() => {
            document.getElementById(sectionId)?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }, [location.pathname, location.hash]);

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-300 ${
                    sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                } lg:translate-x-0`}
            >

                {/* Brand */}
                <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
                        T
                    </div>

                    <div>
                        <h1 className="text-lg font-bold">
                            TransitFind
                        </h1>

                        <p className="text-xs text-slate-400">
                            Depot Staff Portal
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                        className="ml-auto text-xl text-slate-400 hover:text-white lg:hidden"
                    >
                        ×
                    </button>
                </div>

                {/* Navigation Heading */}
                <div className="shrink-0 px-5 pb-3 pt-7">
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                        Depot Operations
                    </p>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                    {navigation.map((item) => {
                        const active =
                            location.pathname === "/depot/dashboard" &&
                            location.hash === item.hash;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                aria-current={active ? "page" : undefined}
                                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                    active
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                                        : "text-slate-400 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                <span className="w-5 text-center text-lg">
                                    {item.icon}
                                </span>

                                <span>{item.label}</span>

                                {active && (
                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                                )}
                            </Link>
                        );
                    })}

                </nav>

                {/* User Profile and Logout */}
                <div className="shrink-0 border-t border-white/10 p-4">

                    <div className="mb-4 flex items-center gap-3 rounded-lg bg-white/5 p-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold">
                            {user?.fullName?.charAt(0)?.toUpperCase() || "D"}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {user?.fullName || "Depot Staff"}
                            </p>

                            <p className="truncate text-xs text-blue-300">
                                {user?.depotName || "Depot not assigned"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={logout}
                        className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
                    >
                        ↪ Sign Out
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
                            aria-label="Open sidebar"
                            className="rounded-lg p-2 text-xl text-slate-600 transition hover:bg-slate-100 lg:hidden"
                        >
                            ☰
                        </button>

                        <div>
                            <h2 className="text-sm font-bold text-slate-800 md:text-base">
                                Depot Dashboard
                            </h2>

                            <p className="hidden text-xs text-slate-500 sm:block">
                                TransitFind Depot Operations
                            </p>
                        </div>
                    </div>

                    <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                        {user?.depotName || "Depot not assigned"}
                    </div>
                </header>

                {/* Child Pages */}
                <main className="mx-auto max-w-7xl px-5 py-7 md:px-8 md:py-9">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}

export default DepotLayout;
