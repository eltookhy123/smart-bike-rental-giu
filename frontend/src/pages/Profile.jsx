import { useEffect, useState } from 'react';
import api from '../api/client';
import './Profile.css';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ full_name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api.get('/users/me'), api.get('/users/me/stats')])
      .then(([profileResponse, statsResponse]) => {
        setProfile(profileResponse.data.user);
        setStats(statsResponse.data.stats);
      })
      .catch(() => setError('Could not load your profile. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  const startEditing = () => {
    setForm({ full_name: profile.full_name, phone: profile.phone || '' });
    setMessage('');
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      setMessage('Full name cannot be empty.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const response = await api.patch('/users/me', {
        fullName: form.full_name,
        phone: form.phone,
      });
      setProfile(response.data.user);
      setIsEditing(false);
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Could not save your changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-page"><p>Loading your profile...</p></div>;
  }

  if (error) {
    return <div className="profile-page"><p role="alert">{error}</p></div>;
  }

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <p className="profile-subtitle">
        View and manage your personal information.
      </p>

      <div className="profile-card">
        <h2>Personal Information</h2>

        {message && <p role="status">{message}</p>}

        {!isEditing && (
          <button className="edit-profile-btn" onClick={startEditing}>
            Edit Profile
          </button>
        )}

        {isEditing ? (
          <div className="profile-edit-form">
            <label>Full Name</label>
            <input
              type="text"
              maxLength={100}
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />

            <label>Phone Number</label>
            <input
              type="text"
              maxLength={30}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <div className="profile-actions">
              <button type="button" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setIsEditing(false);
                  setMessage('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p>Full Name: <strong>{profile.full_name}</strong></p>
            <p>GIU ID: <strong>{profile.giu_id}</strong></p>
            <p>Email: <strong>{profile.email}</strong></p>
            <p>Role: <strong>{profile.role}</strong></p>
            <p>Phone: <strong>{profile.phone || 'Not added'}</strong></p>
            <p>
              Member Since:{' '}
              <strong>{new Date(profile.created_at).toLocaleDateString()}</strong>
            </p>
          </>
        )}
      </div>

      <div className="profile-stats">
        <h2>My Activity</h2>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Distance</h3>
            <p>{stats.distanceKm} km</p>
          </div>

          <div className="stat-card">
            <h3>CO{'\u2082'} Saved</h3>
            <p>{stats.co2SavedG} g</p>
          </div>

          <div className="stat-card">
            <h3>Calories Burned</h3>
            <p>{stats.caloriesBurned} kcal</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;