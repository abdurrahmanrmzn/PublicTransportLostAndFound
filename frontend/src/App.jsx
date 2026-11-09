
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import PassengerDashboard from "./pages/PassengerDashboard";
import DepotDashboard from "./pages/DepotDashboard";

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
