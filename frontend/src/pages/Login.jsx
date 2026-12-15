import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [giuId, setGiuId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await login(giuId, password);

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/stations");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your GIU ID and password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Smart Bike Rental</h1>
        <h2>Welcome Back</h2>
        <p>Log in using your GIU account.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="giuId">GIU ID</label>
          <input
            id="giuId"
            type="text"
            value={giuId}
            onChange={(e) => setGiuId(e.target.value)}
            placeholder="Enter your GIU ID"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}