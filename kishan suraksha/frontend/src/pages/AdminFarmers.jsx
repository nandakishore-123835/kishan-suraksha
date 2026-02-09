import { useState, useEffect } from 'react';
import { admin } from '../api/client';
import './AdminFarmers.css';

export default function AdminFarmers() {
  const [list, setList] = useState([]);

  useEffect(() => {
    admin.farmers().then(setList).catch(console.error);
  }, []);

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');

  return (
    <div className="admin-farmers">
      <h1 className="page-title">Farmers</h1>
      <p className="page-sub">Registered farmers ({list.length})</p>
      <div className="card">
        {list.length === 0 ? (
          <p className="muted">No farmers yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>District</th>
                  <th>State</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {list.map((f) => (
                  <tr key={f.id}>
                    <td>{f.name}</td>
                    <td>{f.phone}</td>
                    <td>{f.district || '—'}</td>
                    <td>{f.state || '—'}</td>
                    <td>{formatDate(f.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
