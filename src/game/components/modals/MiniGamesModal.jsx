import React, { useState, useEffect, useMemo } from 'react';
import WordleFarmGame from './minigames/WordleFarmGame.jsx';
import SentenceClozeGame from './minigames/SentenceClozeGame.jsx';
import SpeedScrambleGame from './minigames/SpeedScrambleGame.jsx';
import MemoryFlipGame from './minigames/MemoryFlipGame.jsx';
import MiniWordSearchGame from './minigames/MiniWordSearchGame.jsx';
import BossWordSearchGame from './minigames/BossWordSearchGame.jsx';

const TABS = [
  { key: 'wordle', label: '🍏 1. Wordle Farm (5 Chữ)' },
  { key: 'cloze', label: '🥕 2. Điền Khuyết Ngữ Cảnh' },
  { key: 'speed', label: '⚡ 3. Speed Scramble (30s)' },
  { key: 'memory', label: '🎴 4. Lật Thẻ Ghép Cặp' },
  { key: 'search', label: '🔍 5. Săn Chữ Ma Trận (6×6)' },
  { key: 'boss-search', label: '👑 6. Đại Chiến Boss Bí Ngô (10s)', boss: true }
];

export default function MiniGamesModal({
  initialTab = 'wordle',
  initialMonsterId = null,
  gameState,
  engineRef,
  onClose
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [combatMonsterId, setCombatMonsterId] = useState(initialMonsterId);

  useEffect(() => {
    setActiveTab(initialTab || 'wordle');
    setCombatMonsterId(initialMonsterId || null);
  }, [initialTab, initialMonsterId]);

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

  return (
    <div className="modal-backdrop open">
      <div className="rpg-modal minigame-hub-modal">
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>

        <div className="mg-header-bar">
          <div>
            <h2>🎮 Game Lab Từ Vựng &amp; Đấu Boss</h2>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Trọn bộ 6 Mini-Game giải đố chữ nông trại chơi thật 100% — Thắng nhận trực tiếp Vàng &amp; EXP!
            </div>
          </div>
          <div className="mg-wallet-pills">
            <span className="mg-wallet-pill">
              🪙 <b style={{ color: '#f1c40f' }}>{gameState.gold}</b> Vàng
            </span>
            <span className="mg-wallet-pill">
              ⭐ Lv.{gameState.level} ({gameState.exp}/{gameState.expMax} EXP)
            </span>
            <span className="mg-wallet-pill">
              📖 Từ: <b style={{ color: '#55efc4' }}>{gameState.wordsLearned}</b>
            </span>
          </div>
        </div>

        <div className="mg-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`mg-tab-btn ${t.boss ? 'boss-tab' : ''} ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(t.key);
                setCombatMonsterId(null);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: activeTab === 'wordle' ? 'block' : 'none' }}>
          <WordleFarmGame isActive={activeTab === 'wordle'} host={host} />
        </div>
        <div style={{ display: activeTab === 'cloze' ? 'block' : 'none' }}>
          <SentenceClozeGame
            host={host}
            combatMonsterId={combatMonsterId}
            onClearMonster={() => setCombatMonsterId(null)}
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
    </div>
  );
}
