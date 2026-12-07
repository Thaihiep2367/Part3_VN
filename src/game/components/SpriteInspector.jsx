import React from 'react';
import { COMPASS_CELLS } from '../data/gameData.js';

export default function SpriteInspector({
  gameState,
  onSelectDirection,
  onToggleTurntable,
  onToggleSheathe,
  onTogglePlayRanger
}) {
  const sprites = gameState.spriteDataUrls || {};

  return (
    <aside className="hud-card sprite-inspector">
      <div className="inspector-title">
        <span>🧭 LA BÀN SPRITE 8 HƯỚNG</span>
        <code style={{ color: '#55efc4', fontSize: 10 }}>Model/{gameState.activeDirKey}.png</code>
      </div>

      <div className="compass-wrap">
        {COMPASS_CELLS.map((cell) => {
          if (cell.center) {
            return (
              <button
                key="center"
                type="button"
                className={`dir-cell ${gameState.turntableMode ? 'active' : ''}`}
                onClick={onToggleTurntable}
              >
                <div style={{ fontSize: 18 }}>🔄</div>
                <span>Xoay Mẫu 360°</span>
              </button>
            );
          }
          const isMatch =
            !gameState.controllingRanger &&
            (gameState.activeDirKey === cell.key ||
              (cell.key === 'south' && gameState.activeDirKey === 'south 2'));

          return (
            <button
              key={cell.key}
              type="button"
              className={`dir-cell ${isMatch ? 'active' : ''}`}
              onClick={() => onSelectDirection(cell.key)}
            >
              <img
                src={sprites[cell.key] || `/Model/${encodeURIComponent(cell.key)}.png`}
                alt={cell.key}
              />
              <span>{cell.label}</span>
            </button>
          );
        })}
      </div>

      <div className="extra-models-row">
        <button
          type="button"
          className={`extra-chip ${!gameState.controllingRanger && gameState.activeDirKey === 'south 2' ? 'active' : ''}`}
          onClick={onToggleSheathe}
          title="Phím F: Đổi giữa south.png và south 2.png"
        >
          <img src={sprites['south 2'] || '/Model/south%202.png'} alt="south 2" />
          <div>
            <div style={{ color: '#f1c40f' }}>south 2.png</div>
            <div style={{ fontSize: 9, color: '#94a3b8' }}>[F] Cất/Cầm Đinh Ba</div>
          </div>
        </button>

        <button
          type="button"
          className={`extra-chip ${gameState.controllingRanger ? 'active' : ''}`}
          onClick={onTogglePlayRanger}
          title="Nhập vai Xạ Thủ từ Model/image.png"
        >
          <img src={sprites.image || '/Model/image.png'} alt="Ranger" />
          <div>
            <div style={{ color: '#55efc4' }}>image.png</div>
            <div style={{ fontSize: 9, color: '#94a3b8' }}>Nhập Vai Xạ Thủ</div>
          </div>
        </button>
      </div>
    </aside>
  );
}
