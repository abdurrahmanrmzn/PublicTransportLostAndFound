
import { useAuth } from "../context/AuthContext";

function DepotDashboard() {
    const { user, logout } = useAuth();

    const sections = [
        {
            title: "Pending Found Items",
            description: "Review found-item reports awaiting depot confirmation.",
            count: "—",
        },
        {
            title: "Manage Claims",
            description: "Review passenger claims and verify ownership.",
            count: "—",
        },
        {
            title: "Collected Items",
            description: "View items successfully returned to passengers.",
            count: "—",
        },
    ];

    return (
        <div className="min-h-screen bg-slate-100">
            <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-blue-700">
                        Lost & Found
                    </h1>
                    <p className="text-sm text-slate-500">Depot Staff Portal</p>
                </div>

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
                    Manage found items and passenger claims at your depot.
                </p>

                <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {sections.map((section) => (
                        <div
                            key={section.title}
                            className="rounded-xl bg-white p-6 shadow-sm"
                        >
                            <p className="text-sm text-slate-500">
                                {section.title}
                            </p>

                            <h3 className="mt-3 text-3xl font-bold text-blue-700">
                                {section.count}
                            </h3>

                            <p className="mt-3 text-sm text-slate-500">
                                {section.description}
                            </p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}

export default DepotDashboard;
