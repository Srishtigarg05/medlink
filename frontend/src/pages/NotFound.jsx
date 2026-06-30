import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 24px' }}>
      <div style={{ color: 'var(--primary)', marginBottom: '24px', backgroundColor: 'rgba(37, 99, 235, 0.1)', padding: '24px', borderRadius: '50%' }}>
        <HelpCircle size={64} />
      </div>
      <h2 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '12px' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-sub)', fontSize: '16px', maxWidth: '480px', marginBottom: '32px' }}>
        Oops! The page you are looking for does not exist, has been removed, or the address was typed incorrectly.
      </p>
      <Link to="/" className="btn btn-primary" style={{ padding: '12px 24px' }}>
        <ChevronLeft size={18} /> Back to Homepage
      </Link>
    </div>
  );
};

export default NotFound;
