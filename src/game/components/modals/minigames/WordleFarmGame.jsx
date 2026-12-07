import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WORDLE_POOL } from '../../../data/minigamePools.js';

function evaluateWordleGuess(guess, secret) {
  const res = new Array(5).fill('absent');
  const secretCounts = {};
  for (let i = 0; i < 5; i++) {
    const s = secret[i];
    if (guess[i] === s) {
      res[i] = 'correct';
    } else {
      secretCounts[s] = (secretCounts[s] || 0) + 1;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    const g = guess[i];
    if (secretCounts[g] > 0) {
      res[i] = 'present';
      secretCounts[g] -= 1;
    }
  }
  return res;
}

const KB_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export default function WordleFarmGame({ isActive, host }) {
  const [entry, setEntry] = useState(() => WORDLE_POOL[Math.floor(Math.random() * WORDLE_POOL.length)]);
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  const [over, setOver] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [msg, setMsg] = useState({
    color: '#f1c40f',
    text: 'Nhập 5 chữ cái (bàn phím thật hoặc phím ảo bên dưới) rồi bấm Enter!'
  });

  const resetGame = useCallback(() => {
    setEntry(WORDLE_POOL[Math.floor(Math.random() * WORDLE_POOL.length)]);
    setGuesses([]);
    setCurrent('');
    setOver(false);
    setShowHint(false);
    setMsg({
      color: '#f1c40f',
      text: 'Nhập 5 chữ cái (bàn phím thật hoặc phím ảo bên dưới) rồi bấm Enter!'
    });
  }, []);

  const submitGuess = useCallback(() => {
    if (over) return;
    if (current.length !== 5) {
      host.playSound('error');
      setMsg({ color: '#ff7675', text: '⚠️ Vui lòng nhập đủ 5 chữ cái tiếng Anh!' });
      return;
    }

    const nextGuesses = [...guesses, current];
    setGuesses(nextGuesses);
    setCurrent('');

    if (current === entry.w) {
      setOver(true);
      setMsg({
        color: '#55efc4',
        text: `🎉 XUẤT SẮC! Từ đúng là ${entry.w} (${entry.m})! Nhận +45 Vàng & +35 EXP!`
      });
      host.grantReward({
        gameKey: 'wordle',
        gold: 45,
        exp: 35,
        words: 1,
        wordSpoken: entry.w,
        toast: `🍏 Thắng Wordle "${entry.w}"! +45 Vàng, +35 EXP`
      });
    } else if (nextGuesses.length >= 5) {
      setOver(true);
      host.playSound('error');
      host.recordMistake(entry.w, entry.m);
      setMsg({
        color: '#ff7675',
        text: `💀 Hết 5 lượt! Đáp án là: ${entry.w} (${entry.m}). Đã lưu vào sổ ôn tập sâu bệnh!`
      });
    } else {
      host.playSound('plant');
      setMsg({
        color: '#f1c40f',
        text: `Còn ${5 - nextGuesses.length} lượt đoán! Xanh = đúng chỗ, Vàng = sai chỗ.`
      });
    }
  }, [over, current, guesses, entry, host]);

  const pressKey = useCallback(
    (key) => {
      if (over) return;
      if (key === 'BACKSPACE') {
        if (current.length > 0) {
          setCurrent((c) => c.slice(0, -1));
          host.playSound('step');
        }
        return;
      }
      if (key === 'ENTER') {
        submitGuess();
        return;
      }
      if (/^[A-Z]$/.test(key) && current.length < 5) {
        setCurrent((c) => c + key);
        host.playSound('step');
      }
    },
    [over, current, host, submitGuess]
  );

  useEffect(() => {
    if (!isActive) return undefined;
    const onKeyDown = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.code === 'Backspace') {
        e.preventDefault();
        pressKey('BACKSPACE');
      } else if (e.code === 'Enter') {
        e.preventDefault();
        submitGuess();
      } else if (/^Key[A-Z]$/.test(e.code)) {
        e.preventDefault();
        pressKey(e.code.slice(3));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, pressKey, submitGuess]);

  const keyStates = useMemo(() => {
    const map = {};
    guesses.forEach((g) => {
      const evalColors = evaluateWordleGuess(g, entry.w);
      for (let i = 0; i < 5; i++) {
        const ch = g[i];
        const st = evalColors[i];
        const prev = map[ch];
        if (st === 'correct' || (st === 'present' && prev !== 'correct') || (!prev && st === 'absent')) {
          map[ch] = st;
        }
      }
    });
    return map;
  }, [guesses, entry.w]);

  return (
    <div className="mg-pane">
      <div className="mg-pane-header">
        <h3>🍏 Wordle Farm: Đoán Từ Nông Sản 5 Chữ Cái</h3>
        <p>
          <b style={{ color: '#2ecc71' }}>Xanh lá</b> = Đúng chữ đúng chỗ •{' '}
          <b style={{ color: '#f1c40f' }}>Vàng</b> = Có trong từ nhưng sai chỗ •{' '}
          <b style={{ color: '#94a3b8' }}>Xám</b> = Không có (Thưởng +45 Vàng, +35 EXP)
        </p>
      </div>

      <div style={{ textAlign: 'center', fontSize: 12, color: '#ffeaa7', marginBottom: 6 }}>
        {showHint
          ? `💡 Gợi ý: ${entry.hint}`
          : '💡 Bấm "Xem Gợi Ý" nếu bạn cần manh mối tiếng Việt!'}
      </div>

      <div className="mg-wordle-board">
        {[0, 1, 2, 3, 4].map((r) => {
          const submitted = guesses[r];
          const evalColors = submitted ? evaluateWordleGuess(submitted, entry.w) : null;
          return (
            <div key={r} className="mg-wordle-row">
              {[0, 1, 2, 3, 4].map((c) => {
                let ch = '';
                let cls = 'mg-wordle-cell';
                if (submitted) {
                  ch = submitted[c];
                  cls += ` ${evalColors[c]}`;
                } else if (r === guesses.length) {
                  ch = current[c] || '';
                  if (ch) cls += ' filled';
                }
                return (
                  <div key={c} className={cls}>
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', margin: '8px 0' }}>
        <button type="button" className="mg-btn gold" onClick={() => setShowHint((h) => !h)}>
          💡 Xem / Ẩn Gợi Ý
        </button>
        <button type="button" className="mg-btn" onClick={() => host.speakWord(entry.w)}>
          🔊 Nghe Phát Âm Bí Mật
        </button>
        <button type="button" className="mg-btn muted" onClick={resetGame}>
          ↺ Đổi Từ Mới
        </button>
      </div>

      <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 800, minHeight: 18, color: msg.color }}>
        {msg.text}
      </div>

      <div className="mg-wordle-kb">
        {KB_ROWS.map((rowStr, rIdx) => (
          <div key={rowStr} className="mg-wordle-kb-row">
            {rIdx === 2 && (
              <button type="button" className="mg-kb-key" onClick={submitGuess}>
                ENTER
              </button>
            )}
            {rowStr.split('').map((ch) => (
              <button
                key={ch}
                type="button"
                className={`mg-kb-key ${keyStates[ch] || ''}`}
                onClick={() => pressKey(ch)}
              >
                {ch}
              </button>
            ))}
            {rIdx === 2 && (
              <button type="button" className="mg-kb-key" onClick={() => pressKey('BACKSPACE')}>
                ⌫
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
