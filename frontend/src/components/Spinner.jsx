import React from 'react';

const Spinner = ({ size = 'medium', fullPage = false }) => {
  const sizeClass = size === 'large' ? 'spinner-large' : size === 'small' ? 'spinner-small' : '';

  if (fullPage) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(var(--bg-main), 0.7)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}>
        <div className="spinner spinner-large"></div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
      <div className={`spinner ${sizeClass}`}></div>
    </div>
  );
};

export default Spinner;
