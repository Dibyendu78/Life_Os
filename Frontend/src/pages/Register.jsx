import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import { MdEmail, MdLock, MdPerson, MdLogin } from 'react-icons/md';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    first_name: '', last_name: '', email: '', password: '', confirm_password: '' 
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/account/register/', formData);
      setSuccess(response.data.message || 'Account created successfully!');
      
      // Delay navigation slightly so they can read the success message
      setTimeout(() => navigate('/login'), 2500);
      
    } catch (err) {
      // Very basic error parsing for DRF serializer errors
      const errData = err.response?.data?.error || {};
      const firstErrorKey = Object.keys(errData)[0];
      const errorMessage = firstErrorKey 
        ? `${firstErrorKey}: ${errData[firstErrorKey][0]}` 
        : 'An error occurred during registration.';
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-primary)',
      padding: '24px'
    }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: '460px', padding: '32px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px', height: '48px', margin: '0 auto 16px',
            background: 'var(--gradient-purple)', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: '1.5rem', boxShadow: '0 0 20px rgba(155, 114, 245, 0.2)'
          }}>
            <MdLogin />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Create Account</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Join AI LifeOS and take control of your life</p>
        </div>

        {error && (
          <div className="alert-box danger" style={{ marginBottom: '20px' }}>
            <div className="alert-desc" style={{ color: 'var(--accent-red)' }}>{error}</div>
          </div>
        )}

        {success && (
          <div className="alert-box success" style={{ marginBottom: '20px' }}>
            <div className="alert-desc" style={{ color: 'var(--accent-green)' }}>{success}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">First Name</label>
              <div className="input-wrapper">
                <MdPerson className="input-icon" />
                <input
                  type="text"
                  name="first_name"
                  className="input-field"
                  placeholder="John"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label">Last Name</label>
              <div className="input-wrapper">
                <MdPerson className="input-icon" />
                <input
                  type="text"
                  name="last_name"
                  className="input-field"
                  placeholder="Doe"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div className="input-wrapper">
              <MdEmail className="input-icon" />
              <input
                type="email"
                name="email"
                className="input-field"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-wrapper">
              <MdLock className="input-icon" />
              <input
                type="password"
                name="password"
                className="input-field"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Confirm Password</label>
            <div className="input-wrapper">
              <MdLock className="input-icon" />
              <input
                type="password"
                name="confirm_password"
                className="input-field"
                placeholder="••••••••"
                value={formData.confirm_password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button 
            className="btn btn-primary" 
            type="submit" 
            disabled={loading}
            style={{ 
              marginTop: '8px', justifyContent: 'center', padding: '12px',
              background: 'var(--gradient-purple)', boxShadow: '0 4px 15px rgba(155, 114, 245, 0.3)'
            }}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-purple)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
