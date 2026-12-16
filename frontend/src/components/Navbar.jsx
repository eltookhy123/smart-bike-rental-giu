
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
  await logout();
  navigate("/login");
};

  return (
    <>
      <nav className="navbar">
        <div className="navbar-logo">
          Smart Bike Rental
        </div>

        <div className="navbar-links">
          <NavLink to="/stations">Stations</NavLink>
          <NavLink to="/bikes">Bikes</NavLink>
          <NavLink to="/history">Ride History</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          <NavLink to="/report-damage">Report Damage</NavLink>
          <button className="navbar-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <Outlet />
    </>
  );
}

export default Navbar;
