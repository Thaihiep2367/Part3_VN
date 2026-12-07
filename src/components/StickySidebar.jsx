import React, { useState } from 'react';

export default function StickySidebar({ t, onDispatchAction }) {
  const [activeCardId, setActiveCardId] = useState('tp-farm');

  const handleCardClick = (item) => {
    setActiveCardId(item.id);
    onDispatchAction(item.action, item.payload);
  };

  return (
    <div className="right-sidebar">
      <div className="sidebar-heading">
        <h2>⚡ {t.title}</h2>
      </div>
      <p className="sidebar-sub">{t.subtitle}</p>

      <div className="game-list">
        {t.items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`game-item ${activeCardId === item.id ? 'active' : ''}`}
            onClick={() => handleCardClick(item)}
          >
            <div className="game-item-thumb" style={{ background: item.gradient }}>
              <span className="game-item-badge">{item.badge}</span>
              {item.sprite ? (
                <img src={item.sprite} alt={item.title} loading="lazy" />
              ) : (
                <span aria-hidden="true">{item.emoji}</span>
              )}
            </div>
            <div className="game-item-body">
              <div className="game-item-title">{item.title}</div>
              <div className="game-item-desc">{item.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
