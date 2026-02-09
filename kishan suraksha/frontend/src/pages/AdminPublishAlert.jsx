import { useState } from 'react';
import { admin } from '../api/client';
import './AdminPublishAlert.css';

export default function AdminPublishAlert() {
  const [form, setForm] = useState({
    type: 'weather',
    title: '',
    message: '',
    severity: 'medium',
    district: '',
    state: '',
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      alert('Title and message are required.');
      return;
    }
    setLoading(true);
    setDone(false);
    try {
      await admin.publishAlert({
        type: form.type,
        title: form.title.trim(),
        message: form.message.trim(),
        severity: form.severity,
        district: form.district.trim() || undefined,
        state: form.state.trim() || undefined,
      });
      setForm((f) => ({ ...f, title: '', message: '' }));
      setDone(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-publish">
      <h1 className="page-title">Publish Alert</h1>
      <p className="page-sub">Send weather, disaster, or advisory alerts to farmers (optionally by area).</p>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="weather">Weather</option>
              <option value="disaster">Disaster</option>
              <option value="advisory">Advisory</option>
              <option value="scheme">Scheme</option>
            </select>
          </div>
          <div className="input-group">
            <label>Title *</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Heavy rain alert" required />
          </div>
          <div className="input-group">
            <label>Message *</label>
            <textarea name="message" value={form.message} onChange={handleChange} rows={4} placeholder="Full alert message for farmers" required />
          </div>
          <div className="input-group">
            <label>Severity</label>
            <select name="severity" value={form.severity} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div className="form-row">
            <div className="input-group">
              <label>District (optional – leave blank for all)</label>
              <input name="district" value={form.district} onChange={handleChange} placeholder="District" />
            </div>
            <div className="input-group">
              <label>State (optional)</label>
              <input name="state" value={form.state} onChange={handleChange} placeholder="State" />
            </div>
          </div>
          {done && <p className="success-msg">Alert published successfully.</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Publishing...' : 'Publish Alert'}
          </button>
        </form>
      </div>
    </div>
  );
}
