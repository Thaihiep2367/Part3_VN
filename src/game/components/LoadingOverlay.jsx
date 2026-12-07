import React from 'react';

export default function LoadingOverlay({ visible, message }) {
  return (
    <div className={`wf25d-loading-screen ${visible ? '' : 'hidden'}`}>
      <div style={{ fontSize: 48 }}>🌾</div>
      <h2 style={{ margin: 0, color: '#f1c40f', letterSpacing: 1 }}>WORD FARM 2.5D WORLD</h2>
      <div style={{ fontSize: 13, color: '#cbd5e1', textAlign: 'center', maxWidth: 420 }}>
        {message || 'Đang nạp bộ 10 Sprite từ /Model/, dựng đảo 3D & 6 Mini-Games...'}
      </div>
    </div>
  );
}
