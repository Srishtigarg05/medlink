import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, FileSearch, Sparkles, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { medicineAPI, ocrAPI } from '../services/api';
import Spinner from '../components/Spinner';

const DonateMedicine = ({ showToast }) => {
  const [formData, setFormData] = useState({
    name: '',
    manufacturer: '',
    category: 'Tablets',
    quantity: '',
    expiryDate: '',
    description: '',
    location: '',
    price: '0.00',
    batchNumber: '',
    manufacturingDate: ''
  });
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrLog, setOcrLog] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const categories = ['Tablets', 'Capsules', 'Syrups', 'Injections', 'Creams/Ointments', 'Drops', 'Inhalers', 'Others'];

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setError('');

    // Generate preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Call Tesseract OCR on backend
    setOcrLoading(true);
    setOcrLog('Uploading image to Tesseract OCR engine...');
    
    const ocrFormData = new FormData();
    ocrFormData.append('image', file);

    try {
      const response = await ocrAPI.uploadAndExtract(ocrFormData);
      const data = response.data;
      
      setFormData(prev => ({
        ...prev,
        name: data.medicineName || prev.name,
        manufacturer: data.manufacturer || prev.manufacturer,
        batchNumber: data.batchNumber || prev.batchNumber,
        manufacturingDate: data.manufacturingDate || prev.manufacturingDate,
        expiryDate: data.expiryDate || prev.expiryDate
      }));

      setOcrLog('Label extraction complete!');
      showToast('OCR extracted: ' + (data.medicineName || 'medicine details') + ' auto-filled!', 'success');
    } catch (err) {
      console.error('OCR processing failed:', err);
      setOcrLog('OCR scanning failed or timed out. Feel free to fill details manually.');
      showToast('Backend OCR failed. Please fill form manually.', 'warning');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (new Date(formData.expiryDate) <= new Date()) {
      setError('The medicine is already expired. We only accept unexpired medicines.');
      return;
    }

    setSubmitting(true);
    
    const uploadData = new FormData();
    uploadData.append('name', formData.name);
    uploadData.append('manufacturer', formData.manufacturer);
    uploadData.append('category', formData.category);
    uploadData.append('quantity', parseInt(formData.quantity));
    uploadData.append('expiryDate', formData.expiryDate);
    uploadData.append('description', formData.description);
    uploadData.append('location', formData.location);
    uploadData.append('price', parseFloat(formData.price || 0));
    uploadData.append('batchNumber', formData.batchNumber);
    uploadData.append('manufacturingDate', formData.manufacturingDate);
    
    if (imageFile) {
      uploadData.append('image', imageFile);
    }

    try {
      await medicineAPI.create(uploadData);
      showToast('Medicine listed successfully. Awaiting administrator verification.', 'success');
      navigate('/dashboard');
    } catch (err) {
      console.error('Submit listing error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to submit listing. Check fields and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: '800px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800 }}>Donate Medicine</h2>
        <p style={{ color: 'var(--text-sub)' }}>
          Create a new listing. Upload a clear picture of the medicine cover containing name, manufacturer, and dates to trigger OCR extraction.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: '24px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Upload Block */}
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>1. Upload Cover Image</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: imagePreview ? '1.5fr 1fr' : '1fr', gap: '20px' }}>
            <div 
              className="image-upload-wrapper"
              onClick={() => document.getElementById('med-image').click()}
            >
              <input 
                type="file" 
                id="med-image" 
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <Upload size={32} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
              <p style={{ fontWeight: 600, fontSize: '14px' }}>Select Medicine Image</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Supports JPG, PNG, WebP up to 10MB</p>
            </div>

            {imagePreview && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <img src={imagePreview} alt="Preview" className="image-preview" style={{ height: '140px' }} />
              </div>
            )}
          </div>

          {/* OCR loader status */}
          {(ocrLoading || ocrLog) && (
            <div className="ocr-status-panel">
              {ocrLoading ? <Spinner size="small" /> : <Sparkles size={18} style={{ color: 'var(--secondary)' }} />}
              <div>
                <p style={{ fontWeight: 600, margin: 0 }}>Tesseract OCR Status</p>
                <p style={{ color: 'var(--text-sub)', fontSize: '12px', margin: 0 }}>{ocrLog}</p>
              </div>
            </div>
          )}
        </div>

        {/* Details Form Block */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700 }}>2. Medicine Specifications</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-name">Medicine Name</label>
              <input
                type="text"
                id="med-name"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Paracetamol 500mg, Dolo, etc."
                required
              />
            </div>
            
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-category">Category</label>
              <select
                id="med-category"
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleInputChange}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-mfg">Manufacturer</label>
              <input
                type="text"
                id="med-mfg"
                name="manufacturer"
                className="form-input"
                value={formData.manufacturer}
                onChange={handleInputChange}
                placeholder="GSK, Pfizer, Abbott, etc."
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-batch">Batch Number</label>
              <input
                type="text"
                id="med-batch"
                name="batchNumber"
                className="form-input"
                value={formData.batchNumber}
                onChange={handleInputChange}
                placeholder="BATCH-1294"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-qty">Quantity</label>
              <input
                type="number"
                id="med-qty"
                name="quantity"
                min="1"
                className="form-input"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="10"
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-mfgdate">Mfg Date</label>
              <input
                type="date"
                id="med-mfgdate"
                name="manufacturingDate"
                className="form-input"
                value={formData.manufacturingDate}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-exp">Expiry Date</label>
              <input
                type="date"
                id="med-exp"
                name="expiryDate"
                className="form-input"
                value={formData.expiryDate}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-loc">Seller Location (City/State)</label>
              <input
                type="text"
                id="med-loc"
                name="location"
                className="form-input"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Boston, MA"
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="med-price">Price ($) <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>(0.00 for free donation)</span></label>
              <input
                type="number"
                id="med-price"
                name="price"
                step="0.01"
                min="0"
                className="form-input"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" htmlFor="med-desc">Description & Usage Guidelines</label>
            <textarea
              id="med-desc"
              name="description"
              className="form-input form-textarea"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Provide dosage details, storage specifications, and any relevant instructions."
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={submitting}>
            {submitting ? 'Submitting Donation listing...' : 'List Medicine for Donation'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DonateMedicine;
