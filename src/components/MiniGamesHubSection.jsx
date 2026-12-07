import React from 'react';

export default function MiniGamesHubSection({ t, onOpenMiniGame, onEnterBattlefield }) {
  return (
    <section id="sec-minigames" className="container portal-section" aria-labelledby="minigames-h2">
      <div className="section-title-bar">
        <h2 id="minigames-h2">
          <span>🎮 {t.heading}</span>
          <span className="hot-tag">{t.badge}</span>
        </h2>
        <button
          type="button"
          className="v15-showcase-link"
          onClick={onEnterBattlefield}
        >
          ⚔️ {t.openV15Link}
        </button>
      </div>

      <p className="minigames-sub">{t.sub}</p>

      <div className="minigames-grid-3">
        {t.items.map((game) => (
          <article key={game.key} className="minigame-portal-card">
            <div className="minigame-card-top" style={{ background: game.gradient }}>
              <span className="minigame-reward-pill">{game.reward}</span>
              <span className="minigame-card-icon" aria-hidden="true">
                {game.icon}
              </span>
              <span className="minigame-mode-tag">{game.tag}</span>
            </div>

            <div className="minigame-card-body">
              <h3>{game.title}</h3>
              <p>{game.desc}</p>
              <button
                type="button"
                className="minigame-play-btn"
                onClick={() => onOpenMiniGame(game.key)}
              >
                ▶ {game.cta}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
