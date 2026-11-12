
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchNotifications();
    }, []);

    async function fetchNotifications(isRefresh = false) {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await api.get("/notifications");
            setNotifications(response.data);

        } catch (error) {
            console.error("Failed to fetch notifications:", error);
            setError("Unable to load notifications.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    async function markAsRead(notificationId) {
        try {
            await api.patch(`/notifications/${notificationId}/read`);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.notification_id === notificationId
                        ? { ...notification, is_read: true }
                        : notification
                )
            );
        } catch (error) {
            console.error("Failed to update notification:", error);
            setError("Failed to mark notification as read.");
        }
    }

    async function markAllAsRead() {
        try {
            setUpdating(true);

            await api.patch("/notifications/read-all");

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    is_read: true
                }))
            );
        } catch (error) {
            console.error("Failed to update notifications:", error);
            setError("Failed to mark all notifications as read.");
        } finally {
            setUpdating(false);
        }
    }

    function getNotificationDetails(type) {
        switch (type) {
            case "ClaimUpdate":
                return {
                    icon: "📋",
                    label: "Claim Update",
                    color: "text-purple-700"
                };

            case "ItemUpdate":
                return {
                    icon: "📦",
                    label: "Item Update",
                    color: "text-blue-700"
                };

            case "PotentialMatch":
                return {
                    icon: "🔍",
                    label: "Potential Match",
                    color: "text-green-700"
                };

            default:
                return {
                    icon: "🔔",
                    label: "Notification",
                    color: "text-slate-700"
                };
        }
    }

    const unreadCount = notifications.filter(
        (notification) => !notification.is_read
    ).length;

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Header */}
            <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
                <h1 className="text-xl font-bold text-blue-700">
                    Notifications
                </h1>

                <Link
                    to="/passenger/dashboard"
                    className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-300"
                >
                    Back to Dashboard
                </Link>
            </header>

            <main className="mx-auto max-w-4xl px-6 py-10">

                {/* Page Heading */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            Your Notifications
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {unreadCount} unread notification(s)
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">

                        {/* Refresh */}
                        <button
                            onClick={() => fetchNotifications(true)}
                            disabled={refreshing || loading}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            {refreshing ? "Refreshing..." : "↻ Refresh"}
                        </button>

                        {/* Mark All as Read */}
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                disabled={updating}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {updating ? "Updating..." : "Mark All as Read"}
                            </button>
                        )}
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <p className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {/* Loading */}
                {loading ? (
                    <p className="text-center text-slate-500">
                        Loading notifications...
                    </p>
                ) : notifications.length === 0 ? (

                    /* Empty State */
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <div className="text-4xl">🔔</div>

                        <h3 className="mt-3 text-lg font-semibold text-slate-700">
                            No Notifications
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            You don't have any notifications yet.
                        </p>
                    </div>

                ) : (

                    /* Notification List */
                    <div className="space-y-4">
                        {notifications.map((notification) => {
                            const details = getNotificationDetails(
                                notification.type
                            );

                            return (
                                <div
                                    key={notification.notification_id}
                                    className={`rounded-xl border p-5 shadow-sm transition ${
                                        notification.is_read
                                            ? "border-slate-200 bg-white"
                                            : "border-blue-300 bg-blue-50"
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-4">

                                        <div className="flex flex-1 items-start gap-3">

                                            {/* Notification Icon */}
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm">
                                                {details.icon}
                                            </div>

                                            <div className="flex-1">

                                                {/* Type and Status */}
                                                <div className="mb-2 flex flex-wrap items-center gap-2">

                                                    <span className={`text-sm font-semibold ${details.color}`}>
                                                        {details.label}
                                                    </span>

                                                    {notification.is_read ? (
                                                        <span className="rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-600">
                                                            Read
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                                                            New
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Message */}
                                                <p className="text-sm leading-relaxed text-slate-700">
                                                    {notification.message}
                                                </p>

                                                {/* Date */}
                                                <p className="mt-3 text-xs text-slate-500">
                                                    {new Date(notification.created_at).toLocaleString("en-LK", {
                                                        timeZone: "UTC",
                                                        dateStyle: "medium",
                                                        timeStyle: "short"
                                                    })}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Individual Mark as Read */}
                                        {!notification.is_read && (
                                            <button
                                                onClick={() =>
                                                    markAsRead(
                                                        notification.notification_id
                                                    )
                                                }
                                                className="shrink-0 text-sm font-medium text-blue-600 hover:text-blue-800"
                                            >
                                                Mark as Read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Notifications;
