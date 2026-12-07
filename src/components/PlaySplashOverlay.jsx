import React, { useState } from 'react';

const PREVIEW_SPRITES = [
  { key: 'south', label: 'S', src: '/Model/south.png', file: 'Model/south.png' },
  { key: 'south-east', label: 'SE', src: '/Model/south-east.png', file: 'Model/south-east.png' },
  { key: 'east', label: 'E', src: '/Model/east.png', file: 'Model/east.png' },
  { key: 'north', label: 'N', src: '/Model/north.png', file: 'Model/north.png' },
  { key: 'west', label: 'W', src: '/Model/west.png', file: 'Model/west.png' },
  { key: 'south 2', label: 'F', src: '/Model/south%202.png', file: 'Model/south 2.png' }
];

export default function PlaySplashOverlay({ t, onPlay }) {
  const [previewIdx, setPreviewIdx] = useState(0);
  const current = PREVIEW_SPRITES[previewIdx];

  const cycleSprite = () => {
    setPreviewIdx((prev) => (prev + 1) % PREVIEW_SPRITES.length);
  };

  return (
    <div id="playButton" className="play-button-container">
      <div className="splash-content">
        <span className="splash-eyebrow">⚡ {t.eyebrow}</span>
        <h2 className="splash-title">{t.title}</h2>
        <p className="splash-desc">{t.desc}</p>

        <div className="splash-tags">
          {t.tags.map((tag) => (
            <span key={tag} className="splash-tag">
              {tag}
            </span>
          ))}
        </div>

        <button type="button" className="play-btn" onClick={onPlay}>
          <span aria-hidden="true">▶</span>
          <span>{t.playBtn}</span>
        </button>
      </div>

      <div className="splash-hero-showcase">
        <div
          className="splash-avatar-ring"
          onClick={cycleSprite}
          title="Click để xem các hướng Sprite trong ./Model/"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              cycleSprite();
            }
          }}
        >
          <img src={current.src} alt={`Hero Sprite ${current.file}`} />
        </div>

        <span className="splash-sprite-pill">🧭 {current.file}</span>

        <div className="splash-dir-dots" aria-label={t.previewHint}>
          {PREVIEW_SPRITES.map((sp, idx) => (
            <button
              key={sp.key}
              type="button"
              className={`splash-dir-btn ${idx === previewIdx ? 'active' : ''}`}
              onClick={() => setPreviewIdx(idx)}
            >
              {sp.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
