import React from 'react';
import { ENCHANTMENT_DEFS, FARM_BUFF_RECIPES } from '../data/gameData.js';

export default function TopHud({
  gameState,
  onOpenMiniGame,
  onOpenEnchant,
  onOpenMarketKitchen,
  onSetCameraPreset,
  onRotateCam,
  onSetLighting,
  onToggleSound
}) {
  const avatarKey = gameState.controllingRanger
    ? 'image'
    : gameState.sheathedTool
      ? 'south 2'
      : 'south';
  const avatarSrc = gameState.spriteDataUrls?.[avatarKey] || '/Model/south.png';
  const inBattle = gameState.sceneMode === 'battlefield';
  const enchantCount = Object.values(gameState.enchantments || {}).reduce((acc, lv) => acc + (lv || 0), 0);
  const tomes = gameState.enchantTomes || 0;
  const activeBuffs = FARM_BUFF_RECIPES.filter((r) => Boolean(gameState.farmBuffs?.[r.buffKey]));
  const enchantSummary = Object.entries(gameState.enchantments || {})
    .filter(([, lv]) => lv > 0)
    .map(([id, lv]) => `${ENCHANTMENT_DEFS[id]?.icon || ''} ${ENCHANTMENT_DEFS[id]?.name || id} Lv.${lv}`)
    .join(' • ');

  return (
    <header className="hud-top">
      <div className="hud-card hero-badge">
        <div className="hero-avatar-box">
          <img src={avatarSrc} alt="Hero Avatar" />
        </div>
        <div className="hero-stats">
          <h1>
            <span>Word Farm 2.5D</span>
            <span className="badge-pill">Lv.{gameState.level}</span>
            <span className="badge-pill" style={{ background: '#8e44ad' }}>
              {gameState.controllingRanger ? 'Xạ Thủ (image.png)' : 'Nông Dân (8 Hướng)'}
            </span>
            <span
              className="badge-pill"
              style={{ background: inBattle ? '#c0392b' : '#2980b9' }}
            >
              {inBattle ? '⚔️ Chiến Trường Hang Động' : '🏝️ Đảo Nông Trại'}
            </span>
            <span
              className="badge-pill battle-only"
              style={{ background: gameState.battleCleared ? '#27ae60' : '#8e44ad' }}
            >
              {gameState.waveText}
            </span>
            {gameState.isPoisoned && (
              <span className="badge-pill battle-only" style={{ background: '#27ae60' }}>
                ☠️ TRÚNG ĐỘC
              </span>
            )}
            {gameState.battleCombat?.hasteTimer > 0 && (
              <span className="badge-pill battle-only" style={{ background: '#6c5ce7' }}>
                🍄 TĂNG TỐC {gameState.battleCombat.hasteTimer.toFixed(1)}s
              </span>
            )}
            {gameState.battleCombat?.shieldHp > 0 && (
              <span className="badge-pill battle-only" style={{ background: '#d4ac0d', color: '#1e1208' }}>
                🛡️ KHIÊN ({gameState.battleCombat.shieldHp})
              </span>
            )}
          </h1>
          <div className="stat-pills">
            <span className="stat-pill">
              ❤️ <b style={{ color: '#ff6b81' }}>{gameState.hp}/{gameState.maxHp}</b> HP
            </span>
            <span className="stat-pill">
              ✨ <b style={{ color: '#74b9ff' }}>{gameState.souls ?? 0}/{gameState.maxSouls ?? 100}</b> Linh Hồn
            </span>
            <span className="stat-pill">
              🪙 <b style={{ color: '#f1c40f' }}>{gameState.gold}</b> Vàng
            </span>
            <span className="stat-pill">
              ⭐ {gameState.exp}/{gameState.expMax} EXP
            </span>
            <span className="stat-pill">
              📖 Từ đã chém: <b style={{ color: '#55efc4' }}>{gameState.wordsLearned}</b>
            </span>
              <button
              type="button"
              className="hud-btn accent"
              onClick={() => onOpenMiniGame('wordle')}
              style={{ padding: '2px 9px', fontSize: 11 }}
            >
              🎮 6 Game Chính [G]
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={() => onOpenMiniGame('boss-search')}
              style={{ padding: '2px 9px', fontSize: 11, background: '#b95008', borderColor: '#f39c12' }}
            >
              👑 Boss Bí Ngô 10s
            </button>
            <button
              type="button"
              className={`hud-btn ${tomes > 0 ? 'accent' : ''}`}
              onClick={() => onOpenEnchant?.()}
              title={enchantSummary || 'Phù Phép hiện có (Phím B để dùng Sách Phù Phép)'}
              style={{
                padding: '2px 9px',
                fontSize: 11,
                background: tomes > 0 ? '#6c5ce7' : '#2d2342',
                borderColor: tomes > 0 ? '#ffeaa7' : '#7b5ea7'
              }}
            >
              🔮 Phù Phép ({enchantCount}){tomes > 0 ? ` • +${tomes}📖` : ''}
            </button>
            {!inBattle && (
              <button
                type="button"
                className="hud-btn"
                onClick={() => onOpenMarketKitchen?.()}
                style={{ padding: '2px 9px', fontSize: 11, background: '#2d5a27', borderColor: '#55efc4' }}
              >
                🍲 Bếp Buff ({activeBuffs.length}/4)
              </button>
            )}
            {activeBuffs.map((bf) => (
              <span key={bf.id} className="buff-active-chip" title={`${bf.name}: ${bf.desc}`}>
                {bf.icon}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="hud-card world-toolbar">
        <button
          type="button"
          className={`hud-btn ${gameState.cameraPreset === 'hd2d' ? 'active' : ''}`}
          onClick={() => onSetCameraPreset('hd2d')}
        >
          🎬 HD-2D
        </button>
        <button
          type="button"
          className={`hud-btn ${gameState.cameraPreset === 'iso' ? 'active' : ''}`}
          onClick={() => onSetCameraPreset('iso')}
        >
          📐 Isometric
        </button>
        <button
          type="button"
          className={`hud-btn ${gameState.cameraPreset === 'close' ? 'active' : ''}`}
          onClick={() => onSetCameraPreset('close')}
        >
          🔍 Cận Cảnh
        </button>
        <button type="button" className="hud-btn" onClick={() => onRotateCam(0.55)} title="Phím Q">
          ⟲ Xoay [Q]
        </button>
        <button type="button" className="hud-btn" onClick={() => onRotateCam(-0.55)} title="Phím R">
          ⟳ Xoay [R]
        </button>
        <button
          type="button"
          className={`hud-btn ${gameState.lightingMode === 'day' ? 'active' : ''}`}
          onClick={() => onSetLighting('day')}
        >
          ☀️ Ngày
        </button>
        <button
          type="button"
          className={`hud-btn ${gameState.lightingMode === 'sunset' ? 'active' : ''}`}
          onClick={() => onSetLighting('sunset')}
        >
          🌅 Hoàng Hôn
        </button>
        <button
          type="button"
          className={`hud-btn ${gameState.lightingMode === 'night' ? 'active' : ''}`}
          onClick={() => onSetLighting('night')}
        >
          🌙 Đêm
        </button>
        <button type="button" className="hud-btn" onClick={onToggleSound}>
          {gameState.soundEnabled ? '🔊 Âm Thanh' : '🔇 Tắt Tiếng'}
        </button>
      </div>
    </header>
  );
}
