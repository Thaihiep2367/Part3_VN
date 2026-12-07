import React from 'react';

export default function ModelGalleryGrid({ t, activeDirKey, onSelectGalleryItem }) {
  return (
    <section id="sec-gallery" className="portal-section" aria-labelledby="gallery-h2">
      <div className="section-title-bar">
        <h2 id="gallery-h2">🧭 {t.heading}</h2>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{t.sub}</span>
      </div>

      <div className="gallery-grid-6">
        {t.items.map((item) => {
          const isSelected = Boolean(item.dirKey && activeDirKey === item.dirKey);
          return (
            <button
              key={item.id}
              type="button"
              className={`gallery-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectGalleryItem(item)}
            >
              <div
                className={`gallery-sprite-stage ${
                  item.cleanBg ? 'white-card-clean' : ''
                }`}
              >
                <span className="gallery-tag">{item.tag}</span>
                {item.img ? (
                  <img src={item.img} alt={item.title} loading="lazy" />
                ) : (
                  <span className="gallery-emoji-avatar" aria-hidden="true">
                    {item.emoji}
                  </span>
                )}
              </div>
              <div className="gallery-card-title">{item.title}</div>
              <span className="gallery-card-file">{item.file}</span>
              <div className="gallery-card-role">{item.role}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
