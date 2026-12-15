import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Wait until authentication is checked
  if (isLoading) {
    return <div>Loading...</div>;
  }

  // Redirect users who are not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users who do not have permission
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallbackPath =
      user?.role === "admin" ? "/admin" : "/stations";

    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
}