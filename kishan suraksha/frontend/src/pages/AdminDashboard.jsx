import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { admin } from '../api/client';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [farmersCount, setFarmersCount] = useState(0);
  const [sosPending, setSosPending] = useState(0);
  const [analytics, setAnalytics] = useState([]);

  useEffect(() => {
    admin.farmers().then((r) => setFarmersCount(r.length)).catch(console.error);
    admin.sos().then((r) => setSosPending(r.filter((s) => s.status === 'pending').length)).catch(console.error);
    admin.analyticsCrops().then(setAnalytics).catch(console.error);
  }, []);

  return (
    <div className="admin-dash">
      <h1 className="page-title">Admin Dashboard</h1>
      <p className="page-sub">Agriculture Authority – manage farmers, alerts, and SOS.</p>

      <div className="admin-cards">
        <Link to="/admin/farmers" className="admin-card card">
          <span className="admin-card-n">{farmersCount}</span>
          <h3>Farmers</h3>
          <p>View & manage registered farmers</p>
        </Link>
        <Link to="/admin/sos" className="admin-card card">
          <span className="admin-card-n sos-pending">{sosPending}</span>
          <h3>SOS Alerts</h3>
          <p>Pending: {sosPending} — respond to emergencies</p>
        </Link>
        <Link to="/admin/alerts" className="admin-card card">
          <span className="admin-card-icon">📢</span>
          <h3>Publish Alert</h3>
          <p>Weather, disaster or advisory</p>
        </Link>
      </div>

      {analytics.length > 0 && (
        <div className="card">
          <h2>Area-wise crop summary</h2>
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th>State</th>
                  <th>Crop</th>
                  <th>Total acres</th>
                  <th>Farms</th>
                </tr>
              </thead>
              <tbody>
                {analytics.map((row, i) => (
                  <tr key={i}>
                    <td>{row.district || '—'}</td>
                    <td>{row.state || '—'}</td>
                    <td>{row.crop_name}</td>
                    <td>{row.total_acres}</td>
                    <td>{row.farm_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
