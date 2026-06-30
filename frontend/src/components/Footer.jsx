import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)', display: 'block', marginBottom: '16px' }}>⚕️ MedLink</span>
            <p style={{ maxWidth: '300px' }}>
              Reducing medicine wastage, supporting sustainability, and helping communities find affordable, unused medicines before they expire.
            </p>
          </div>
          <div className="footer-col">
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/buy">Buy Medicines</Link></li>
              <li><Link to="/request">Request Medicine</Link></li>
              <li><Link to="/donate">Donate Medicine</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <ul className="footer-links">
              <li><Link to="/#faq">FAQs</Link></li>
              <li><Link to="/#contact">Contact</Link></li>
              <li><a href="/swagger-ui.html" target="_blank" rel="noreferrer">API Documentation</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Legal</h4>
            <p style={{ fontSize: '13px', lineHeight: '1.6' }}>
              Medicines listed on MedLink are subject to review. Donors warrant that medications are unexpired, sealed, and stored in accordance with manufacturer specifications.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} MedLink. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
            <span style={{ cursor: 'pointer' }}>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
