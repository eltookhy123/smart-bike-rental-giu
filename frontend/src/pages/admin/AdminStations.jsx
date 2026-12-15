import { useEffect, useState } from "react";
import api from "../../api/client";

const initialForm = {
  name: "",
  latitude: "",
  longitude: "",
  capacity: "",
};

const styles = {
  page: {
    minHeight: "100vh",
    boxSizing: "border-box",
    padding: "24px 16px",
    backgroundColor: "#F7F5F0",
    color: "#111111",
    fontFamily: "Arial, sans-serif",
  },
  content: {
    width: "100%",
    maxWidth: "900px",
    margin: "0 auto",
  },
  heading: {
    margin: "0 0 20px",
    color: "#111111",
  },
  section: {
    marginBottom: "24px",
    padding: "18px",
    border: "1px solid #B8812A",
    borderRadius: "8px",
    backgroundColor: "#F7F5F0",
  },
  form: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
    gap: "14px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    color: "#111111",
    fontWeight: 600,
  },
  input: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "40px",
    padding: "8px 10px",
    border: "1px solid #B8812A",
    borderRadius: "4px",
    backgroundColor: "#F7F5F0",
    color: "#111111",
    fontSize: "16px",
  },
  button: {
    minHeight: "40px",
    padding: "9px 14px",
    border: "1px solid #B8812A",
    borderRadius: "4px",
    backgroundColor: "#B8812A",
    color: "#111111",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
  },
  message: {
    margin: "12px 0 0",
    color: "#111111",
  },
  error: {
    margin: "12px 0 0",
    color: "#C8282B",
  },
  stationList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
    gap: "14px",
  },
  station: {
    padding: "16px",
    border: "1px solid #B8812A",
    borderRadius: "8px",
    backgroundColor: "#F7F5F0",
  },
  stationName: {
    margin: "0 0 10px",
    color: "#111111",
  },
  stationDetail: {
    margin: "6px 0",
    color: "#111111",
  },
};

function getErrorMessage(error) {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

function AdminStations() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchStations() {
      setLoading(true);
      setLoadError("");

      try {
        const response = await api.get("/stations");
        if (!cancelled) setStations(response.data.stations);
      } catch (error) {
        if (!cancelled) setLoadError(getErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchStations();

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  function loadStations() {
    setReloadCount((count) => count + 1);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setFormError("");
    setSuccessMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    if (
      !form.name.trim() ||
      !form.latitude.trim() ||
      !form.longitude.trim() ||
      !form.capacity.trim()
    ) {
      setFormError("Please fill in every field.");
      return;
    }

    const name = form.name.trim();
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const capacity = Number(form.capacity);

    if (name.length > 100) {
      setFormError("Name must be between 1 and 100 characters.");
      return;
    }

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      setFormError("Latitude must be between -90 and 90.");
      return;
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      setFormError("Longitude must be between -180 and 180.");
      return;
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setFormError("Capacity must be a positive whole number.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/stations", { name, latitude, longitude, capacity });
      setForm(initialForm);
      setSuccessMessage("Station added successfully.");
      loadStations();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.content}>
        <h1 style={styles.heading}>Manage stations</h1>

        <section style={styles.section} aria-labelledby="add-station-heading">
          <h2 id="add-station-heading" style={styles.heading}>
            Add station
          </h2>

          <form style={styles.form} onSubmit={handleSubmit} noValidate>
            <div style={styles.field}>
              <label style={styles.label} htmlFor="station-name">
                Name
              </label>
              <input
                id="station-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                maxLength={100}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label} htmlFor="station-latitude">
                Latitude
              </label>
              <input
                id="station-latitude"
                name="latitude"
                type="number"
                value={form.latitude}
                onChange={handleChange}
                min={-90}
                max={90}
                step="any"
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label} htmlFor="station-longitude">
                Longitude
              </label>
              <input
                id="station-longitude"
                name="longitude"
                type="number"
                value={form.longitude}
                onChange={handleChange}
                min={-180}
                max={180}
                step="any"
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label} htmlFor="station-capacity">
                Capacity
              </label>
              <input
                id="station-capacity"
                name="capacity"
                type="number"
                value={form.capacity}
                onChange={handleChange}
                min={1}
                step={1}
                style={styles.input}
              />
            </div>

            <div style={{ ...styles.field, justifyContent: "flex-end" }}>
              <button type="submit" disabled={saving} style={styles.button}>
                {saving ? "Saving..." : "Add station"}
              </button>
            </div>
          </form>

          {formError && (
            <p role="alert" style={styles.error}>
              {formError}
            </p>
          )}
          {successMessage && (
            <p role="status" style={styles.message}>
              {successMessage}
            </p>
          )}
        </section>

        <section aria-labelledby="stations-heading">
          <h2 id="stations-heading" style={styles.heading}>
            Stations
          </h2>

          {loading ? (
            <p style={styles.message}>Loading stations...</p>
          ) : loadError ? (
            <div>
              <p role="alert" style={styles.error}>
                {loadError}
              </p>
              <button type="button" onClick={loadStations} style={styles.button}>
                Try again
              </button>
            </div>
          ) : stations.length === 0 ? (
            <p style={styles.message}>No stations found.</p>
          ) : (
            <div style={styles.stationList}>
              {stations.map((station) => (
                <article key={station.station_id} style={styles.station}>
                  <h3 style={styles.stationName}>{station.name}</h3>
                  <p style={styles.stationDetail}>
                    Location: {station.latitude}, {station.longitude}
                  </p>
                  <p style={styles.stationDetail}>
                    Capacity: {station.capacity}
                  </p>
                  <p style={styles.stationDetail}>
                    Available bikes: {station.available_bikes}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default AdminStations;