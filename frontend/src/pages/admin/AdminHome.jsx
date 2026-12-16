import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const colors = {
  gold: "#B8812A",
  red: "#C8282B",
  background: "#F7F5F0",
  text: "#111111",
};

const navigation = [
  {
    title: "Stations",
    to: "/admin/stations",
    description: "Manage rental station locations and capacity.",
  },
  {
    title: "Bikes",
    to: "/admin/bikes",
    description: "Manage bikes and their availability.",
  },
  {
    title: "Reports",
    to: "/admin/reports",
    description: "Review damage reports from riders.",
  },
  {
    title: "Statistics",
    to: "/admin/stats",
    description: "Explore detailed fleet and usage statistics.",
  },
];

function AdminHome() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const response = await api.get("/admin/stats");

        if (!cancelled) {
          setStats(response.data.stats);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError("Could not load dashboard statistics. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const summaryItems = stats
    ? [
        ["Total bikes", stats.totalBikes],
        ["Available bikes", stats.availableBikes],
        ["Stations", stats.stations],
        ["Users", stats.users],
        ["Rides", stats.rentals],
      ]
    : [];

  const styles = {
    page: {
      boxSizing: "border-box",
      width: "100%",
      maxWidth: 1100,
      margin: "0 auto",
      padding: "20px 16px 40px",
      backgroundColor: colors.background,
      color: colors.text,
      fontFamily: "Arial, sans-serif",
    },
    heading: {
      margin: "0 0 20px",
      fontSize: "clamp(1.6rem, 5vw, 2rem)",
      color: colors.text,
    },
    section: {
      marginBottom: 28,
    },
    summaryGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 140px), 1fr))",
      gap: 12,
    },
    summaryCard: {
      padding: 16,
      border: `1px solid ${colors.gold}`,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    summaryLabel: {
      margin: 0,
      fontSize: "0.95rem",
      color: colors.text,
    },
    summaryValue: {
      margin: "8px 0 0",
      fontSize: "1.6rem",
      fontWeight: 700,
      color: colors.text,
    },
    error: {
      margin: "0 0 12px",
      color: colors.red,
    },
    button: {
      minHeight: 42,
      padding: "9px 14px",
      border: `1px solid ${colors.gold}`,
      borderRadius: 7,
      backgroundColor: colors.gold,
      color: colors.text,
      fontSize: "1rem",
      fontWeight: 700,
      cursor: "pointer",
    },
    navigationGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
      gap: 14,
    },
    navigationCard: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      minHeight: 90,
      padding: 16,
      border: `1px solid ${colors.gold}`,
      borderRadius: 8,
      backgroundColor: colors.background,
      color: colors.text,
      textDecoration: "none",
    },
    navigationTitle: {
      margin: 0,
      color: colors.text,
      fontSize: "1.15rem",
    },
    navigationDescription: {
      margin: 0,
      color: colors.text,
      lineHeight: 1.4,
    },
  };

  function retryLoading() {
    setLoading(true);
    setError("");
    setReloadCount((count) => count + 1);
  }
  
  async function handleLogout() {
    await logout();
    navigate("/login");
  }
  return (
    <main style={styles.page}>
      <h1 style={styles.heading}>Admin dashboard</h1>

      <section style={styles.section} aria-label="Dashboard summary">
        {loading ? (
          <p role="status">Loading dashboard statistics...</p>
        ) : error ? (
          <div>
            <p role="alert" style={styles.error}>
              {error}
            </p>
            <button type="button" onClick={retryLoading} style={styles.button}>
              Try again
            </button>
          </div>
        ) : (
          <div style={styles.summaryGrid}>
            {summaryItems.map(([label, value]) => (
              <article key={label} style={styles.summaryCard}>
                <p style={styles.summaryLabel}>{label}</p>
                <p style={styles.summaryValue}>{value}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <nav aria-label="Admin navigation" style={styles.navigationGrid}>
        {navigation.map((item) => (
          <Link key={item.to} to={item.to} style={styles.navigationCard}>
            <h2 style={styles.navigationTitle}>{item.title}</h2>
            <p style={styles.navigationDescription}>{item.description}</p>
          </Link>
        ))}
      </nav>
            <div style={{ marginTop: 28 }}>
        <button type="button" onClick={handleLogout} style={styles.button}>
          Logout
        </button>
      </div>
    </main>
  );
}

export default AdminHome;