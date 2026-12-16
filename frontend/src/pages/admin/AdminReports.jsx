import { useEffect, useState } from "react";
import api from "../../api/client";

const colors = {
  accent: "#B8812A",
  error: "#C8282B",
  background: "#F7F5F0",
  text: "#111111",
};

const buttonStyle = {
  backgroundColor: colors.accent,
  border: "none",
  borderRadius: 6,
  color: colors.text,
  cursor: "pointer",
  fontSize: 16,
  fontWeight: 600,
  padding: "10px 16px",
};

function AdminReports() {
  const [reports, setReports] = useState([]);
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      try {
        const [reportsResponse, bikesResponse] = await Promise.all([
          api.get("/reports"),
          api.get("/bikes"),
        ]);

        if (cancelled) return;

        setReports(reportsResponse.data.reports);
        setBikes(bikesResponse.data.bikes);
        setError("");
      } catch (requestError) {
        if (cancelled) return;

        const response = requestError?.response;
        const status = response?.status;
        const message =
          response?.data?.error ||
          ((status === 401 || status === 403) && response?.data?.message) ||
          "Unable to load damage reports.";

        setError(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  function refreshReports() {
    setLoading(true);
    setError("");
    setReloadCount((count) => count + 1);
  }

  const bikesById = new Map(
    bikes.map((bike) => [String(bike.bike_id), bike])
  );

  return (
    <main
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        minHeight: "100vh",
        padding: 16,
      }}
    >
      <div style={{ margin: "0 auto", maxWidth: 900 }}>
        <header
          style={{
            alignItems: "center",
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
         <h1 style={{ color: colors.text, fontSize: 24, margin: 0 }}>Damage reports</h1>
          <button onClick={refreshReports} style={buttonStyle} type="button">
            Refresh
          </button>
        </header>

        {loading ? (
          <p role="status">Loading damage reports...</p>
        ) : error ? (
          <section aria-live="polite">
            <p style={{ color: colors.error }}>{error}</p>
            <button onClick={refreshReports} style={buttonStyle} type="button">
              Try again
            </button>
          </section>
        ) : reports.length === 0 ? (
          <p>No damage reports yet.</p>
        ) : (
          <section
            aria-label="Damage reports"
            style={{ display: "grid", gap: 12 }}
          >
            {reports.map((report) => {
              const bike = bikesById.get(String(report.bike_id));

              return (
                <article
                  key={report.problem_id}
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderLeft: `4px solid ${colors.accent}`,
                    borderRadius: 6,
                    padding: 16,
                  }}
                >
                  <h2 style={{ color: colors.text, fontSize: 18, margin: "0 0 12px" }}>
                    Report #{report.problem_id}
                  </h2>
                  <dl
                    style={{
                      display: "grid",
                      gap: 8,
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      margin: 0,
                    }}
                  >
                    <div>
                      <dt style={{ fontWeight: 700 }}>Bike</dt>
                      <dd style={{ margin: 0 }}>
                        {report.bike_id}
                        {bike ? ` - ${bike.model}` : ""}
                      </dd>
                    </div>
                    <div>
                      <dt style={{ fontWeight: 700 }}>Reported by</dt>
                      <dd style={{ margin: 0 }}>{report.user_id}</dd>
                    </div>
                    <div>
                      <dt style={{ fontWeight: 700 }}>Status</dt>
                      <dd style={{ margin: 0 }}>{report.status}</dd>
                    </div>
                    <div>
                      <dt style={{ fontWeight: 700 }}>Reported at</dt>
                      <dd style={{ margin: 0 }}>
                        {new Date(report.reported_at).toLocaleString()}
                      </dd>
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <dt style={{ fontWeight: 700 }}>Description</dt>
                      <dd style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                        {report.description}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

export default AdminReports;