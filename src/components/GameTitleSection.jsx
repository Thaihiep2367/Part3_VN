import React from 'react';

export default function GameTitleSection({ t, isPlaying, worldState }) {
  return (
    <section className="game-title-section" aria-labelledby="portal-game-h1">
      <div className="game-title-header">
        <h1 id="portal-game-h1" className="display-4">
          {t.heading}
        </h1>
      </div>

      <p className="lead">{t.lead}</p>

      {/* Live Telemetry synced from world25d container */}
      <div className="live-telemetry-bar" role="status" aria-live="polite">
        <span className={`telemetry-dot ${isPlaying ? 'online' : ''}`} />
        {!isPlaying ? (
          <span style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>{t.statusIdle}</span>
        ) : (
          <>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6ee7b7' }}>
              {t.statusRunning}:
            </span>
            <span className="telemetry-pill">
              🪙 <strong style={{ color: '#f1c40f' }}>{worldState.gold}</strong> {t.goldLabel}
            </span>
            <span className="telemetry-pill">⭐ Lv.{worldState.level}</span>
            <span className="telemetry-pill">
              📖 {t.wordsLabel}: <strong style={{ color: '#55efc4' }}>{worldState.wordsLearned}</strong>
            </span>
            <span className="telemetry-pill">
              🧭 <code>Model/{worldState.activeDirKey}.png</code>
            </span>
          </>
        )}
      </div>

      {/* Keyboard Shortcuts Bar */}
      <div className="shortcuts-strip">
        {t.shortcuts.map((sc) => (
          <span key={sc.keys} className="shortcut-chip">
            <kbd>{sc.keys}</kbd>
            <span>{sc.text}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
