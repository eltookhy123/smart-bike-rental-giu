
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminHome from "./pages/admin/AdminHome";
import AdminStats from "./pages/admin/AdminStats";
import AdminStations from "./pages/admin/AdminStations";
import AdminBikes from "./pages/admin/AdminBikes";
import AdminReports from "./pages/admin/AdminReports";

import OfflineBanner from "./components/OfflineBanner";
import InstallButton from "./components/InstallButton";

function HomeRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <p>Loading...</p>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <Navigate
      to={user.role === "admin" ? "/admin" : "/stations"}
      replace
    />
  );
}

function App() {
  return (
    <>
      <OfflineBanner />
      <InstallButton />

      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rider routes */}
        <Route element={<ProtectedRoute allowedRoles={["student", "staff"]} />}>
          <Route path="/stations" element={<p>Stations page integration pending</p>} />
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/stats" element={<AdminStats />} />
          <Route path="/admin/stations" element={<AdminStations />} />
          <Route path="/admin/bikes" element={<AdminBikes />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
