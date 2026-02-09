import { useState, useEffect } from 'react';
import { schemes as schemesApi } from '../api/client';
import './Schemes.css';

export default function Schemes() {
  const [list, setList] = useState([]);

  useEffect(() => {
    schemesApi.list().then(setList).catch(console.error);
  }, []);

  return (
    <div className="schemes-page">
      <h1 className="page-title">🧾 Government Schemes & Insurance</h1>
      <p className="page-sub">Information on farmer support and insurance schemes.</p>

      {list.length === 0 ? (
        <div className="card"><p className="muted">No schemes listed yet.</p></div>
      ) : (
        <ul className="schemes-list">
          {list.map((s) => (
            <li key={s.id} className="card scheme-card">
              <span className="scheme-category">{s.category}</span>
              <h2>{s.title}</h2>
              <p className="scheme-desc">{s.description}</p>
              {s.eligibility && <p><strong>Eligibility:</strong> {s.eligibility}</p>}
              {s.link && (
                <a href={s.link} target="_blank" rel="noopener noreferrer" className="btn btn-outline scheme-link">
                  Official link →
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
