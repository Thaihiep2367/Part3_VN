import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CROP_DEFS } from '../../../data/gameData.js';
import { BOSS_WS_PUZZLES } from '../../../data/minigamePools.js';
import WordSearchBoard from './WordSearchBoard.jsx';

function buildBossLoadout(gameState) {
  const isRanger = Boolean(gameState?.controllingRanger);
  const extraScarecrow = gameState?.scarecrowCharges > 0 ? gameState.scarecrowCharges : 0;
  const scarecrowMax = (!isRanger ? 2 : 0) + extraScarecrow;

  const chosenKeys = [];
  if (gameState?.cropsBag) {
    ['pumpkin', 'watermelon', 'potato', 'tomato', 'carrot'].forEach((k) => {
      const cnt = gameState.cropsBag[k] || 0;
      for (let i = 0; i < cnt && chosenKeys.length < 3; i++) {
        chosenKeys.push(k);
      }
    });
  }
  const defaults = ['carrot', 'potato', 'watermelon'];
  while (chosenKeys.length < 3) {
    chosenKeys.push(defaults[chosenKeys.length]);
  }

  const foodSlots = chosenKeys.map((k) => {
    const d = CROP_DEFS[k] || { icon: '🥕', name: 'Cà Rốt', hp: 2 };
    return { icon: d.icon, name: d.name, cur: d.hp, max: d.hp };
  });

  return { scarecrowHp: scarecrowMax, scarecrowMax, foodSlots };
}

export default function BossWordSearchGame({ isActive, gameState, host }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzleGen, setPuzzleGen] = useState(0);
  const [boss10s, setBoss10s] = useState(10.0);
  const [bossActive, setBossActive] = useState(false);
  const [bossOver, setBossOver] = useState(false);
  const [bossPct, setBossPct] = useState(100);
  const [loadout, setLoadout] = useState(() => buildBossLoadout(gameState));
  const [rageStatus, setRageStatus] = useState('⏸️ Nhấn "Bắt Đầu Khiêu Chiến" để mở khóa kéo nối từ!');
  const [msg, setMsg] = useState({
    color: '#f1c40f',
    text: 'Nhấn "⚔️ BẮT ĐẦU KHIÊU CHIẾN" để đấu Thiên Vương Bí Ngô!'
  });

  const loadoutRef = useRef(loadout);
  loadoutRef.current = loadout;

  const avatarKey = gameState.controllingRanger
    ? 'image'
    : gameState.sheathedTool
      ? 'south 2'
      : 'south';
  const heroAvatarSrc = gameState.spriteDataUrls?.[avatarKey] || '/Model/south.png';

  const resetArena = useCallback(
    (rotateSet = false) => {
      setBossActive(false);
      setBossOver(false);
      setBoss10s(10.0);
      setBossPct(100);
      if (rotateSet) {
        setPuzzleIdx((i) => (i + 1) % BOSS_WS_PUZZLES.length);
      }
      setPuzzleGen((g) => g + 1);
      setLoadout(buildBossLoadout(gameState));
      setRageStatus('⏸️ Nhấn "Bắt Đầu Khiêu Chiến" để mở khóa kéo nối từ!');
      setMsg({
        color: '#f1c40f',
        text: 'Nhấn "⚔️ BẮT ĐẦU KHIÊU CHIẾN" để đấu Thiên Vương Bí Ngô!'
      });
    },
    [gameState]
  );

  useEffect(() => {
    if (!isActive) {
      setBossActive(false);
    }
  }, [isActive]);

  const strikePlayer = useCallback(
    (reasonPrefix) => {
      host.playSound('error');
      const curLoadout = loadoutRef.current;
      let nextScarecrow = curLoadout.scarecrowHp;
      const nextSlots = curLoadout.foodSlots.map((s) => ({ ...s }));
      let nextMsg;

      if (nextScarecrow > 0) {
        nextScarecrow -= 1;
        nextMsg = {
          color: '#ffbe76',
          text: `${reasonPrefix} 🌾 Bù Nhìn Rơm đỡ đòn thay bạn! (Còn ${nextScarecrow}/${curLoadout.scarecrowMax} HP)`
        };
      } else {
        const slot = nextSlots.find((s) => s.cur > 0);
        if (slot) {
          slot.cur -= 1;
          nextMsg = {
            color: '#ff7675',
            text: `${reasonPrefix} 💥 Boss cắn mất 1 HP của ${slot.icon} ${slot.name}!`
          };
        }
      }

      const totalCur = nextScarecrow + nextSlots.reduce((acc, s) => acc + s.cur, 0);
      setLoadout({ ...curLoadout, scarecrowHp: nextScarecrow, foodSlots: nextSlots });

      if (totalCur <= 0) {
        setBossOver(true);
        setBossActive(false);
        setMsg({
          color: '#ff4757',
          text: '💀 THẤT BẠI! Bạn đã cạn sạch nông sản hộ mệnh. Hãy thu hoạch thêm hoặc bấm Chơi Lại!'
        });
      } else if (nextMsg) {
        setMsg(nextMsg);
      }
    },
    [host]
  );

  useEffect(() => {
    if (!bossActive || bossOver) return undefined;
    const id = setInterval(() => {
      setBoss10s((prev) => {
        const next = prev - 0.1;
        if (next <= 0) {
          strikePlayer('⚡ QUÁ 10 GIÂY BOSS TUNG NỘ KÍCH!');
          return 10.0;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [bossActive, bossOver, strikePlayer]);

  const toggleStart = () => {
    if (bossOver) {
      resetArena(true);
      setBossActive(true);
      host.playSound('jump');
      setRageStatus('🔥 Boss đang tích tụ nộ khí 10s... Mau kéo nối từ!');
      setMsg({
        color: '#f1c40f',
        text: '🔥 TRẬN ĐẤU BẮT ĐẦU! Kéo chuột nối 4 từ nông sản ẩn trong lưới 8×8!'
      });
      return;
    }

    if (bossActive) {
      setBossActive(false);
      setRageStatus('⏸️ Đang tạm dừng đồng hồ Nộ Kích');
      return;
    }

    setBossActive(true);
    host.playSound('jump');
    setRageStatus('🔥 Boss đang tích tụ nộ khí 10s... Mau kéo nối từ!');
    setMsg({
      color: '#f1c40f',
      text: '🔥 TRẬN ĐẤU BẮT ĐẦU! Kéo chuột nối 4 từ nông sản ẩn trong lưới 8×8!'
    });
  };

  const puz = BOSS_WS_PUZZLES[puzzleIdx];
  const heroCur = loadout.scarecrowHp + loadout.foodSlots.reduce((acc, s) => acc + s.cur, 0);
  const heroMax = loadout.scarecrowMax + loadout.foodSlots.reduce((acc, s) => acc + s.max, 0);
  const heroPct = heroMax > 0 ? Math.round((heroCur / heroMax) * 100) : 0;

  return (
    <div className="mg-pane">
      <div className="mg-boss-arena">
        <div className="mg-boss-rage-row">
          <span>
            ⏱️ ĐỒNG HỒ NỘ KÍCH: <b style={{ color: '#ff4757', fontSize: 15 }}>{boss10s.toFixed(1)}s</b>{' '}
            (Quá 10s Boss sẽ bổ nộ kích!)
          </span>
          <span>{rageStatus}</span>
        </div>
        <div className="mg-boss-rage-track">
          <div className="mg-boss-rage-fill" style={{ width: `${Math.max(0, (boss10s / 10.0) * 100)}%` }} />
        </div>

        <div className="mg-boss-fighters">
          <div className="mg-fighter-box">
            <div className="mg-fighter-avatar">
              <img src={heroAvatarSrc} alt="Hero" />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 900, color: '#55efc4' }}>
                🧑‍🌾 Hiệp Sĩ Nông Trại (<span>{heroCur}/{heroMax} HP</span>)
              </div>
              <div className="mg-hp-track">
                <div className="mg-hp-fill" style={{ width: `${heroPct}%` }} />
              </div>
              <div className="mg-food-hearts">
                {loadout.scarecrowMax > 0 && (
                  <span className={`mg-heart-chip scarecrow ${loadout.scarecrowHp <= 0 ? 'lost' : ''}`}>
                    🌾 Bù Nhìn {loadout.scarecrowHp}/{loadout.scarecrowMax}
                  </span>
                )}
                {loadout.foodSlots.map((s, idx) => (
                  <span key={idx} className={`mg-heart-chip ${s.cur <= 0 ? 'lost' : ''}`}>
                    {s.icon} {s.cur}/{s.max}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ fontSize: 22, fontWeight: 900, color: '#f1c40f' }}>⚡ VS ⚡</div>

          <div className="mg-fighter-box">
            <div>
              <div style={{ fontSize: 12, fontWeight: 900, color: '#ff9f43', textAlign: 'right' }}>
                👑 Thiên Vương Bí Ngô (<span>{bossPct}%</span>)
              </div>
              <div className="mg-hp-track">
                <div className="mg-hp-fill boss" style={{ width: `${bossPct}%` }} />
              </div>
              <div style={{ fontSize: 10, color: '#cbd5e1', textAlign: 'right', marginTop: 3 }}>
                Thưởng hạ Boss: +120 🪙 &amp; +80 EXP
              </div>
            </div>
            <div className="mg-fighter-avatar" style={{ borderColor: '#e67e22' }}>
              🎃
            </div>
          </div>
        </div>
      </div>

      <WordSearchBoard
        puzzleKey={`boss-${puzzleIdx}-${puzzleGen}`}
        grid={puz.grid}
        words={puz.words}
        cellSize={36}
        canInteract={bossActive && !bossOver}
        onStepSound={() => host.playSound('step')}
        onBlockedInteract={() => {
          host.playSound('error');
          setMsg({
            color: '#ffbe76',
            text: '👉 Hãy bấm nút "⚔️ BẮT ĐẦU KHIÊU CHIẾN" trước khi kéo nối từ!'
          });
        }}
        onWordHit={(word, meaning, remaining, total) => {
          setBoss10s(10.0);
          setBossPct(Math.round((remaining / total) * 100));
          host.playSound('hit');
          host.speakWord(word);

          if (remaining === 0) {
            setBossOver(true);
            setBossActive(false);
            setRageStatus('👑 Thiên Vương Bí Ngô đã bị phong ấn!');
            setMsg({
              color: '#55efc4',
              text: '👑 ĐẠI THẮNG THIÊN VƯƠNG BÍ NGÔ! Rớt Rương Báu +120 Vàng & +80 EXP!'
            });
            host.grantReward({
              gameKey: 'boss-search',
              gold: 120,
              exp: 80,
              words: 4,
              wordSpoken: null,
              toast: '👑 Hạ gục Thiên Vương Bí Ngô (Word Search 10s)! +120 Vàng'
            });
            host.onBossSearchVictory();
          } else {
            setMsg({
              color: '#55efc4',
              text: `💥 CHÉM TRÚNG "${word}" (${meaning})! Boss mất 25% HP & đặt lại 10s Nộ Kích!`
            });
          }
        }}
        onWordMiss={() => {
          strikePlayer('❌ NỐI SAI TỪ — BOSS PHẢN ĐÒN!');
        }}
        extraControls={
          <>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#f1c40f' }}>
              🎯 KÉO NỐI 4 TỪ NÔNG SẢN ẨN:
            </div>
            <button type="button" className="mg-btn" style={{ marginTop: 4, fontSize: 13 }} onClick={toggleStart}>
              {bossOver
                ? heroCur <= 0
                  ? '⚔️ KHIÊU CHIẾN LẠI'
                  : '🏆 CHƠI MÀN BOSS MỚI'
                : bossActive
                  ? '⏸️ TẠM DỪNG'
                  : rageStatus.includes('tạm dừng')
                    ? '▶️ TIẾP TỤC KHIÊU CHIẾN'
                    : '⚔️ BẮT ĐẦU KHIÊU CHIẾN'}
            </button>
            <button type="button" className="mg-btn danger" onClick={() => resetArena(true)}>
              ↺ Đổi Ma Trận Boss Khác
            </button>
          </>
        }
      />

      <div style={{ textAlign: 'center', marginTop: 10, fontSize: 13, fontWeight: 800, color: msg.color }}>
        {msg.text}
      </div>
    </div>
  );
}
