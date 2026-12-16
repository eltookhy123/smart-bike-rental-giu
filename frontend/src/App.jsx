
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Stations from "./pages/Stations";
import Bikes from "./pages/Bikes";
import ReportDamage from "./pages/ReportDamage";
import History from "./pages/History";
import Profile from "./pages/Profile";

import AdminHome from "./pages/admin/AdminHome";
import AdminStats from "./pages/admin/AdminStats";
import AdminStations from "./pages/admin/AdminStations";
import AdminBikes from "./pages/admin/AdminBikes";
import AdminReports from "./pages/admin/AdminReports";

import OfflineBanner from "./components/OfflineBanner";
import InstallButton from "./components/InstallButton";
import Navbar from "./components/Navbar";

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
          <Route element={<Navbar />}>
            <Route path="/stations" element={<Stations />} />
            <Route path="/bikes" element={<Bikes />} />
            <Route path="/history" element={<History />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/report-damage" element={<ReportDamage />} />
          </Route>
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
