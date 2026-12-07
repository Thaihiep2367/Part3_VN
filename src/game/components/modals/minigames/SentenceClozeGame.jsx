import React, { useState } from 'react';
import { CLOZE_POOL } from '../../../data/minigamePools.js';

export default function SentenceClozeGame({ host, combatMonsterId, onClearMonster }) {
  const [idx, setIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [wrongSet, setWrongSet] = useState(() => new Set());
  const [feedback, setFeedback] = useState({ color: '#cbd5e1', text: '' });

  const q = CLOZE_POOL[idx % CLOZE_POOL.length];
  const parts = q.s.split('[ _____ ]');

  const handleAnswer = (optIdx) => {
    if (answered) return;
    if (optIdx === q.ans) {
      setAnswered(true);
      setStreak((s) => s + 1);
      setFeedback({
        color: '#55efc4',
        text: `🎉 CHÍNH XÁC! "${q.opts[q.ans]}" (${q.meaning}) hoàn toàn khớp ngữ cảnh! +30 Vàng & +25 EXP`
      });
      host.grantReward({
        gameKey: 'cloze',
        gold: 30,
        exp: 25,
        words: 1,
        wordSpoken: q.opts[q.ans],
        toast: `🥕 Chuẩn ngữ cảnh "${q.opts[q.ans]}"! +30 Vàng`
      });
      if (combatMonsterId) {
        host.damageMonsterFromMiniGame(combatMonsterId, q.opts[q.ans]);
        onClearMonster?.();
      }
    } else {
      setStreak(0);
      setWrongSet((prev) => new Set(prev).add(optIdx));
      host.playSound('error');
      host.recordMistake(q.word, q.meaning);
      setFeedback({
        color: '#ff7675',
        text: '❌ Chưa hợp ngữ cảnh câu! Hãy đọc kỹ gợi ý và chọn lại.'
      });
    }
  };

  const handleNext = () => {
    setIdx((i) => (i + 1) % CLOZE_POOL.length);
    setAnswered(false);
    setWrongSet(new Set());
    setFeedback({ color: '#cbd5e1', text: '' });
  };

  return (
    <div className="mg-pane">
      <div className="mg-pane-header">
        <h3>🥕 Điền Khuyết Ngữ Cảnh (Gameplay Quái Vừa)</h3>
        <p>Đọc câu tiếng Anh và chọn từ vựng nông sản chính xác nhất cho chỗ trống [ _____ ] (+30 Vàng, +25 EXP).</p>
      </div>

      <div className="mg-cloze-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            fontSize: 12,
            fontWeight: 800,
            color: '#f1c40f'
          }}
        >
          <span>🔥 Chuỗi đúng liên tiếp: x{streak}</span>
          <button
            type="button"
            className="mg-btn"
            style={{ padding: '4px 10px', fontSize: 11 }}
            onClick={() => host.speakWord(q.opts[q.ans])}
          >
            🔊 Nghe Phát Âm
          </button>
        </div>

        <div className="mg-cloze-sentence">
          {parts[0]}
          {answered ? (
            <span className="mg-cloze-filled">{q.opts[q.ans]}</span>
          ) : (
            <span className="mg-cloze-blank">[ _____ ]</span>
          )}
          {parts[1]}
        </div>

        <div className="mg-cloze-vi">({q.vi})</div>

        <div className="mg-cloze-opts">
          {q.opts.map((opt, optIdx) => {
            const isRight = answered && optIdx === q.ans;
            const isWrong = wrongSet.has(optIdx);
            return (
              <button
                key={opt}
                type="button"
                disabled={isWrong}
                className={`mg-cloze-opt ${isRight ? 'right' : ''} ${isWrong ? 'wrong' : ''}`}
                onClick={() => handleAnswer(optIdx)}
              >
                {String.fromCharCode(65 + optIdx)}. {opt}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 12, fontSize: 13, fontWeight: 800, minHeight: 20, color: feedback.color }}>
          {feedback.text}
        </div>

        {answered && (
          <button type="button" className="mg-btn gold" style={{ marginTop: 10 }} onClick={handleNext}>
            Câu Tiếp Theo ➔
          </button>
        )}
      </div>
    </div>
  );
}
