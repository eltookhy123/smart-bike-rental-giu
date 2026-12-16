import { useEffect, useState } from "react";
import api from "../../api/client";

function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/admin/stats");
        if (!cancelled) {
          setStats(response.data.stats);
        }
      } catch (requestError) {
        if (!cancelled) {
          if (requestError?.response?.status === 403) {
            setError("Only admins can view statistics.");
          } else if (!requestError?.response) {
            setError("Could not reach the server. Check your connection.");
          } else {
            setError("Could not load statistics.");
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const pageStyle = {
    minHeight: "100vh",
    boxSizing: "border-box",
    padding: "24px 16px",
    backgroundColor: "#F7F5F0",
    color: "#111111",
    fontFamily: "Arial, sans-serif",
  };

  const cardStyle = {
    padding: "18px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E2DED6",
    borderRadius: "12px",
  };

  if (loading) {
    return (
      <main style={pageStyle}>
        <p>Loading statistics...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={pageStyle}>
        <p role="alert">{error}</p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          style={{
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            backgroundColor: "#B8812A",
            color: "#111111",
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          Try again
        </button>
      </main>
    );
  }

  const cards = [
    ["Total bikes", stats.totalBikes],
    ["Available", stats.availableBikes],
    ["Rented", stats.rentedBikes],
       ["In maintenance", stats.maintenanceBikes],
    ["Stations", stats.stations],
    ["Users", stats.users],
    ["Rides", stats.rentals],
  ];

  const statusBars = [
    ["Available", stats.availableBikes, "#B8812A"],
    ["Rented", stats.rentedBikes, "#C8282B"],
        ["In maintenance", stats.maintenanceBikes, "#111111"],
  ];

  return (
    <main style={pageStyle}>
     <h1 style={{ color: "#111111", marginTop: 0, fontSize: "1.75rem" }}>Admin statistics</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "12px",
        }}
      >
        {cards.map(([label, number]) => (
          <article key={label} style={cardStyle}>
            <div style={{ fontSize: "0.95rem" }}>{label}</div>
            <div style={{ marginTop: "8px", fontSize: "1.6rem", fontWeight: 700 }}>
              {number}
            </div>
          </article>
        ))}
      </div>

      <section style={{ ...cardStyle, marginTop: "24px" }}>
        <h2 style={{ color: "#111111", marginTop: 0, fontSize: "1.25rem" }}>Bikes by status</h2>

        <div style={{ display: "grid", gap: "16px" }}>
          {statusBars.map(([label, number, color]) => {
            const percentage =
              stats.totalBikes === 0 ? 0 : (number / stats.totalBikes) * 100;

            return (
              <div key={label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "6px",
                  }}
                >
                  <span>{label}</span>
                  <span>{number}</span>
                </div>
                <div
                  style={{
                    height: "12px",
                    overflow: "hidden",
                    borderRadius: "999px",
                    backgroundColor: "#E7E2D9",
                  }}
                >
                  <div
                    role="progressbar"
                    aria-label={label}
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{
                      width: `${percentage}%`,
                      height: "100%",
                      borderRadius: "999px",
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default AdminStats;