import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, FileText, ShoppingCart, ListCollapse, BellRing, ChevronRight } from 'lucide-react';
import { userAPI, medicineAPI, requestAPI } from '../services/api';
import Spinner from '../components/Spinner';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [myDonations, setMyDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const statsRes = await userAPI.getDashboard();
      setStats(statsRes.data);

      const donationsRes = await medicineAPI.getMyListings();
      setMyDonations(donationsRes.data);

      const requestsRes = await requestAPI.getMyRequests();
      setMyRequests(requestsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return <Spinner fullPage={true} />;
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800 }}>User Dashboard</h2>
        <p style={{ color: 'var(--text-sub)' }}>Manage your listings, claims, requests, and track recent events.</p>
      </div>

      {/* Grid stats cards */}
      <div className="dashboard-grid">
        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary)' }}>
            <HeartHandshake size={24} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.totalDonations || 0}</h4>
            <p>Total Donations</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)' }}>
            <HeartHandshake size={24} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.activeListings || 0}</h4>
            <p>Active Listings</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent)' }}>
            <FileText size={24} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.medicineRequests || 0}</h4>
            <p>Medicine Requests</p>
          </div>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <ShoppingCart size={24} />
          </div>
          <div className="dashboard-card-info">
            <h4>{stats?.purchasedMedicines || 0}</h4>
            <p>Purchases / Claims</p>
          </div>
        </div>
      </div>

      <div className="dashboard-columns">
        {/* Left column: Listings lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Donations Table */}
          <div className="card" style={{ padding: '24px 0 0 0', overflow: 'hidden' }}>
            <div style={{ padding: '0 24px 16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>My Donations</h3>
              <Link to="/donate" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }}>+ New Listing</Link>
            </div>
            {myDonations.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', borderTop: '1px solid var(--border)', color: 'var(--text-sub)' }}>
                <p style={{ fontSize: '14px', marginBottom: '12px' }}>You haven't listed any medicines for donation yet.</p>
                <Link to="/donate" className="btn btn-outline" style={{ fontSize: '13px' }}>Donate Now</Link>
              </div>
            ) : (
              <div className="table-container" style={{ border: 'none', borderRadius: 0, margin: 0 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Medicine Name</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Expiry Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myDonations.slice(0, 5).map((med) => (
                      <tr key={med.id}>
                        <td><span style={{ fontWeight: 600 }}>{med.name}</span></td>
                        <td>{med.category}</td>
                        <td>{med.quantity}</td>
                        <td>{med.expiryDate}</td>
                        <td>{getStatusBadge(med.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Requests Table */}
          <div className="card" style={{ padding: '24px 0 0 0', overflow: 'hidden' }}>
            <div style={{ padding: '0 24px 16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>My Requests</h3>
              <Link to="/request" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>+ New Request</Link>
            </div>
            {myRequests.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', borderTop: '1px solid var(--border)', color: 'var(--text-sub)' }}>
                <p style={{ fontSize: '14px', marginBottom: '12px' }}>You haven't created any medicine requests yet.</p>
                <Link to="/request" className="btn btn-outline" style={{ fontSize: '13px' }}>Request Now</Link>
              </div>
            ) : (
              <div className="table-container" style={{ border: 'none', borderRadius: 0, margin: 0 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Requested Name</th>
                      <th>Quantity</th>
                      <th>City</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myRequests.slice(0, 5).map((req) => (
                      <tr key={req.id}>
                        <td><span style={{ fontWeight: 600 }}>{req.name}</span></td>
                        <td>{req.quantity}</td>
                        <td>{req.city}</td>
                        <td>
                          {req.status === 'FULFILLED' ? (
                            <span className="badge badge-approved">Fulfilled</span>
                          ) : (
                            <span className="badge badge-pending">Active</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* Right column: Recent activities logs */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BellRing size={20} style={{ color: 'var(--primary)' }} /> Recent Activity
          </h3>
          {stats?.recentActivity?.length === 0 ? (
            <p style={{ color: 'var(--text-sub)', fontSize: '14px', textAlign: 'center', padding: '24px 0' }}>No recent activity to show.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {stats?.recentActivity?.map((activity, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  fontSize: '13px',
                  borderBottom: index === stats.recentActivity.length - 1 ? 'none' : '1px solid var(--border)',
                  paddingBottom: '12px'
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)', marginTop: '6px', flexShrink: 0 }}></div>
                  <p style={{ color: 'var(--text-sub)', margin: 0 }}>{activity}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
