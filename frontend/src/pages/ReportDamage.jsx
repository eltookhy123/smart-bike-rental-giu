import { useEffect, useState } from 'react';
import api from '../api/client';
import './ReportDamage.css';

function ReportDamage() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedBike, setSelectedBike] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .get('/bikes')
      .then((response) => setBikes(response.data.bikes))
      .catch(() => setLoadError('Could not load the bikes. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!selectedBike) {
      setMessage('Please select a bike.');
      return;
    }

    if (!description.trim()) {
      setMessage('Please describe the damage.');
      return;
    }

    setSending(true);
    setMessage('');

    try {
      await api.post('/reports', {
        bikeId: Number(selectedBike),
        description: description.trim(),
      });
      setSelectedBike('');
      setDescription('');
      setMessage('Report submitted successfully!');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Could not send your report.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="report-page"><p>Loading bikes...</p></div>;
  }

  if (loadError) {
    return <div className="report-page"><p role="alert">{loadError}</p></div>;
  }

  return (
    <div className="report-page">
      <h1>Report Bike Damage</h1>

      <p className="report-subtitle">
        Help us keep our bikes safe by reporting any damage you notice.
      </p>

      <div className="report-card">
        <h2>Damage Report Form</h2>

        {bikes.length === 0 && <p>No bikes are available to report.</p>}

        <label htmlFor="bike-select">Select Bike</label>
        <select
          id="bike-select"
          value={selectedBike}
          onChange={(e) => setSelectedBike(e.target.value)}
        >
          <option value="">Choose a bike</option>
          {bikes.map((bike) => (
            <option key={bike.bike_id} value={bike.bike_id}>
              {bike.model} (ID: {bike.bike_id})
            </option>
          ))}
        </select>

        <label htmlFor="damage-description">Describe the Damage</label>
        <textarea
          id="damage-description"
          placeholder="Describe the problem with the bike..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="5"
        />

        <button
          type="button"
          className="submit-report-btn"
          onClick={handleSubmit}
          disabled={sending}
        >
          {sending ? 'Sending...' : 'Submit Report'}
        </button>

        {message && <p className="report-message" role="status">{message}</p>}
      </div>
    </div>
  );
}

export default ReportDamage;