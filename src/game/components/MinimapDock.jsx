import React from 'react';

export default function MinimapDock({ minimapCanvasRef, onTeleport }) {
  return (
    <aside className="hud-card minimap-dock">
      <div
        style={{
          fontSize: 11,
          fontWeight: 800,
          color: '#f1c40f',
          marginBottom: 5,
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        <span>🗺️ BẢN ĐỒ ĐẢO 2.5D</span>
        <span style={{ color: '#82e0aa' }}>Dịch Chuyển</span>
      </div>
      <canvas ref={minimapCanvasRef} className="minimap-canvas" width={200} height={140} />
      <div className="teleport-row">
        <button type="button" className="tp-btn" onClick={() => onTeleport('farm')}>
          🌾 Ruộng 12 Ô
        </button>
        <button type="button" className="tp-btn" onClick={() => onTeleport('market')}>
          🏪 Chợ Quê
        </button>
        <button type="button" className="tp-btn" onClick={() => onTeleport('gamelab')}>
          🎮 Game Lab
        </button>
        <button type="button" className="tp-btn" onClick={() => onTeleport('cave')}>
          👑 Hang Động
        </button>
      </div>
    </aside>
  );
}
