import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SPEED_POOL } from '../../../data/minigamePools.js';

function scrambleWord(w) {
  const arr = w.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.join('') === w) arr.reverse();
  return arr.join(' - ');
}

function pickRandomEntry() {
  const item = SPEED_POOL[Math.floor(Math.random() * SPEED_POOL.length)];
  return { item, scrambled: scrambleWord(item.w) };
}

export default function SpeedScrambleGame({ isActive, host }) {
  const [timer, setTimer] = useState(30);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState(() => pickRandomEntry());
  const [inputVal, setInputVal] = useState('');
  const [msg, setMsg] = useState({
    color: '#cbd5e1',
    text: 'Bấm nút Bắt Đầu bên dưới để đua giải từ đảo chữ trong 30 giây!'
  });

  const inputRef = useRef(null);
  const scoreRef = useRef(0);
  const wordRef = useRef(current.item.w);
  scoreRef.current = score;
  wordRef.current = current.item.w;

  const pickNextWord = useCallback(() => {
    const next = pickRandomEntry();
    setCurrent(next);
    setInputVal('');
    setTimeout(() => inputRef.current?.focus(), 20);
  }, []);

  useEffect(() => {
    if (!isActive) {
      setRunning(false);
    }
  }, [isActive]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          const finalScore = scoreRef.current;
          setBest((b) => Math.max(b, finalScore));

          if (finalScore > 0) {
            const goldWon = Math.max(20, Math.round(finalScore * 0.35));
            const expWon = Math.max(15, Math.round(finalScore * 0.25));
            const wordsCnt = Math.round(finalScore / 100);
            setMsg({
              color: '#55efc4',
              text: `🏁 HẾT GIỜ! Tổng điểm: ${finalScore} (${wordsCnt} từ) → Thưởng +${goldWon} Vàng & +${expWon} EXP!`
            });
            host.grantReward({
              gameKey: 'speed',
              gold: goldWon,
              exp: expWon,
              words: wordsCnt,
              wordSpoken: null,
              toast: `⚡ Speed Scramble ${finalScore} điểm! +${goldWon} Vàng`
            });
          } else {
            host.playSound('error');
            setMsg({
              color: '#ff7675',
              text: `⏱️ Hết giờ! Đáp án vừa rồi là "${wordRef.current}". Bấm Chơi Lại để phục thù nhé!`
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, host]);

  const startRound = useCallback(() => {
    setTimer(30);
    setScore(0);
    scoreRef.current = 0;
    setRunning(true);
    host.playSound('jump');
    setMsg({
      color: '#f1c40f',
      text: '⚡ ĐANG ĐẾM NGƯỢC! Gõ từ tiếng Anh rồi nhấn Enter (+3s mỗi từ đúng)!'
    });
    pickNextWord();
  }, [host, pickNextWord]);

  const handleSubmit = useCallback(
    (e) => {
      e?.preventDefault();
      if (!running) {
        startRound();
        return;
      }
      const val = inputVal.trim().toUpperCase();
      if (!val) return;
      if (val === current.item.w) {
        setScore((s) => s + 100);
        setTimer((t) => t + 3);
        host.playSound('harvest');
        host.speakWord(current.item.w);
        setMsg({
          color: '#55efc4',
          text: `✅ Chuẩn "${current.item.w}"! +100 Điểm & +3 Giây!`
        });
        pickNextWord();
      } else {
        host.playSound('error');
        host.recordMistake(current.item.w, current.item.hint);
        setMsg({
          color: '#ff7675',
          text: '❌ Chưa đúng thứ tự chữ cái! Thử lại hoặc bấm Đổi Từ.'
        });
      }
    },
    [running, startRound, inputVal, current, host, pickNextWord]
  );

  return (
    <div className="mg-pane">
      <div className="mg-pane-header">
        <h3>⚡ Speed Scramble: Đảo Chữ Tốc Biến 30 Giây</h3>
        <p>Giải càng nhiều từ đảo chữ càng tốt trước khi đồng hồ về 0! Mỗi từ đúng được +100 Điểm &amp; +3 Giây.</p>
      </div>

      <div className="mg-speed-box">
        <div className="mg-speed-hud">
          <span>
            ⏱️ Đồng hồ: <b style={{ color: '#ff4757', fontSize: 18 }}>{timer}s</b>
          </span>
          <span>
            🏆 Điểm: <b style={{ color: '#55efc4' }}>{score}</b>
          </span>
          <span>
            ⭐ Kỷ lục: <b style={{ color: '#f1c40f' }}>{best}</b>
          </span>
        </div>

        <div className="mg-speed-letters">{current.scrambled}</div>
        <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 12 }}>
          💡 Gợi ý: {current.item.hint} ({current.item.w.length} chữ cái)
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <input
            ref={inputRef}
            type="text"
            className="mg-speed-input"
            placeholder="GÕ TỪ TIẾNG ANH..."
            autoComplete="off"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
          <button type="submit" className="mg-btn danger">
            XÁC NHẬN
          </button>
          <button
            type="button"
            className="mg-btn muted"
            onClick={() => {
              if (!running) return;
              host.playSound('step');
              pickNextWord();
            }}
          >
            ⏭️ Đổi Từ
          </button>
          <button type="button" className="mg-btn" onClick={() => host.speakWord(current.item.w)}>
            🔊
          </button>
        </form>

        <div style={{ marginTop: 10, fontSize: 12, fontWeight: 800, minHeight: 18, color: msg.color }}>
          {msg.text}
        </div>

        <button type="button" className="mg-btn gold" style={{ marginTop: 10 }} onClick={startRound}>
          {running ? '↻ Chơi Lại Ván 30s Mới' : '⏱️ Bắt Đầu Đếm Ngược 30 Giây'}
        </button>
      </div>
    </div>
  );
}
