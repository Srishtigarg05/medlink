import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Phone, MapPin, AlertCircle } from 'lucide-react';
import { authAPI } from '../services/api';

const Register = ({ showToast }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    city: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Reset field error on change
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const errors = {};
    if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (formData.phone && !/^\d{10,15}$/.test(formData.phone.replace(/[^0-9]/g, ''))) {
      errors.phone = 'Please enter a valid phone number (10-15 digits)';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);

    try {
      // Exclude confirmPassword from registration request
      const { confirmPassword, ...registerPayload } = formData;
      await authAPI.register(registerPayload);
      showToast('Registration successful! Please log in.', 'success');
      navigate('/login?registered=true');
    } catch (err) {
      console.error('Registration error:', err);
      if (err.response && err.response.data) {
        if (err.response.data.errors) {
          setFieldErrors(err.response.data.errors);
        } else if (err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('Registration failed. Check details and try again.');
        }
      } else {
        setError('Connection to backend failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '32px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>⚕️</span>
          <h2 style={{ fontWeight: 800, fontSize: '24px' }}>Create an Account</h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '14px' }}>Join MedLink to donate or search for medicines</p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
              <input
                type="text"
                id="reg-name"
                name="name"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                value={formData.name}
                onChange={handleInputChange}
                placeholder="John Doe"
                required
              />
            </div>
            {fieldErrors.name && <span className="error-text">{fieldErrors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
              <input
                type="email"
                id="reg-email"
                name="email"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                value={formData.email}
                onChange={handleInputChange}
                placeholder="you@example.com"
                required
              />
            </div>
            {fieldErrors.email && <span className="error-text">{fieldErrors.email}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                <input
                  type="password"
                  id="reg-password"
                  name="password"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  required
                />
              </div>
              {fieldErrors.password && <span className="error-text">{fieldErrors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                <input
                  type="password"
                  id="reg-confirm"
                  name="confirmPassword"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  required
                />
              </div>
              {fieldErrors.confirmPassword && <span className="error-text">{fieldErrors.confirmPassword}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                <input
                  type="text"
                  id="reg-phone"
                  name="phone"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="9876543210"
                  required
                />
              </div>
              {fieldErrors.phone && <span className="error-text">{fieldErrors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-city">City</label>
              <div style={{ position: 'relative' }}>
                <MapPin style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
                <input
                  type="text"
                  id="reg-city"
                  name="city"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Boston"
                  required
                />
              </div>
              {fieldErrors.city && <span className="error-text">{fieldErrors.city}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-address">Full Address</label>
            <div style={{ position: 'relative' }}>
              <MapPin style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} size={18} />
              <input
                type="text"
                id="reg-address"
                name="address"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                value={formData.address}
                onChange={handleInputChange}
                placeholder="102 Main St, Apt 3B"
                required
              />
            </div>
            {fieldErrors.address && <span className="error-text">{fieldErrors.address}</span>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-sub)', marginTop: '24px' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Log in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
