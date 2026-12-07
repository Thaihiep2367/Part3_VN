import React from 'react';

export default function FeaturedSystemsGrid({ t, onDispatchAction }) {
  return (
    <section id="sec-featured" className="container portal-section" aria-labelledby="featured-h2">
      <div className="section-title-bar">
        <h2 id="featured-h2">
          <span>🔥 {t.heading}</span>
          <span className="hot-tag">{t.hotLabel}</span>
        </h2>
      </div>

      <div className="featured-grid-4">
        {t.cards.map((card) => (
          <article key={card.id} className="featured-card">
            <div className="featured-banner" style={{ background: card.bg }}>
              <span className="hot-tag">{card.tag}</span>
              <span className="featured-icon" aria-hidden="true">
                {card.icon}
              </span>
            </div>
            <div className="featured-body">
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
              <button
                type="button"
                className="featured-action-btn"
                onClick={() => onDispatchAction(card.action, card.payload, true)}
              >
                ▶ {card.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
