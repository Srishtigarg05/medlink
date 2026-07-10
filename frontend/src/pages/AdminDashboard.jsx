import React, { useState, useEffect } from 'react';
import { Shield, Users, FolderHeart, FileCheck, ClipboardList, Check, X as CancelIcon, Trash2 } from 'lucide-react';
import { adminAPI, medicineAPI } from '../services/api';
import Spinner from '../components/Spinner';

const AdminDashboard = ({ showToast }) => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('verify'); // verify, users, medicines

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await adminAPI.getStats();
      setStats(statsRes.data);

      const usersRes = await adminAPI.getUsers();
      setUsers(usersRes.data);

      const medicinesRes = await adminAPI.getMedicines(); // Get all including pending
      setAllMedicines(medicinesRes.data);
    } catch (error) {
      console.error('Error loading admin dashboard:', error);
      showToast('Error loading administrative data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, status) => {
    try {
      await adminAPI.verifyListing(id, status);
      showToast(`Listing ${status.toLowerCase()} successfully.`, 'success');
      fetchAdminData();
    } catch (error) {
      console.error('Verify error:', error);
      showToast('Action failed.', 'error');
    }
  };

  const handleDeleteListing = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this medicine listing?')) {
      try {
        await adminAPI.deleteListing(id);
        showToast('Listing deleted successfully.', 'success');
        fetchAdminData();
      } catch (error) {
        console.error('Delete error:', error);
        showToast('Failed to delete listing.', 'error');
      }
    }
  };

  const getStatusBadge = (status) => {
    const s = status ? status.toUpperCase() : 'PENDING';
    switch (s) {
      case 'APPROVED': return <span className="badge badge-approved">Approved</span>;
      case 'REJECTED': return <span className="badge badge-rejected">Rejected</span>;
      case 'CLAIMED': return <span className="badge badge-claimed">Claimed</span>;
      default: return <span className="badge badge-pending">Pending</span>;
    }
  };

  const pendingMedicines = allMedicines.filter(m => m.status === 'PENDING');

  if (loading) {
    return <Spinner fullPage={true} />;
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ padding: '8px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)' }}>
          <Shield size={28} />
        </div>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 800 }}>Admin Command Center</h2>
          <p style={{ color: 'var(--text-sub)' }}>Audit listings verification queue, manage registered profiles, and review system stats.</p>
        </div>
      </div>

      {/* Admin stats widgets */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)' }}>
            <Users size={20} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.totalUsers || 0}</h4>
            <p>Total Users</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <ClipboardList size={20} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.pendingListings || 0}</h4>
            <p>Pending Review</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary)' }}>
            <FileCheck size={20} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.activeListings || 0}</h4>
            <p>Active Listings</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent)' }}>
            <FolderHeart size={20} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.medicineRequests || 0}</h4>
            <p>Requests</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'var(--bg-surface-elevated)', color: 'var(--text-main)' }}>
            <ClipboardList size={20} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.purchasedMedicines || 0}</h4>
            <p>Claims</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border)', marginBottom: '24px', paddingBottom: '8px' }}>
        <button 
          onClick={() => setActiveTab('verify')} 
          className={`btn ${activeTab === 'verify' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '8px 16px', fontSize: '14px' }}
        >
          Verification Queue ({pendingMedicines.length})
        </button>
        <button 
          onClick={() => setActiveTab('users')} 
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '8px 16px', fontSize: '14px' }}
        >
          Manage Users ({users.length})
        </button>
        <button 
          onClick={() => setActiveTab('medicines')} 
          className={`btn ${activeTab === 'medicines' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '8px 16px', fontSize: '14px' }}
        >
          All Listings ({allMedicines.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'verify' && (
        <div className="card" style={{ padding: '24px 0 0 0', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, padding: '0 24px 16px 24px' }}>Verify Medicines Queue</h3>
          {pendingMedicines.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-sub)', fontSize: '14px', padding: '48px 0', borderTop: '1px solid var(--border)' }}>
              No medicine listings waiting for verification. Great job!
            </p>
          ) : (
            <div className="table-container" style={{ border: 'none', borderRadius: 0, margin: 0 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Category</th>
                    <th>Donor</th>
                    <th>Expiry Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingMedicines.map((med) => (
                    <tr key={med.id}>
                      <td><span style={{ fontWeight: 600 }}>{med.name}</span></td>
                      <td>{med.category}</td>
                      <td>{med.donor.name}</td>
                      <td>{med.expiryDate}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            onClick={() => handleVerify(med.id, 'APPROVED')} 
                            className="btn btn-secondary" 
                            style={{ padding: '4px 8px', fontSize: '12px' }}
                            title="Approve Listing"
                          >
                            <Check size={14} /> Approve
                          </button>
                          <button 
                            onClick={() => handleVerify(med.id, 'REJECTED')} 
                            className="btn btn-outline" 
                            style={{ padding: '4px 8px', fontSize: '12px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                            title="Reject Listing"
                          >
                            <CancelIcon size={14} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card" style={{ padding: '24px 0 0 0', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, padding: '0 24px 16px 24px' }}>Registered Platform Users</h3>
          <div className="table-container" style={{ border: 'none', borderRadius: 0, margin: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((usr) => (
                  <tr key={usr.id}>
                    <td><span style={{ fontWeight: 600 }}>{usr.name}</span></td>
                    <td>{usr.email}</td>
                    <td>{usr.phone || 'N/A'}</td>
                    <td>{usr.city || 'N/A'}</td>
                    <td>
                      <span className={`badge ${usr.role === 'ADMIN' ? 'badge-approved' : 'badge-claimed'}`}>
                        {usr.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'medicines' && (
        <div className="card" style={{ padding: '24px 0 0 0', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, padding: '0 24px 16px 24px' }}>All Medicine Listings</h3>
          {allMedicines.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-sub)', fontSize: '14px', padding: '48px 0', borderTop: '1px solid var(--border)' }}>
              No medicine listings registered yet.
            </p>
          ) : (
            <div className="table-container" style={{ border: 'none', borderRadius: 0, margin: 0 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Category</th>
                    <th>Donor</th>
                    <th>Qty</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allMedicines.map((med) => (
                    <tr key={med.id}>
                      <td><span style={{ fontWeight: 600 }}>{med.name}</span></td>
                      <td>{med.category}</td>
                      <td>{med.donor.name}</td>
                      <td>{med.quantity}</td>
                      <td>{med.expiryDate}</td>
                      <td>{getStatusBadge(med.status)}</td>
                      <td>
                        <button 
                          onClick={() => handleDeleteListing(med.id)} 
                          className="btn btn-outline" 
                          style={{ padding: '4px 8px', fontSize: '12px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          title="Delete Listing"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
