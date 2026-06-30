import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Tag, ShieldCheck, ShoppingBag, Eye, X } from 'lucide-react';
import { medicineAPI, transactionAPI } from '../services/api';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';

const BuyMedicine = ({ user, showToast }) => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    name: '',
    category: '',
    city: '',
    maxPrice: '',
    expiryDate: ''
  });
  
  // Modal states
  const [selectedMed, setSelectedMed] = useState(null);
  const [claimQty, setClaimQty] = useState(1);
  const [claiming, setClaiming] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const navigate = useNavigate();

  const categories = ['All', 'Tablets', 'Capsules', 'Syrups', 'Injections', 'Creams/Ointments', 'Drops', 'Inhalers', 'Others'];

  useEffect(() => {
    fetchActiveListings();
  }, []);

  const fetchActiveListings = async (filters = searchParams) => {
    setLoading(true);
    try {
      const response = await medicineAPI.search({
        name: filters.name || undefined,
        category: filters.category === 'All' ? undefined : filters.category || undefined,
        city: filters.city || undefined,
        maxPrice: filters.maxPrice || undefined,
        expiryDate: filters.expiryDate || undefined
      });
      setMedicines(response.data);
      setCurrentPage(1); // Reset page on filter
    } catch (error) {
      console.error('Error searching listings:', error);
      showToast('Failed to load listings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const updated = { ...searchParams, [e.target.name]: e.target.value };
    setSearchParams(updated);
    fetchActiveListings(updated);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchActiveListings();
  };

  const handleResetFilters = () => {
    const reset = { name: '', category: '', city: '', maxPrice: '', expiryDate: '' };
    setSearchParams(reset);
    fetchActiveListings(reset);
  };

  const handleViewDetails = (med) => {
    setSelectedMed(med);
    setClaimQty(1);
  };

  const handleCheckoutClaim = async () => {
    if (!user) {
      showToast('Please log in to purchase or claim medicines.', 'warning');
      navigate('/login');
      return;
    }

    if (claimQty < 1 || claimQty > selectedMed.quantity) {
      showToast('Please enter a valid quantity.', 'error');
      return;
    }

    setClaiming(true);
    try {
      await transactionAPI.create(selectedMed.id, claimQty);
      showToast(`Successfully claimed ${claimQty} units of ${selectedMed.name}! Check your dashboard.`, 'success');
      setSelectedMed(null);
      fetchActiveListings(); // Reload list
    } catch (err) {
      console.error('Claim error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        showToast(err.response.data.message, 'error');
      } else {
        showToast('Claim failed. Please try again.', 'error');
      }
    } finally {
      setClaiming(false);
    }
  };

  // Pagination Slice
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = medicines.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(medicines.length / itemsPerPage);

  const getImageUrl = (imagePath) => {
    if (imagePath) {
      return `http://localhost:8080/${imagePath}`;
    }
    // Fallback svg or mock image
    return 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" style="background:%23e2e8f0;"><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="28" fill="%2394a3b8">⚕️</text></svg>';
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800 }}>Buy & Claim Medicines</h2>
        <p style={{ color: 'var(--text-sub)' }}>
          Browse available unexpired medicines listed by other users. Filter by category, location, price, or expiry date.
        </p>
      </div>

      {/* Filter layout bar */}
      <form onSubmit={handleSearchSubmit} className="filter-bar">
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            name="name"
            placeholder="Search by name..."
            className="form-input"
            value={searchParams.name}
            onChange={(e) => setSearchParams({ ...searchParams, name: e.target.value })}
          />
          <button type="submit" style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <Search size={18} />
          </button>
        </div>

        <select
          name="category"
          className="form-select"
          value={searchParams.category}
          onChange={handleFilterChange}
        >
          <option value="" disabled>Select Category</option>
          {categories.map(c => (
            <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
          ))}
        </select>

        <input
          type="text"
          name="city"
          placeholder="City/Location"
          className="form-input"
          value={searchParams.city}
          onChange={handleFilterChange}
        />

        <input
          type="number"
          name="maxPrice"
          placeholder="Max Price ($)"
          className="form-input"
          value={searchParams.maxPrice}
          onChange={handleFilterChange}
        />

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="date"
            name="expiryDate"
            className="form-input"
            value={searchParams.expiryDate}
            onChange={handleFilterChange}
            title="Exclude expired products"
          />
          <button type="button" onClick={handleResetFilters} className="btn btn-outline" style={{ padding: '8px 12px' }} title="Reset Filters">
            Reset
          </button>
        </div>
      </form>

      {/* Listing Grid */}
      {loading ? (
        <Spinner size="large" />
      ) : medicines.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag className="empty-state-icon" />
          <h3 style={{ fontWeight: 700, marginBottom: '8px' }}>No Medicines Available</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '14px', maxWidth: '400px', margin: '0 auto 16px auto' }}>
            There are currently no active listings matching your filters. Try search keywords or adjust the filters.
          </p>
          <button onClick={handleResetFilters} className="btn btn-primary">Clear Filters</button>
        </div>
      ) : (
        <>
          <div className="medicine-grid">
            {currentItems.map((med) => (
              <div key={med.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <img 
                  src={getImageUrl(med.imagePath)} 
                  alt={med.name} 
                  className="medicine-card-img" 
                />
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '18px', marginBottom: '4px' }}>{med.name}</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-sub)' }}>By: {med.manufacturer}</p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '12px', color: 'var(--text-sub)', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} /> {med.location}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> Exp: {med.expiryDate}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
                  <div>
                    <span style={{ fontSize: '20px', fontWeight: 800, color: med.price > 0 ? 'var(--primary)' : 'var(--secondary)' }}>
                      {med.price > 0 ? `$${med.price.toFixed(2)}` : 'FREE'}
                    </span>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Qty available: {med.quantity}</p>
                  </div>
                  
                  <button onClick={() => handleViewDetails(med)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '13px' }}>
                    <Eye size={14} /> View Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {/* Details & Purchase Modal */}
      {selectedMed && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedMed(null)}
          title="Medicine Details"
          footerButtons={
            <>
              <button onClick={() => setSelectedMed(null)} className="btn btn-outline">Close</button>
              {user?.id === selectedMed.donor.id ? (
                <button className="btn" disabled style={{ backgroundColor: 'var(--border)', cursor: 'not-allowed', color: 'var(--text-muted)' }}>Your Donation</button>
              ) : (
                <button onClick={handleCheckoutClaim} className="btn btn-primary" disabled={claiming}>
                  {claiming ? 'Processing...' : selectedMed.price > 0 ? 'Purchase Now' : 'Claim Now'}
                </button>
              )}
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '20px' }}>
              <img 
                src={getImageUrl(selectedMed.imagePath)} 
                alt={selectedMed.name} 
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} 
              />
              <div>
                <h3 style={{ fontWeight: 800, fontSize: '22px' }}>{selectedMed.name}</h3>
                <p style={{ color: 'var(--text-sub)', fontSize: '14px', marginBottom: '8px' }}>Mfr: {selectedMed.manufacturer}</p>
                <span className="badge badge-approved" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={12} /> Verified Listing
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px', backgroundColor: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-sub)' }}>Category</p>
                <p>{selectedMed.category}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-sub)' }}>Batch Number</p>
                <p>{selectedMed.batchNumber || 'N/A'}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-sub)' }}>Manufacturing Date</p>
                <p>{selectedMed.manufacturingDate || 'N/A'}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-sub)' }}>Expiry Date</p>
                <p style={{ color: 'var(--danger)', fontWeight: 600 }}>{selectedMed.expiryDate}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-sub)' }}>Donor Location</p>
                <p>{selectedMed.location}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-sub)' }}>Donor Contact</p>
                <p>{selectedMed.donor.name} ({selectedMed.donor.phone || selectedMed.donor.email})</p>
              </div>
            </div>

            <div>
              <h4 style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px' }}>Description</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-sub)', lineHeight: '1.6' }}>
                {selectedMed.description || 'No additional instructions provided.'}
              </p>
            </div>

            {user?.id !== selectedMed.donor.id && (
              <div style={{ display: 'flex', justifySelf: 'flex-start', alignItems: 'center', gap: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="claim-qty" style={{ marginBottom: '4px' }}>Claim Quantity</label>
                  <input
                    type="number"
                    id="claim-qty"
                    min="1"
                    max={selectedMed.quantity}
                    className="form-input"
                    style={{ width: '80px', padding: '8px' }}
                    value={claimQty}
                    onChange={(e) => setClaimQty(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div style={{ marginTop: '22px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Max quantity available: {selectedMed.quantity}</span>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default BuyMedicine;
