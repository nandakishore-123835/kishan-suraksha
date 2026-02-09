import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { farmer, alerts } from '../api/client';
import './FarmerDashboard.css';

export default function FarmerDashboard() {
  const [profile, setProfile] = useState(null);
  const [alertsList, setAlertsList] = useState([]);
  const [sosSending, setSosSending] = useState(false);

  useEffect(() => {
    farmer.profile().then(setProfile).catch(console.error);
    alerts.list().then(setAlertsList).catch(console.error);
  }, []);

  const sendSOS = async () => {
    if (sosSending) return;
    setSosSending(true);
    try {
      let lat, lng;
      if (navigator.geolocation) {
        const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      }
      await alerts.sendSOS({ lat, lng, message: 'Emergency - need assistance' });
      alert('SOS sent! Help is on the way. Stay safe.');
    } catch (e) {
      alert(e.message || 'Failed to send SOS. Try again.');
    } finally {
      setSosSending(false);
    }
  };

  return (
    <div className="farmer-dash">
      <h1 className="page-title">Welcome, {profile?.name || 'Farmer'}</h1>
      <p className="page-sub">Stay safe with weather alerts, crop tips, and quick help.</p>

      <div className="sos-section">
        <button type="button" className="sos-btn" onClick={sendSOS} disabled={sosSending}>
          <span className="sos-icon">🚨</span>
          <span>{sosSending ? 'Sending...' : 'SOS - Emergency Help'}</span>
        </button>
        <p className="sos-hint">Press in emergency. Your location will be shared with authorities.</p>
      </div>

      <div className="dash-grid">
        <Link to="/weather" className="dash-card">
          <span className="dash-icon">🌦️</span>
          <h3>Weather</h3>
          <p>Check forecast and get rain/drought alerts</p>
        </Link>
        <Link to="/alerts" className="dash-card">
          <span className="dash-icon">📢</span>
          <h3>Alerts</h3>
          <p>Weather, disaster & crop advisories</p>
        </Link>
        <Link to="/farms" className="dash-card">
          <span className="dash-icon">🌱</span>
          <h3>My Farms</h3>
          <p>Add farm & crop details</p>
        </Link>
        <Link to="/schemes" className="dash-card">
          <span className="dash-icon">🧾</span>
          <h3>Schemes & Insurance</h3>
          <p>Government schemes and benefits</p>
        </Link>
      </div>

      {alertsList.length > 0 && (
        <div className="card recent-alerts">
          <h2>Recent Alerts</h2>
          <ul>
            {alertsList.slice(0, 5).map((a) => (
              <li key={a.id} className={`severity-${a.severity || 'medium'}`}>
                <strong>{a.title}</strong> — {a.message?.slice(0, 80)}…
              </li>
            ))}
          </ul>
          <Link to="/alerts" className="link-more">View all alerts →</Link>
        </div>
      )}
    </div>
  );
}
