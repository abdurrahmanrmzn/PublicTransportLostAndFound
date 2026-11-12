
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ReportLostItem from "./pages/ReportLostItem";
import ReportFoundItem from "./pages/ReportFoundItem";
import BrowseFoundItems from "./pages/BrowseFoundItems";
import MatchingSuggestions from "./pages/MatchingSuggestions";
import MyClaims from "./pages/MyClaims";
import Login from "./pages/Login";
import PassengerDashboard from "./pages/PassengerDashboard";
import DepotDashboard from "./pages/DepotDashboard";
import Notifications from "./pages/Notifications";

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

        return "/login";
    }

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    user
                        ? <Navigate to={getDashboardPath()} replace />
                        : <Login />
                }
            />

            <Route
                path="/passenger/dashboard"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <PassengerDashboard />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/passenger/browse-found-items"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <BrowseFoundItems />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/passenger/matching-suggestions"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <MatchingSuggestions />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/passenger/notifications"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <Notifications />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/passenger/my-claims"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <MyClaims />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/passenger/report-lost-item"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <ReportLostItem />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/passenger/report-found-item"
                element={
                    <ProtectedRoute allowedRole="Passenger">
                        <ReportFoundItem />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/depot/dashboard"
                element={
                    <ProtectedRoute allowedRole="DepotStaff">
                        <DepotDashboard />
                    </ProtectedRoute>
                }
            />

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
