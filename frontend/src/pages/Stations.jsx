
import { useState, useEffect } from 'react';
import api from '../api/client';
import './Stations.css';



function Stations() {
  const [search, setSearch] = useState('');
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const [stations, setStations] = useState([]);

useEffect(() => {
  const fetchStations = async () => {
    try {
      const response = await api.get('/stations');
      setStations(response.data.stations);
    } catch (error) {
      setError('Failed to load stations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  fetchStations();
}, []);
  const filteredStations = stations.filter((station) =>
    station.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="stations-page">

      <h1>Bike Stations</h1>
      <p className="stations-subtitle">
        Find a nearby station and check bike availability.
      </p>
      <p className="stations-count">
  {filteredStations.length} stations found
</p>

      <input
        type="text"
        placeholder="Search for a station..."
        className="stations-search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

     

      <div className="stations-list">
       {loading ? (
  <p>Loading stations...</p>
) : error ? (
  <p className="stations-error">{error}</p>
) : filteredStations.length > 0 ? (
  filteredStations.map((station) => (
    <div className="station-card" key={station.station_id}>
      <h2>{station.name}</h2>

      <div className={`station-availability ${
        station.available_bikes > 0 ? 'available' : 'unavailable'
      }`}>
        <span className="availability-dot"></span>
        {station.available_bikes > 0
          ? 'Bikes available'
          : 'No bikes available'}
      </div>

      <p>
        Available bikes: <strong>{station.available_bikes}</strong>
      </p>

      <p>
        Total capacity: <strong>{station.capacity}</strong>
      </p>
    </div>
  ))
) : (
  <p className="stations-empty">No stations found.</p>
)}
      </div>

    </div>
  );
}

export default Stations;
