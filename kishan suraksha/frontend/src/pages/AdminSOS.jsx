import { useState, useEffect } from 'react';
import { admin } from '../api/client';
import './AdminSOS.css';

export default function AdminSOS() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    setLoading(true);
    admin
      .sos()
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch((e) => {
        setError(e.message || 'Failed to load SOS alerts.');
        setList([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await admin.updateSOS(id, status);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleString() : '—');

  const alertsList = Array.isArray(list) ? list : [];

  return (
    <div className="admin-sos">
      <h1 className="page-title">SOS Alerts</h1>
      <p className="page-sub">Emergency alerts from farmers. Acknowledge and resolve.</p>
      <div className="card">
        {loading && <p className="admin-sos-loading">Loading SOS alerts…</p>}
        {error && (
          <p className="admin-sos-error">
            {error}
            <button type="button" className="btn btn-outline btn-sm retry-btn" onClick={load}>Retry</button>
          </p>
        )}
        {!loading && !error && alertsList.length === 0 && (
          <p className="muted">No SOS alerts.</p>
        )}
        {!loading && !error && alertsList.length > 0 && (
          <ul className="sos-list">
            {alertsList.map((s) => (
              <li key={s.id} className={`sos-item status-${s.status}`}>
                <div className="sos-meta">
                  <strong>{s.farmer_name ?? 'Unknown'}</strong> — {s.farmer_phone ?? '—'}
                  <time>{formatDate(s.created_at)}</time>
                </div>
                <p>{s.message || 'Emergency - need assistance'}</p>
                {s.lat != null && s.lng != null && (
  <p className="sos-loc">
    Location: <a href={`https://www.google.com/maps?q=${s.lat},${s.lng}`} target="_blank" rel="noopener noreferrer">View on map</a>
  </p>
)}
                <div className="sos-actions">
                  <span className="badge">{s.status}</span>
                  {s.status === 'pending' && (
                    <>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => updateStatus(s.id, 'acknowledged')}>Acknowledge</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => updateStatus(s.id, 'resolved')}>Resolve</button>
                    </>
                  )}
                  {s.status === 'acknowledged' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => updateStatus(s.id, 'resolved')}>Mark Resolved</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
