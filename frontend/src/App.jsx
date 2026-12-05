
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import UserManagement from "./pages/admin/UserManagement";
import DepotManagement from "./pages/admin/DepotManagement";
import PassengerLayout from "./layouts/PassengerLayout";
import DepotLayout from "./layouts/DepotLayout";

import ReportLostItem from "./pages/ReportLostItem";
import ReportFoundItem from "./pages/ReportFoundItem";
import BrowseFoundItems from "./pages/BrowseFoundItems";
import MatchingSuggestions from "./pages/MatchingSuggestions";
import MyClaims from "./pages/MyClaims";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PassengerDashboard from "./pages/PassengerDashboard";
import DepotDashboard from "./pages/DepotDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";
import Home from "./pages/Home";

function ProtectedRoute({ children, allowedRole }) {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

function App() {
    const { user } = useAuth();

    function getDashboardPath() {
        if (user?.role === "Passenger") {
            return "/passenger/dashboard";
        }

        if (user?.role === "DepotStaff") {
            return "/depot/dashboard";
        }

        if (user?.role === "Admin") {
            return "/admin/dashboard";
        }

        return "/login";
    }

    return (
        <Routes>
            {/* Public routes */}
            <Route
                path="/login"
                element={
                    user
                        ? <Navigate to={getDashboardPath()} replace />
                        : <Login />
                }
            />

            <Route
                path="/register"
                element={
                    user
                        ? <Navigate to={getDashboardPath()} replace />
                        : <Register />
                }
            />

            {/* Passenger routes */}
            <Route
                path="/passenger"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <PassengerLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<PassengerDashboard />} />
                <Route path="browse-found-items" element={<BrowseFoundItems />} />
                <Route path="matching-suggestions" element={<MatchingSuggestions />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="my-claims" element={<MyClaims />} />
                <Route path="report-lost-item" element={<ReportLostItem />} />
                <Route path="report-found-item" element={<ReportFoundItem />} />
            </Route>

            {/* Depot Staff routes */}
            <Route
                path="/depot"
                element={
                    <ProtectedRoute allowedRole="DepotStaff">
                        <DepotLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<DepotDashboard />} />
            </Route>

            {/* Admin routes */}
            <Route
                path="/admin/dashboard"
                element={
                    <ProtectedRoute allowedRole="Admin">
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/users"
                element={
                    <ProtectedRoute allowedRole="Admin">
                        <UserManagement />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/depots"
                element={
                    <ProtectedRoute allowedRole="Admin">
                        <DepotManagement />
                    </ProtectedRoute>
                }
            />

            {/* Default routes */}
            {/* Public landing page */}
            <Route
                path="/"
                element={
                    user
                        ? <Navigate to={getDashboardPath()} replace />
                        : <Home />
                }
            />

            {/* Unknown routes */}
            <Route
                path="*"
                element={
                    <Navigate
                        to={user ? getDashboardPath() : "/"}
                        replace
                    />
                }
            />
        </Routes>
    );
}

export default App;
