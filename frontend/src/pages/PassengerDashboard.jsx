
import { useAuth } from "../context/AuthContext";

function PassengerDashboard() {
    const { user, logout } = useAuth();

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
                    {[
                        ["Report Lost Item", "Submit a report for an item you lost."],
                        ["Browse Found Items", "Search for items reported as found."],
                        ["My Claims", "Track your submitted item claims."]
                    ].map(([title, description]) => (
                        <div
                            key={title}
                            className="rounded-xl bg-white p-6 shadow-sm"
                        >
                            <h3 className="text-lg font-semibold text-slate-800">
                                {title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">
                                {description}
                            </p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}

export default PassengerDashboard;
