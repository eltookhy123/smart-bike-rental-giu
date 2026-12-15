import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ReportDamage from "./pages/ReportDamage";
import Bikes from "./pages/Bikes";
import OfflineBanner from "./components/OfflineBanner";
import InstallButton from "./components/InstallButton";

// Temporary pages until the team pages are integrated
function Stations() {
  return <h1>Stations – Smart Bike Rental</h1>;
}

function AdminDashboard() {
  return <h1>Admin Dashboard</h1>;
}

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
  <Route path="/stations" element={<Stations />} />
  <Route path="/bikes" element={<Bikes />} />
  <Route path="/report-damage" element={<ReportDamage />} />
</Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;