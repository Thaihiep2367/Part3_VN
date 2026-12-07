import React, { useState, useEffect, useCallback } from 'react';

export default function WordCombatModal({
  modalData,
  onComplete,
  onMistake,
  onSpeak,
  onPlaySound,
  onToast,
  onSwitchMiniGame,
  onClose
}) {
  const { monsterName, monsterHp, monsterMaxHp, word, meaning, clue, bank } = modalData;
  const [typedSlots, setTypedSlots] = useState(() => new Array(word.length).fill(''));
  const [usedBankIndices, setUsedBankIndices] = useState(() => new Array(word.length).fill(undefined));

  const checkAnswer = useCallback(
    (nextSlots) => {
      if (!nextSlots.every((v) => Boolean(v))) return;
      const attempt = nextSlots.join('');
      if (attempt === word) {
        onComplete(word);
      } else {
        onPlaySound('error');
        onMistake(word, meaning);
        onToast('❌ Chưa đúng thứ tự chữ cái! Hãy click vào ô chữ để xếp lại.');
      }
    },
    [word, meaning, onComplete, onPlaySound, onMistake, onToast]
  );

  const pickBankIndex = useCallback(
    (bIdx) => {
      const emptyIdx = typedSlots.findIndex((v) => !v);
      if (emptyIdx === -1) return;
      const nextSlots = typedSlots.slice();
      const nextUsed = usedBankIndices.slice();
      nextSlots[emptyIdx] = bank[bIdx];
      nextUsed[emptyIdx] = bIdx;
      setTypedSlots(nextSlots);
      setUsedBankIndices(nextUsed);
      onPlaySound('tone');
      checkAnswer(nextSlots);
    },
    [typedSlots, usedBankIndices, bank, onPlaySound, checkAnswer]
  );

  const removeSlot = useCallback(
    (sIdx) => {
      if (!typedSlots[sIdx]) return;
      const nextSlots = typedSlots.slice();
      const nextUsed = usedBankIndices.slice();
      nextSlots[sIdx] = '';
      nextUsed[sIdx] = undefined;
      setTypedSlots(nextSlots);
      setUsedBankIndices(nextUsed);
    },
    [typedSlots, usedBankIndices]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Backspace') {
        e.preventDefault();
        for (let i = typedSlots.length - 1; i >= 0; i--) {
          if (typedSlots[i]) {
            removeSlot(i);
            break;
          }
        }
      } else if (/^Key[A-Z]$/.test(e.code)) {
        const letter = e.code.slice(3);
        const bIdx = bank.findIndex((ch, idx) => ch === letter && !usedBankIndices.includes(idx));
        if (bIdx !== -1) {
          e.preventDefault();
          pickBankIndex(bIdx);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [typedSlots, usedBankIndices, bank, pickBankIndex, removeSlot]);

  return (
    <div className="modal-backdrop open">
      <div className="rpg-modal" style={{ maxWidth: 560, textAlign: 'center' }}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 style={{ justifyContent: 'center' }}>
          ⚔️ Đấu Từ Vựng 2.5D: {monsterName} ({monsterHp}/{monsterMaxHp} HP)
        </h2>

        <div
          style={{
            background: '#f3dfb6',
            border: '2px solid #b89b67',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 700
          }}
        >
          💡 Gợi ý ({meaning}): {clue}
        </div>

        <div style={{ marginTop: 8, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="rpg-action-btn" onClick={() => onSpeak(word)}>
            🔊 Nghe Phát Âm Chuẩn
          </button>
          <button
            type="button"
            className="rpg-action-btn gold"
            onClick={() => onSwitchMiniGame('cloze')}
          >
            🥕 Đổi Sang Điền Khuyết
          </button>
          <button
            type="button"
            className="rpg-action-btn"
            style={{ background: '#b95008' }}
            onClick={() => onSwitchMiniGame('boss-search')}
          >
            👑 Đấu Boss Nối Từ 10s
          </button>
        </div>

        <div className="word-slots">
          {typedSlots.map((ch, sIdx) => (
            <div
              key={sIdx}
              className={`w-slot ${ch ? 'filled' : ''}`}
              title={ch ? 'Click để rút chữ về khay' : ''}
              onClick={() => removeSlot(sIdx)}
            >
              {ch}
            </div>
          ))}
        </div>

        <div className="letter-bank">
          {bank.map((ch, bIdx) => (
            <button
              key={bIdx}
              type="button"
              className="l-tile"
              disabled={usedBankIndices.includes(bIdx)}
              onClick={() => pickBankIndex(bIdx)}
            >
              {ch}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 11, color: '#6b5842', marginTop: 12 }}>
          Mẹo: Gõ trực tiếp phím <b>A–Z</b>, <b>Backspace</b> hoặc click vào ô chữ để rút lại!
        </div>
      </div>
    </div>
  );
}
