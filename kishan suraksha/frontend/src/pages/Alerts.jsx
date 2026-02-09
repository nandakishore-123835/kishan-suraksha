import { useState, useEffect } from 'react';
import { alerts as alertsApi } from '../api/client';
import './Alerts.css';

export default function Alerts() {
  const [list, setList] = useState([]);
  const [sosSending, setSosSending] = useState(false);

  useEffect(() => {
    alertsApi.list().then(setList).catch(console.error);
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
      await alertsApi.sendSOS({ lat, lng, message: 'Emergency - need assistance' });
      alert('SOS sent! Help is on the way.');
    } catch (e) {
      alert(e.message || 'Failed to send SOS.');
    } finally {
      setSosSending(false);
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleString() : '');

  return (
    <div className="alerts-page">
      <h1 className="page-title">Alerts & SOS</h1>

      <div className="sos-block card">
        <h2>🚨 Emergency SOS</h2>
        <p>Press the button below in case of emergency. Your location will be shared with the agriculture authority.</p>
        <button type="button" className="btn btn-danger sos-btn-inline" onClick={sendSOS} disabled={sosSending}>
          {sosSending ? 'Sending...' : 'Send SOS Now'}
        </button>
      </div>

      <div className="card">
        <h2>📢 Alerts for your area</h2>
        {list.length === 0 ? (
          <p className="muted">No alerts at the moment. Check back later.</p>
        ) : (
          <ul className="alerts-list">
            {list.map((a) => (
              <li key={a.id} className={`alert-item severity-${a.severity || 'medium'}`}>
                <span className="alert-type">{a.type}</span>
                <strong>{a.title}</strong>
                <p>{a.message}</p>
                <time>{formatDate(a.created_at)}</time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
