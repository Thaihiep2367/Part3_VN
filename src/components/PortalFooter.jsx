import React from 'react';

export default function PortalFooter({ t, onScrollTop }) {
  return (
    <footer className="portal-footer bg-dark text-white">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">🌾 Word Farm 2.5D — React Game Portal</div>
          <div style={{ fontSize: '0.82rem', marginBottom: '4px' }}>{t.desc}</div>
          <div style={{ fontSize: '0.76rem', color: '#868e96' }}>{t.copyright}</div>
        </div>

        <div className="footer-links">
          <button type="button" onClick={() => onScrollTop('sec-game')}>
            🎮 Game Container
          </button>
          <button type="button" onClick={() => onScrollTop('sec-featured')}>
            🔥 HD-2D Systems
          </button>
          <button type="button" onClick={() => onScrollTop('sec-gallery')}>
            🧭 10 Sprites
          </button>
          <button type="button" onClick={() => onScrollTop('sec-guide')}>
            📖 Guide
          </button>
        </div>
      </div>
    </footer>
  );
}
