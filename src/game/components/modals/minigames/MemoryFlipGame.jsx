import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MEMORY_PAIRS_POOL } from '../../../data/minigamePools.js';

function createDeck() {
  const chosen = MEMORY_PAIRS_POOL.slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 8);
  const deck = [];
  chosen.forEach((p) => {
    deck.push({ uid: `${p.id}-en`, pairId: p.id, label: p.en, wordEn: p.en });
    deck.push({ uid: `${p.id}-vi`, pairId: p.id, label: p.vi, wordEn: p.en });
  });
  return deck.sort(() => Math.random() - 0.5);
}

export default function MemoryFlipGame({ host }) {
  const [cards, setCards] = useState(() => createDeck());
  const [flipped, setFlipped] = useState([]);
  const [matchedIds, setMatchedIds] = useState(() => new Set());
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [msg, setMsg] = useState({
    color: '#cbd5e1',
    text: 'Lật 2 thẻ bất kỳ để ghép Từ Tiếng Anh với Nghĩa Tiếng Việt tương ứng!'
  });

  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const resetMemory = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setCards(createDeck());
    setFlipped([]);
    setMatchedIds(new Set());
    setMoves(0);
    setLocked(false);
    setMsg({
      color: '#cbd5e1',
      text: 'Lật 2 thẻ bất kỳ để ghép Từ Tiếng Anh với Nghĩa Tiếng Việt tương ứng!'
    });
  }, []);

  const handleFlip = (idx) => {
    const card = cards[idx];
    if (locked || flipped.includes(idx) || matchedIds.has(card.pairId)) return;

    host.playSound('step');
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [iA, iB] = nextFlipped;
      const cA = cards[iA];
      const cB = cards[iB];

      if (cA.pairId === cB.pairId) {
        const nextMatched = new Set(matchedIds);
        nextMatched.add(cA.pairId);
        setMatchedIds(nextMatched);
        setFlipped([]);
        host.playSound('plant');
        host.speakWord(cA.wordEn);

        if (nextMatched.size === 8) {
          setMsg({
            color: '#55efc4',
            text: `🎉 HOÀN HẢO sau ${nextMoves} lượt lật! Nhận +60 Vàng & +50 EXP!`
          });
          host.grantReward({
            gameKey: 'memory',
            gold: 60,
            exp: 50,
            words: 2,
            wordSpoken: null,
            toast: '🎴 Ghép đủ 8/8 cặp Memory Flip! +60 Vàng'
          });
        }
      } else {
        setLocked(true);
        host.playSound('error');
        timeoutRef.current = setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="mg-pane">
      <div className="mg-pane-header">
        <h3>🎴 Lật Thẻ Ghép Cặp (Từ Anh ↔ Nghĩa Việt &amp; Emoji)</h3>
        <p>Lật tìm đủ 8 cặp từ vựng nông sản tương ứng (+60 Vàng &amp; +50 EXP khi hoàn thành).</p>
      </div>

      <div className="mg-mem-grid">
        {cards.map((card, idx) => {
          const isMatched = matchedIds.has(card.pairId);
          const isFlipped = flipped.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              className={`mg-mem-card ${isMatched ? 'matched' : isFlipped ? 'flipped' : ''}`}
              onClick={() => handleFlip(idx)}
            >
              {isMatched || isFlipped ? card.label : '❓'}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: '#cbd5e1' }}>
          Số lượt lật: <b style={{ color: '#f1c40f' }}>{moves}</b> &nbsp;|&nbsp; Đã ghép:{' '}
          <b style={{ color: '#55efc4' }}>{matchedIds.size}/8</b> cặp
        </span>
        <button type="button" className="mg-btn gold" onClick={resetMemory}>
          ↺ Tráo Bộ Thẻ Mới
        </button>
      </div>

      <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, fontWeight: 800, color: msg.color }}>
        {msg.text}
      </div>
    </div>
  );
}
