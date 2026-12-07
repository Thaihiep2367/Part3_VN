import React, { useMemo } from 'react';
import { FARM_BUFF_RECIPES } from '../data/gameData.js';
import WordleFarmGame from './modals/minigames/WordleFarmGame.jsx';
import SentenceClozeGame from './modals/minigames/SentenceClozeGame.jsx';
import SpeedScrambleGame from './modals/minigames/SpeedScrambleGame.jsx';
import MemoryFlipGame from './modals/minigames/MemoryFlipGame.jsx';
import MiniWordSearchGame from './modals/minigames/MiniWordSearchGame.jsx';
import BossWordSearchGame from './modals/minigames/BossWordSearchGame.jsx';

const ARCADE_MODES = [
  {
    key: 'wordle',
    icon: '🍏',
    title: '1. Wordle Farm (5 Chữ)',
    reward: '+45🪙 • +25✨ • +1 🫐 Hạt Băng'
  },
  {
    key: 'cloze',
    icon: '🥕',
    title: '2. Điền Khuyết Ngữ Cảnh',
    reward: '+30🪙 • +1 ✨ Phân Bón / Diệt Sâu'
  },
  {
    key: 'speed',
    icon: '⚡',
    title: '3. Speed Scramble (30s)',
    reward: '+Vàng • +35✨ Linh Hồn Hang'
  },
  {
    key: 'memory',
    icon: '🎴',
    title: '4. Lật Thẻ Ghép Cặp',
    reward: '+60🪙 • +1 🧪 Trừ Sâu • +1 🥕'
  },
  {
    key: 'search',
    icon: '🔍',
    title: '5. Săn Chữ Ma Trận (6×6)',
    reward: '+50🪙 • +20✨ • Đánh Quái Đảo'
  },
  {
    key: 'boss-search',
    icon: '👑',
    title: '6. Boss Bí Ngô (10s)',
    reward: '+120🪙 • +1 📖 Sách • +1 🐉 Hạt Rồng',
    boss: true
  }
];

export default function WordArcadeStage({
  gameState,
  engineRef,
  onSwitchScene,
  onSelectTab,
  onOpenMarket,
  onOpenEnchant,
  onReturnFromMission,
  onUsePesticideMission
}) {
  const activeTab = gameState.arcadeTab || 'wordle';
  const ctx = gameState.arcadeContext;
  const enchantCount = Object.values(gameState.enchantments || {}).reduce((a, lv) => a + (lv || 0), 0);
  const tomes = gameState.enchantTomes || 0;
  const activeBuffCount = FARM_BUFF_RECIPES.filter((r) => Boolean(gameState.farmBuffs?.[r.buffKey])).length;

  const avatarKey = gameState.controllingRanger
    ? 'image'
    : gameState.sheathedTool
      ? 'south 2'
      : 'south';
  const avatarSrc = gameState.spriteDataUrls?.[avatarKey] || '/Model/south.png';

  const host = useMemo(
    () => ({
      playSound: (fnName) => engineRef.current?.playSound(fnName),
      speakWord: (w) => engineRef.current?.speakWord(w),
      recordMistake: (w, m) => engineRef.current?.recordMissedWord(w, m),
      grantReward: (payload) => engineRef.current?.grantMiniGameReward(payload),
      damageMonsterFromMiniGame: (monId, word) =>
        engineRef.current?.damageMonsterFromMiniGame(monId, word),
      onBossSearchVictory: () => engineRef.current?.onBossSearchVictory()
    }),
    [engineRef]
  );

  const combatMonsterId = ctx?.kind === 'overworld-monster' ? ctx.monsterId : null;

  return (
    <div className="wf25d-arcade-stage">
      <header className="arcade-topbar">
        <div className="arcade-brand-row">
          <div className="hero-avatar-box" style={{ width: 42, height: 42 }}>
            <img src={avatarSrc} alt="Hero Avatar" style={{ width: 36, height: 36 }} />
          </div>
          <div>
            <div className="arcade-title-line">
              <b>Word Farm RPG</b>
              <span className="badge-pill">Lv.{gameState.level}</span>
              <span className="badge-pill" style={{ background: '#2980b9' }}>
                🎮 6 Game Chính
              </span>
            </div>
            <div className="arcade-stat-pills">
              <span>❤️ {gameState.hp}/{gameState.maxHp}</span>
              <span>🪙 {gameState.gold}</span>
              <span>✨ {gameState.souls ?? 0}/{gameState.maxSouls ?? 100}</span>
              <span>⭐ {gameState.exp}/{gameState.expMax} EXP</span>
              <span>📖 {gameState.wordsLearned} từ</span>
            </div>
          </div>
        </div>

        <div className="arcade-nav-actions">
          <button
            type="button"
            className="hud-btn"
            style={{
              background: tomes > 0 ? '#6c5ce7' : '#2d2342',
              borderColor: tomes > 0 ? '#ffeaa7' : '#7b5ea7'
            }}
            onClick={onOpenEnchant}
          >
            🔮 Phù Phép ({enchantCount}){tomes > 0 ? ` • +${tomes}📖` : ''}
          </button>
          <button
            type="button"
            className="hud-btn"
            style={{ background: '#2d5a27', borderColor: '#55efc4' }}
            onClick={() => onOpenMarket?.('kitchen')}
          >
            🏪 Chợ &amp; Bếp Buff ({activeBuffCount}/4)
          </button>
          <button
            type="button"
            className="hud-btn active"
            onClick={() => onSwitchScene?.('overworld')}
          >
            🏝️ Đảo Nông Trại 2.5D
          </button>
          <button
            type="button"
            className="hud-btn"
            style={{ background: '#922b21', borderColor: '#ff7675' }}
            onClick={() => onSwitchScene?.('battlefield')}
          >
            ⚔️ Hang Động 2D
          </button>
        </div>
      </header>

      <div className="arcade-body">
        <aside className="arcade-sidebar">
          <div className="arcade-sidebar-head">🎯 Chọn Chế Độ Chơi</div>
          <div className="arcade-mode-list">
            {ARCADE_MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                className={`arcade-game-card ${m.boss ? 'boss' : ''} ${activeTab === m.key ? 'active' : ''}`}
                onClick={() => onSelectTab?.(m.key)}
              >
                <span className="agc-icon">{m.icon}</span>
                <div className="agc-info">
                  <b>{m.title}</b>
                  <small>{m.reward}</small>
                </div>
              </button>
            ))}
          </div>

          <div className="arcade-sync-box">
            <div className="asb-title">🌾 Liên Kết Đảo &amp; Hang Động</div>
            <div className="asb-grid">
              <span>✨ Phân bón: <b>{gameState.fertilizer}</b></span>
              <span>🧪 Trừ sâu: <b>{gameState.pesticide}</b></span>
              <span>🐉 Hạt Rồng: <b>{gameState.seeds?.dragon_fruit || 0}</b></span>
              <span>🫐 Hạt Băng: <b>{gameState.seeds?.frost_berry || 0}</b></span>
            </div>
          </div>
        </aside>

        <main className="arcade-main-arena">
          {ctx?.kind === 'pest-plot' && (
            <div className="arcade-mission-banner pest">
              <span>
                🐛 <b>NHIỆM VỤ Ô RUỘNG #{ctx.plotIndex + 1}:</b> Giải đúng 1 câu Điền Khuyết để diệt sạch sâu &amp; tăng tốc chín!
              </span>
              <div className="amb-actions">
                {gameState.pesticide > 0 && (
                  <button type="button" className="mg-btn gold" onClick={onUsePesticideMission}>
                    🧪 Xịt Thuốc ({gameState.pesticide})
                  </button>
                )}
                <button type="button" className="mg-btn muted" onClick={onReturnFromMission}>
                  ↩️ Về Đảo 2.5D
                </button>
              </div>
            </div>
          )}

          {ctx?.kind === 'overworld-monster' && (
            <div className="arcade-mission-banner monster">
              <span>
                ⚔️ <b>ĐANG GIAO CHIẾN:</b> {ctx.monsterName} — Giải đúng từ để chém sát thương trực tiếp!
              </span>
              <div className="amb-actions">
                <button type="button" className="mg-btn muted" onClick={onReturnFromMission}>
                  ↩️ Về Đảo 2.5D
                </button>
              </div>
            </div>
          )}

          {ctx?.kind === 'battlefield-charge' && (
            <div className="arcade-mission-banner charge">
              <span>
                ⚡ <b>TIẾP TẾ HANG ĐỘNG:</b> Thắng 1 ván bất kỳ để nạp Linh Hồn + hồi +3 HP rồi quay lại trận đánh!
              </span>
              <div className="amb-actions">
                <button type="button" className="mg-btn" onClick={onReturnFromMission}>
                  ↩️ Quay Lại Hang Động
                </button>
              </div>
            </div>
          )}

          <div className="arcade-game-viewport">
            <div style={{ display: activeTab === 'wordle' ? 'block' : 'none' }}>
              <WordleFarmGame isActive={activeTab === 'wordle'} host={host} />
            </div>
            <div style={{ display: activeTab === 'cloze' ? 'block' : 'none' }}>
              <SentenceClozeGame
                host={host}
                combatMonsterId={combatMonsterId}
                onClearMonster={() => {}}
              />
            </div>
            <div style={{ display: activeTab === 'speed' ? 'block' : 'none' }}>
              <SpeedScrambleGame isActive={activeTab === 'speed'} host={host} />
            </div>
            <div style={{ display: activeTab === 'memory' ? 'block' : 'none' }}>
              <MemoryFlipGame host={host} />
            </div>
            <div style={{ display: activeTab === 'search' ? 'block' : 'none' }}>
              <MiniWordSearchGame host={host} />
            </div>
            <div style={{ display: activeTab === 'boss-search' ? 'block' : 'none' }}>
              <BossWordSearchGame
                isActive={activeTab === 'boss-search'}
                gameState={gameState}
                host={host}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
