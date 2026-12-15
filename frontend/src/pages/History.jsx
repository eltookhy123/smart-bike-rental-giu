import { useEffect, useState } from 'react';
import api from '../api/client';
import './History.css';

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function History() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/rentals/history')
      .then((response) => setRides(response.data.rentals))
      .catch(() => setError('Could not load your ride history. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  // Adds up one field across all rides (empty values count as 0)
  const sum = (field) =>
    rides.reduce((total, ride) => total + Number(ride[field] || 0), 0);

  if (loading) {
    return <div className="history-page"><p>Loading your rides...</p></div>;
  }

  if (error) {
    return <div className="history-page"><p role="alert">{error}</p></div>;
  }

  return (
    <div className="history-page">
      <h1>Ride History</h1>

      <p className="history-subtitle">
        View your previous rides and track your cycling activity.
      </p>

      <div className="history-summary">
        <div className="summary-card">
          <h3>Total Rides</h3>
          <p>{rides.length}</p>
        </div>

        <div className="summary-card">
          <h3>Total Distance</h3>
          <p>{sum('distance').toFixed(1)} km</p>
        </div>

        <div className="summary-card">
          <h3>Total Spent</h3>
          <p>{sum('total_cost').toFixed(2)} EGP</p>
        </div>

        <div className="summary-card">
          <h3>CO{'\u2082'} Saved</h3>
          <p>{sum('co2_saved_g')} g</p>
        </div>
      </div>

      <h2 className="rides-heading">Your Previous Rides</h2>

      {rides.length === 0 && <p>You have no rides yet.</p>}

      <div className="rides-list">
        {rides.map((ride) => (
          <div className="ride-card" key={ride.rental_id}>
            <h2>Ride #{ride.rental_id}</h2>

            <p>
              Date: <strong>{new Date(ride.start_time).toLocaleDateString()}</strong>
            </p>
            <p>
              Start time: <strong>{formatTime(ride.start_time)}</strong>
            </p>
            <p>
              End time:{' '}
              <strong>{ride.end_time ? formatTime(ride.end_time) : 'Not ended'}</strong>
            </p>
            <p>
              Duration:{' '}
              <strong>
                {ride.end_time
                  ? `${Math.round((new Date(ride.end_time) - new Date(ride.start_time)) / 60000)} minutes`
                  : 'In progress'}
              </strong>
            </p>
            <p>
              Bike ID: <strong>{ride.bike_id}</strong>
            </p>
            <p>
              Distance: <strong>{Number(ride.distance || 0)} km</strong>
            </p>
            <p>
              Total cost: <strong>{Number(ride.total_cost || 0)} EGP</strong>
            </p>
            <p>
              CO{'\u2082'} saved: <strong>{ride.co2_saved_g || 0} g</strong>
            </p>
            <p>
              Calories burned: <strong>{ride.calories_burned || 0} kcal</strong>
            </p>

            <span className="ride-status">{ride.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default History;