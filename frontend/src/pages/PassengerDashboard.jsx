
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function PassengerDashboard() {
    const { user, logout } = useAuth();

    const [matchCount, setMatchCount] = useState(0);
    const [matchesLoading, setMatchesLoading] = useState(true);
    const [matchError, setMatchError] = useState(false);

    const [unreadCount, setUnreadCount] = useState(0);

    const cardClass = "rounded-xl bg-white p-6 shadow-sm";

    const buttonClass =
        "mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700";

    useEffect(() => {
        async function fetchDashboardData() {
            try {
                const response = await api.get("/matches");
                setMatchCount(response.data.totalMatches || 0);
            } catch (error) {
                console.error("Failed to retrieve matching count:", error);
                setMatchError(true);
            } finally {
                setMatchesLoading(false);
            }

            try {
                const response = await api.get("/notifications");

                const unread = response.data.filter(
                    (notification) => !notification.is_read
                ).length;

                setUnreadCount(unread);
            } catch (error) {
                console.error("Failed to retrieve notifications:", error);
            }
        }

        fetchDashboardData();
    }, []);

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
                <h1 className="text-xl font-bold text-blue-700">
                    Lost & Found
                </h1>

                <button
                    onClick={logout}
                    className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
                >
                    Logout
                </button>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">
                <h2 className="text-3xl font-bold text-slate-800">
                    Welcome, {user?.fullName}
                </h2>

                <p className="mt-2 text-slate-600">
                    Manage your lost and found item reports here.
                </p>

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Report Lost Item */}
                    <div className={cardClass}>
                        <h3 className="text-lg font-semibold text-slate-800">
                            Report Lost Item
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Submit a report for an item you lost.
                        </p>
                        <Link to="/passenger/report-lost-item" className={buttonClass}>
                            Report Now
                        </Link>
                    </div>

                    {/* Report Found Item */}
                    <div className={cardClass}>
                        <h3 className="text-lg font-semibold text-slate-800">
                            Report Found Item
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Report an item you found during your journey.
                        </p>
                        <Link to="/passenger/report-found-item" className={buttonClass}>
                            Report Now
                        </Link>
                    </div>

                    {/* Browse Found Items */}
                    <div className={cardClass}>
                        <h3 className="text-lg font-semibold text-slate-800">
                            Browse Found Items
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Search for items reported as found.
                        </p>
                        <Link to="/passenger/browse-found-items" className={buttonClass}>
                            Browse Found Items
                        </Link>
                    </div>

                    {/* My Claims */}
                    <div className={cardClass}>
                        <h3 className="text-lg font-semibold text-slate-800">
                            My Claims
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Track your submitted claims and collection status.
                        </p>
                        <Link to="/passenger/my-claims" className={buttonClass}>
                            View My Claims
                        </Link>
                    </div>

                    {/* Notifications */}
                    <div className={cardClass}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-slate-800">
                                Notifications
                            </h3>

                            {unreadCount > 0 && (
                                <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                                    {unreadCount} unread
                                </span>
                            )}
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                            View updates about your claims and reported items.
                        </p>

                        <p className="mt-4 text-3xl font-bold text-blue-600">
                            {unreadCount}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Unread notifications
                        </p>

                        <Link to="/passenger/notifications" className={buttonClass}>
                            View Notifications
                        </Link>
                    </div>

                    {/* Matching Suggestions */}
                    <div className={`${cardClass} border border-green-200`}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-slate-800">
                                Matching Suggestions
                            </h3>

                            {!matchesLoading && !matchError && matchCount > 0 && (
                                <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                                    {matchCount} matches
                                </span>
                            )}
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                            View found items that may match your lost-item reports.
                        </p>

                        <div className="mt-4">
                            {matchesLoading ? (
                                <p className="text-sm text-slate-500">
                                    Checking for matches...
                                </p>
                            ) : matchError ? (
                                <p className="text-sm text-red-600">
                                    Unable to retrieve matching count.
                                </p>
                            ) : (
                                <>
                                    <p className="text-3xl font-bold text-green-600">
                                        {matchCount}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {matchCount === 1
                                            ? "Potential match found"
                                            : "Potential matches found"}
                                    </p>
                                </>
                            )}
                        </div>

                        <Link to="/passenger/matching-suggestions" className={buttonClass}>
                            View Matching Suggestions
                        </Link>
                    </div>

                </div>
            </main>
        </div>
    );
}

export default PassengerDashboard;
