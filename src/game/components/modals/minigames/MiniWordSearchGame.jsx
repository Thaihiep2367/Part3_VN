import React, { useState } from 'react';
import { MINI_WS_PUZZLES } from '../../../data/minigamePools.js';
import WordSearchBoard from './WordSearchBoard.jsx';

export default function MiniWordSearchGame({ host }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [msg, setMsg] = useState({
    color: '#f1c40f',
    text: 'Nhấn giữ chuột kéo từ chữ đầu đến chữ cuối để nối 4 từ nông sản ẩn!'
  });

  const puz = MINI_WS_PUZZLES[puzzleIdx];

  return (
    <div className="mg-pane">
      <div className="mg-pane-header">
        <h3>🔍 Săn Chữ Ma Trận Mini (6×6 Kéo Nối Từ)</h3>
        <p>Nhấn giữ chuột hoặc ngón tay kéo nối 4 từ nông sản ẩn trong lưới 6×6 (+50 Vàng &amp; +40 EXP).</p>
      </div>

      <WordSearchBoard
        puzzleKey={`mini-${puzzleIdx}`}
        grid={puz.grid}
        words={puz.words}
        cellSize={40}
        onStepSound={() => host.playSound('step')}
        onWordHit={(word, meaning, remaining) => {
          host.playSound('harvest');
          host.speakWord(word);
          if (remaining === 0) {
            setMsg({
              color: '#55efc4',
              text: '🏆 Đã tìm sạch cả 4 từ trong ma trận 6×6! Nhận +50 Vàng & +40 EXP!'
            });
            host.grantReward({
              gameKey: 'search',
              gold: 50,
              exp: 40,
              words: 2,
              wordSpoken: null,
              toast: '🔍 Phá đảo Săn Chữ Ma Trận 6×6! +50 Vàng'
            });
          } else {
            setMsg({
              color: '#55efc4',
              text: `✨ Tuyệt vời! Đã tìm ra "${word}" (${meaning}). Còn ${remaining} từ nữa!`
            });
          }
        }}
        onWordMiss={() => {
          host.playSound('error');
          setMsg({
            color: '#ff7675',
            text: '❌ Dải chữ vừa kéo chưa khớp từ nào trong danh sách!'
          });
        }}
        extraControls={
          <button
            type="button"
            className="mg-btn gold"
            onClick={() => {
              setPuzzleIdx((i) => (i + 1) % MINI_WS_PUZZLES.length);
              setMsg({
                color: '#f1c40f',
                text: 'Nhấn giữ chuột kéo từ chữ đầu đến chữ cuối để nối 4 từ nông sản ẩn!'
              });
            }}
          >
            ↺ Đổi Bảng 6×6 Khác
          </button>
        }
      />

      <div style={{ textAlign: 'center', marginTop: 10, fontSize: 12, fontWeight: 800, color: msg.color }}>
        {msg.text}
      </div>
    </div>
  );
}
