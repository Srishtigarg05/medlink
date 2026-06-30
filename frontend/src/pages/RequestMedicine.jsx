import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, MapPin, Phone, User, CheckCircle, HelpCircle, AlertCircle } from 'lucide-react';
import { requestAPI } from '../services/api';
import Spinner from '../components/Spinner';

const RequestMedicine = ({ user, showToast }) => {
  const [requests, setRequests] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    description: '',
    city: '',
    contactInfo: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchOpenRequests();
  }, []);

  const fetchOpenRequests = async () => {
    setLoading(true);
    try {
      const response = await requestAPI.getAll();
      setRequests(response.data);
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      showToast('Please log in to submit a request.', 'warning');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      await requestAPI.create({
        name: formData.name,
        quantity: parseInt(formData.quantity),
        description: formData.description,
        city: formData.city,
        contactInfo: formData.contactInfo
      });

      showToast('Medicine request posted successfully!', 'success');
      setFormData({
        name: '',
        quantity: '',
        description: '',
        city: '',
        contactInfo: ''
      });
      fetchOpenRequests();
    } catch (err) {
      console.error('Request submit error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to submit request. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFulfillRequest = async (id, requesterId, reqName) => {
    if (!user) {
      showToast('Please log in to fulfill medicine requests.', 'warning');
      navigate('/login');
      return;
    }

    if (user.id === requesterId) {
      showToast('You cannot mark your own request as fulfilled from here.', 'warning');
      return;
    }

    if (window.confirm(`Are you sure you want to mark this request for '${reqName}' as fulfilled? This will notify the patient.`)) {
      try {
        await requestAPI.updateStatus(id, 'FULFILLED');
        showToast('Request fulfilled. Patient has been notified!', 'success');
        fetchOpenRequests();
      } catch (err) {
        console.error('Fulfill request error:', err);
        showToast('Failed to fulfill request.', 'error');
      }
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800 }}>Request Medicine</h2>
        <p style={{ color: 'var(--text-sub)' }}>
          Can't find what you are looking for in listings? Create a public request, or browse open requests from other patients.
        </p>
      </div>

      <div className="dashboard-columns" style={{ gridTemplateColumns: '1.2fr 2fr' }}>
        {/* Left Column: Form */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={20} style={{ color: 'var(--primary)' }} /> Create Request Form
          </h3>

          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="req-name">Medicine Name Needed</label>
              <input
                type="text"
                id="req-name"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="E.g., Lipitor 10mg, Metformin"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-qty">Quantity Needed</label>
              <input
                type="number"
                id="req-qty"
                name="quantity"
                min="1"
                className="form-input"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="2"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-city">City / Region</label>
              <input
                type="text"
                id="req-city"
                name="city"
                className="form-input"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="Boston, MA"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-contact">Contact Information</label>
              <input
                type="text"
                id="req-contact"
                name="contactInfo"
                className="form-input"
                value={formData.contactInfo}
                onChange={handleInputChange}
                placeholder="Phone number, email, or telegram"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-desc">Additional Details / Prescription proof note</label>
              <textarea
                id="req-desc"
                name="description"
                className="form-input form-textarea"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe urgency, doctor dosage requests, or relevant details."
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={submitting}>
              {submitting ? 'Posting request...' : 'Post Medicine Request'}
            </button>
          </form>
        </div>

        {/* Right Column: Open Requests List */}
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Open Patient Requests</h3>
          {loading ? (
            <Spinner size="large" />
          ) : requests.length === 0 ? (
            <div className="empty-state">
              <HelpCircle className="empty-state-icon" />
              <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>No Active Requests</h4>
              <p style={{ color: 'var(--text-sub)', fontSize: '13px' }}>
                There are currently no active public requests. If you have unused medicines, you can click "Donate Medicine" to create a listing!
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {requests.map((req) => (
                <div key={req.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ fontWeight: 800, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {req.name} <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)' }}>(Qty: {req.quantity})</span>
                      </h4>
                      <p style={{ fontSize: '13px', color: 'var(--text-sub)', marginTop: '4px' }}>Requested by: {req.requester.name}</p>
                    </div>
                    {req.status === 'FULFILLED' ? (
                      <span className="badge badge-approved" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle size={12} /> Fulfilled
                      </span>
                    ) : (
                      <span className="badge badge-pending">Active Request</span>
                    )}
                  </div>

                  <p style={{ fontSize: '14px', color: 'var(--text-sub)', lineHeight: '1.5' }}>
                    {req.description || 'No additional details provided.'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: 'var(--text-sub)', borderTop: '1px solid var(--border)', paddingTop: '12px', marginTop: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={14} style={{ color: 'var(--primary)' }} /> {req.city}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={14} style={{ color: 'var(--secondary)' }} /> Contact: {req.contactInfo}
                    </span>
                  </div>

                  {req.status !== 'FULFILLED' && user?.id !== req.requester.id && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                      <button 
                        onClick={() => handleFulfillRequest(req.id, req.requester.id, req.name)} 
                        className="btn btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                      >
                        Fulfill Request
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestMedicine;
