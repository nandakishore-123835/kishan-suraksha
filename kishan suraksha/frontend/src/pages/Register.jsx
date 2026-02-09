import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth as authApi } from '../api/client';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', phone: '', password: '', district: '', state: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user, token } = await authApi.register({ ...form, role: 'farmer' });
      login(user, token);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🌾 Kisan Suraksha</div>
        <h1>Farmer Registration</h1>
        <p className="auth-sub">Create your account to get alerts and support</p>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Full name</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>Phone number</label>
            <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="10-digit mobile" required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>District (optional)</label>
            <input name="district" value={form.district} onChange={handleChange} />
          </div>
          <div className="input-group">
            <label>State (optional)</label>
            <input name="state" value={form.state} onChange={handleChange} />
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
