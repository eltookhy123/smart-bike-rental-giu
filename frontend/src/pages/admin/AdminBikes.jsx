import { useEffect, useState } from "react";
import api from "../../api/client";

const colors = {
  gold: "#B8812A",
  red: "#C8282B",
  background: "#F7F5F0",
  text: "#111111",
};

function getErrorMessage(error, fallback) {
  const data = error?.response?.data;

  if (data?.error) {
    return data.error;
  }

  if ([401, 403].includes(error?.response?.status) && data?.message) {
    return data.message;
  }

  return fallback;
}

function AdminBikes() {
  const [bikes, setBikes] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [savingBikeIds, setSavingBikeIds] = useState(() => new Set());
  const [actionErrors, setActionErrors] = useState({});
  const [model, setModel] = useState("");
  const [type, setType] = useState("");
  const [stationId, setStationId] = useState("");
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [addedBike, setAddedBike] = useState(null);
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const [bikesResponse, stationsResponse] = await Promise.all([
          api.get("/bikes"),
          api.get("/stations"),
        ]);

        if (
          !Array.isArray(bikesResponse.data.bikes) ||
          !Array.isArray(stationsResponse.data.stations)
        ) {
          throw new Error("The server returned an unexpected response.");
        }

        if (!cancelled) {
          setBikes(bikesResponse.data.bikes);
          setStations(stationsResponse.data.stations);
          setLoadError("");
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            getErrorMessage(error, "Unable to load bikes and stations.")
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const reloadData = () => {
    setLoading(true);
    setLoadError("");
    setReloadCount((count) => count + 1);
  };

  const handleStatusToggle = async (bike) => {
    const nextStatus =
      bike.status === "available" ? "maintenance" : "available";

    setSavingBikeIds((current) => new Set(current).add(bike.bike_id));
    setActionErrors((current) => ({
      ...current,
      [bike.bike_id]: "",
    }));

    try {
      await api.patch(`/bikes/${bike.bike_id}/status`, {
        status: nextStatus,
      });
      reloadData();
    } catch (error) {
      setActionErrors((current) => ({
        ...current,
        [bike.bike_id]: getErrorMessage(
          error,
          "Unable to update this bike's status."
        ),
      }));
    } finally {
      setSavingBikeIds((current) => {
        const next = new Set(current);
        next.delete(bike.bike_id);
        return next;
      });
    }
  };

  const handleAddBike = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    setAddedBike(null);
    setQrCode("");

    if (!model.trim() || !type.trim() || !stationId) {
      setFormError("Please enter a model, type, and station.");
      return;
    }

    const numericStationId = Number(stationId);

    if (!Number.isFinite(numericStationId)) {
      setFormError("Please select a valid station.");
      return;
    }

    setAdding(true);

    try {
      const response = await api.post("/bikes", {
        model: model.trim(),
        type: type.trim(),
        stationId: numericStationId,
      });

      setAddedBike(response.data.bike);
      setQrCode(response.data.qrCode.qr_data_url);
      setSuccessMessage("Bike added successfully.");
      setModel("");
      setType("");
      setStationId("");
      reloadData();
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to add this bike."));
    } finally {
      setAdding(false);
    }
  };

  const styles = {
    page: {
      boxSizing: "border-box",
      width: "100%",
      maxWidth: 960,
      margin: "0 auto",
      padding: "20px 16px 40px",
      backgroundColor: colors.background,
      color: colors.text,
      fontFamily: "Arial, sans-serif",
    },
    heading: {
      color: colors.text,
      margin: "0 0 20px",
      fontSize: "clamp(1.6rem, 5vw, 2rem)",
    },
    section: {
      marginBottom: 24,
      padding: 16,
      border: `1px solid ${colors.gold}`,
      borderRadius: 10,
      backgroundColor: "#FFFFFF",
    },
    sectionHeading: {
      color: colors.text,
      margin: "0 0 16px",
      fontSize: "1.25rem",
    },
    bikeList: {
      display: "grid",
      gap: 12,
    },
    bikeCard: {
      padding: 14,
      border: "1px solid #D8D4CC",
      borderRadius: 8,
    },
    bikeDetails: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
      gap: "8px 14px",
      margin: 0,
    },
    detail: {
      margin: 0,
      overflowWrap: "anywhere",
    },
    label: {
      fontWeight: 700,
    },
    status: {
      display: "inline-block",
      marginTop: 12,
      padding: "4px 9px",
      borderRadius: 999,
      backgroundColor: colors.background,
      fontWeight: 700,
      textTransform: "capitalize",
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
    buttonDisabled: {
      cursor: "not-allowed",
      opacity: 0.6,
    },
    form: {
      display: "grid",
      gap: 14,
    },
    field: {
      display: "grid",
      gap: 6,
    },
    input: {
      boxSizing: "border-box",
      width: "100%",
      minHeight: 42,
      padding: "8px 10px",
      border: "1px solid #777777",
      borderRadius: 6,
      backgroundColor: "#FFFFFF",
      color: colors.text,
      fontSize: "1rem",
    },
    error: {
      margin: "10px 0 0",
      color: colors.red,
    },
    success: {
      margin: "12px 0",
      color: colors.text,
      fontWeight: 700,
    },
    qrImage: {
      display: "block",
      width: "min(100%, 240px)",
      height: "auto",
      marginTop: 12,
    },
  };

  return (
    <main style={styles.page}>
      <h1 style={styles.heading}>Manage bikes</h1>

      <section style={styles.section} aria-labelledby="bikes-heading">
        <h2 id="bikes-heading" style={styles.sectionHeading}>
          Bikes
        </h2>

        {loading ? (
          <p role="status">Loading bikes…</p>
        ) : loadError ? (
          <div>
            <p role="alert" style={styles.error}>
              {loadError}
            </p>
            <button type="button" style={styles.button} onClick={reloadData}>
              Try again
            </button>
          </div>
        ) : bikes.length === 0 ? (
          <p>No bikes found.</p>
        ) : (
          <div style={styles.bikeList}>
            {bikes.map((bike) => (
              <article key={bike.bike_id} style={styles.bikeCard}>
                <dl style={styles.bikeDetails}>
                  <div style={styles.detail}>
                    <dt style={styles.label}>ID</dt>
                    <dd style={styles.detail}>{bike.bike_id}</dd>
                  </div>
                  <div style={styles.detail}>
                    <dt style={styles.label}>Model</dt>
                    <dd style={styles.detail}>{bike.model}</dd>
                  </div>
                  <div style={styles.detail}>
                    <dt style={styles.label}>Type</dt>
                    <dd style={styles.detail}>{bike.type}</dd>
                  </div>
                  <div style={styles.detail}>
                    <dt style={styles.label}>Station</dt>
                    <dd style={styles.detail}>{bike.station_name ?? "—"}</dd>
                  </div>
                </dl>

                <div style={styles.status}>Status: {bike.status}</div>

                {bike.status !== "rented" && (
                  <div style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      style={{
                        ...styles.button,
                        ...(savingBikeIds.has(bike.bike_id)
                          ? styles.buttonDisabled
                          : {}),
                      }}
                      disabled={savingBikeIds.has(bike.bike_id)}
                      onClick={() => handleStatusToggle(bike)}
                    >
                      {savingBikeIds.has(bike.bike_id)
                        ? "Saving…"
                        : bike.status === "available"
                          ? "Move to maintenance"
                          : "Mark available"}
                    </button>
                    {actionErrors[bike.bike_id] && (
                      <p role="alert" style={styles.error}>
                        {actionErrors[bike.bike_id]}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={styles.section} aria-labelledby="add-bike-heading">
        <h2 id="add-bike-heading" style={styles.sectionHeading}>
          Add a bike
        </h2>

        <form style={styles.form} onSubmit={handleAddBike}>
          <div style={styles.field}>
            <label htmlFor="bike-model">Model</label>
            <input
              id="bike-model"
              name="model"
              type="text"
              maxLength={100}
              required
              value={model}
              onChange={(event) => setModel(event.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="bike-type">Type</label>
            <input
              id="bike-type"
              name="type"
              type="text"
              maxLength={50}
              required
              value={type}
              onChange={(event) => setType(event.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="bike-station">Station</label>
            <select
              id="bike-station"
              name="stationId"
              required
              value={stationId}
              onChange={(event) => setStationId(event.target.value)}
              style={styles.input}
            >
              <option value="">Select a station</option>
              {stations.map((station) => (
                <option key={station.station_id} value={station.station_id}>
                  {station.name}
                </option>
              ))}
            </select>
            {stations.length === 0 && !loading && !loadError && (
              <small>No stations are available.</small>
            )}
          </div>

          <button
            type="submit"
            style={{
              ...styles.button,
              ...(adding ? styles.buttonDisabled : {}),
            }}
            disabled={adding}
          >
            {adding ? "Adding…" : "Add bike"}
          </button>
        </form>

        {formError && (
          <p role="alert" style={styles.error}>
            {formError}
          </p>
        )}

        {successMessage && (
          <div role="status">
            <p style={styles.success}>
              {successMessage}
              {addedBike ? ` Bike ID: ${addedBike.bike_id}.` : ""}
            </p>
            {qrCode && (
              <img
                src={qrCode}
                alt={`QR code for ${addedBike?.model ?? "the new bike"}`}
                style={styles.qrImage}
              />
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminBikes;