
import { useEffect, useState } from "react";
import api from "../services/api";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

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
            setUpdatingId(notificationId);
            setError("");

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
        } finally {
            setUpdatingId(null);
        }
    }

    async function markAllAsRead() {
        try {
            setUpdating(true);
            setError("");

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
                    iconBg: "bg-purple-100",
                    color: "text-purple-700"
                };

            case "ItemUpdate":
                return {
                    icon: "📦",
                    label: "Item Update",
                    iconBg: "bg-blue-100",
                    color: "text-blue-700"
                };

            case "PotentialMatch":
                return {
                    icon: "🔍",
                    label: "Potential Match",
                    iconBg: "bg-green-100",
                    color: "text-green-700"
                };

            default:
                return {
                    icon: "🔔",
                    label: "Notification",
                    iconBg: "bg-slate-100",
                    color: "text-slate-700"
                };
        }
    }

    function formatDate(date) {
        return new Date(date).toLocaleString("en-LK", {
            timeZone: "UTC",
            dateStyle: "medium",
            timeStyle: "short"
        });
    }

    const unreadCount = notifications.filter(
        (notification) => !notification.is_read
    ).length;

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <main className="mx-auto max-w-5xl">

                {/* Page Heading */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Your Notifications
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Stay updated on your claims and lost-and-found reports.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => fetchNotifications(true)}
                        disabled={refreshing || loading}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <span className={refreshing ? "animate-spin" : ""}>
                            ↻
                        </span>
                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {/* Unread Summary */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Unread Notifications
                        </p>

                        <p className="mt-1 text-3xl font-bold text-blue-600">
                            {unreadCount}
                        </p>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={markAllAsRead}
                            disabled={updating}
                            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {updating ? "Updating..." : "Mark All as Read"}
                        </button>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
                        <p className="text-sm font-medium text-slate-500">
                            Loading notifications...
                        </p>
                    </div>
                ) : notifications.length === 0 ? (

                    /* Empty State */
                    <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
                            🔔
                        </div>

                        <h2 className="mt-5 text-xl font-semibold text-slate-800">
                            No Notifications Yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                            You are all caught up. Updates about your claims and reports will appear here.
                        </p>
                    </div>

                ) : (

                    /* Notification List */
                    <div className="space-y-4">
                        {notifications.map((notification) => {
                            const details = getNotificationDetails(
                                notification.type
                            );

                            const isUnread = !notification.is_read;

                            return (
                                <article
                                    key={notification.notification_id}
                                    className={`relative overflow-hidden rounded-xl border p-5 shadow-sm transition hover:shadow-md sm:p-6 ${
                                        isUnread
                                            ? "border-blue-200 bg-blue-50/70"
                                            : "border-slate-200 bg-white"
                                    }`}
                                >
                                    {/* Unread Indicator */}
                                    {isUnread && (
                                        <div className="absolute bottom-0 left-0 top-0 w-1 bg-blue-600" />
                                    )}

                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

                                        {/* Notification Icon */}
                                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${details.iconBg}`}>
                                            {details.icon}
                                        </div>

                                        {/* Notification Content */}
                                        <div className="min-w-0 flex-1">

                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className={`text-sm font-bold ${details.color}`}>
                                                    {details.label}
                                                </h2>

                                                {isUnread ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                                                        NEW
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                                                        READ
                                                    </span>
                                                )}
                                            </div>

                                            {/* Message */}
                                            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                                {notification.message}
                                            </p>

                                            {/* Date */}
                                            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                                <span>🕒</span>
                                                {formatDate(notification.created_at)}
                                            </p>
                                        </div>

                                        {/* Individual Action */}
                                        {isUnread && (
                                            <div className="shrink-0 sm:pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        markAsRead(
                                                            notification.notification_id
                                                        )
                                                    }
                                                    disabled={
                                                        updatingId === notification.notification_id
                                                    }
                                                    className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {updatingId === notification.notification_id
                                                        ? "Updating..."
                                                        : "Mark as Read"}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Footer */}
                {!loading && notifications.length > 0 && (
                    <p className="mt-6 text-center text-xs text-slate-400">
                        TransitFind · Passenger Notifications
                    </p>
                )}
            </main>
        </div>
    );
}

export default Notifications;
