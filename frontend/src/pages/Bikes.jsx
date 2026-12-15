
import { useState, useEffect } from 'react';
import api from '../api/client';
import './Bikes.css';

function Bikes() {
  const [bikes, setBikes] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStation, setSelectedStation] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const response = await api.get('/bikes');
        setBikes(response.data.bikes);
      } catch (error) {
        setError('Failed to load bikes. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, []);

  const bikeTypes = [
    'All',
    ...new Set(bikes.map((bike) => bike.type).filter(Boolean))
  ];

  const stations = [
    ...new Map(
      bikes
        .filter((bike) => bike.station_id !== null)
        .map((bike) => [
          bike.station_id,
          bike.station_name
        ])
    )
  ];

  const filteredBikes = bikes.filter((bike) => {
        const isAvailable = bike.status === 'available';
    const matchesSearch =
      bike.model.toLowerCase().includes(search.toLowerCase()) ||
      (bike.station_name || '').toLowerCase().includes(search.toLowerCase());

    const matchesType =
      selectedType === 'All' || bike.type === selectedType;

    const matchesStation =
      selectedStation === 'All' ||
      String(bike.station_id) === selectedStation;

    return isAvailable && matchesSearch && matchesType && matchesStation;
  });

  return (
    <div className="bikes-page">
      <h1>Available Bikes</h1>

      <p className="bikes-subtitle">
        Find a bike and check its availability before starting your ride.
      </p>

      <input
        type="text"
        placeholder="Search by bike model or station..."
        className="bikes-search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="bike-filters">
        {bikeTypes.map((type) => (
          <button
            key={type}
            className={selectedType === type ? 'active' : ''}
            onClick={() => setSelectedType(type)}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="station-filter">
        <label htmlFor="station-select">Filter by station:</label>

        <select
          id="station-select"
          value={selectedStation}
          onChange={(e) => setSelectedStation(e.target.value)}
        >
          <option value="All">All Stations</option>

          {stations.map(([id, name]) => (
            <option key={id} value={String(id)}>
              {name || `Station ${id}`}
            </option>
          ))}
        </select>
      </div>

      <p className="bikes-count">
        {filteredBikes.length} bikes found
      </p>

      <div className="bikes-list">
        {loading ? (
          <p>Loading bikes...</p>
        ) : error ? (
          <p className="bikes-empty">{error}</p>
        ) : filteredBikes.length > 0 ? (
          filteredBikes.map((bike) => (
            <div className="bike-card" key={bike.bike_id}>
              <h2>{bike.model}</h2>

              <p>
                Bike type: <strong>{bike.type}</strong>
              </p>

              <p>
                Station: <strong>{bike.station_name || 'Not assigned'}</strong>
              </p>

              <p>
                Bike ID: <strong>#{bike.bike_id}</strong>
              </p>

              <span className="bike-status">
                {bike.status}
              </span>
            </div>
          ))
        ) : (
          <p className="bikes-empty">No bikes found.</p>
        )}
      </div>
    </div>
  );
}

export default Bikes;
