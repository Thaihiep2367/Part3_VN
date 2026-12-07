import React, { useState, useRef, useEffect } from 'react';
import { CAPSULE_COLORS } from '../../../data/minigamePools.js';

function snapLine(a, p, N) {
  const dr = p[0] - a[0];
  const dc = p[1] - a[1];
  const ar = Math.abs(dr);
  const ac = Math.abs(dc);
  let sr = Math.sign(dr);
  let sc = Math.sign(dc);
  let n;
  if (ar > 2 * ac) {
    sc = 0;
    n = ar;
  } else if (ac > 2 * ar) {
    sr = 0;
    n = ac;
  } else {
    n = Math.max(ar, ac);
  }
  while (n > 0 && (a[0] + n * sr < 0 || a[0] + n * sr >= N || a[1] + n * sc < 0 || a[1] + n * sc >= N)) {
    n--;
  }
  return [a[0] + n * sr, a[1] + n * sc, n, sr, sc];
}

function Capsule({ a, b, cellSize, color }) {
  const x1 = (a[1] + 0.5) * cellSize;
  const y1 = (a[0] + 0.5) * cellSize;
  const x2 = (b[1] + 0.5) * cellSize;
  const y2 = (b[0] + 0.5) * cellSize;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const h = cellSize * 0.82;
  const len = Math.hypot(dx, dy) + h;
  return (
    <div
      className="mg-ws-cap"
      style={{
        left: x1 - h / 2,
        top: y1 - h / 2,
        width: len,
        height: h,
        background: color,
        transformOrigin: `${h / 2}px 50%`,
        transform: `rotate(${Math.atan2(dy, dx)}rad)`
      }}
    />
  );
}

export default function WordSearchBoard({
  puzzleKey,
  grid,
  words,
  cellSize,
  canInteract = true,
  onBlockedInteract,
  onWordHit,
  onWordMiss,
  onStepSound,
  extraControls
}) {
  const N = grid.length;
  const boardRef = useRef(null);
  const [foundIndices, setFoundIndices] = useState({});
  const [capsules, setCapsules] = useState([]);
  const [drag, setDrag] = useState(null);

  useEffect(() => {
    setFoundIndices({});
    setCapsules([]);
    setDrag(null);
  }, [puzzleKey]);

  const cellOf = (e) => {
    const rect = boardRef.current.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left) / cellSize);
    const r = Math.floor((e.clientY - rect.top) / cellSize);
    return [Math.min(N - 1, Math.max(0, r)), Math.min(N - 1, Math.max(0, c))];
  };

  const handlePointerDown = (e) => {
    if (!canInteract) {
      onBlockedInteract?.();
      return;
    }
    e.preventDefault();
    try {
      boardRef.current?.setPointerCapture?.(e.pointerId);
    } catch (_) {}
    onStepSound?.();
    const start = cellOf(e);
    const snapped = snapLine(start, start, N);
    setDrag({ start, snapped });
  };

  const handlePointerMove = (e) => {
    if (!drag) return;
    setDrag((prev) => (prev ? { ...prev, snapped: snapLine(prev.start, cellOf(e), N) } : null));
  };

  const handlePointerUp = () => {
    if (!drag) return;
    const { start, snapped } = drag;
    setDrag(null);
    if (!snapped || snapped[2] < 1) return;

    let str = '';
    for (let i = 0; i <= snapped[2]; i++) {
      str += grid[start[0] + i * snapped[3]].charAt(start[1] + i * snapped[4]);
    }
    const rev = str.split('').reverse().join('');

    let hitIdx = -1;
    for (let i = 0; i < words.length; i++) {
      if (!foundIndices[i] && (words[i][0] === str || words[i][0] === rev)) {
        hitIdx = i;
        break;
      }
    }

    if (hitIdx >= 0) {
      const col = CAPSULE_COLORS[hitIdx % CAPSULE_COLORS.length];
      const nextFound = { ...foundIndices, [hitIdx]: col };
      setFoundIndices(nextFound);
      setCapsules((prev) => [...prev, { id: hitIdx, a: start, b: [snapped[0], snapped[1]], color: col }]);
      const remaining = words.length - Object.keys(nextFound).length;
      onWordHit?.(words[hitIdx][0], words[hitIdx][1], remaining, words.length);
    } else {
      onWordMiss?.(str);
    }
  };

  return (
    <div className="mg-ws-layout">
      <div
        ref={boardRef}
        className="mg-ws-board"
        style={{ width: N * cellSize, height: N * cellSize }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDrag(null)}
      >
        {capsules.map((cap) => (
          <Capsule key={cap.id} a={cap.a} b={cap.b} cellSize={cellSize} color={cap.color} />
        ))}
        {drag && (
          <Capsule
            a={drag.start}
            b={[drag.snapped[0], drag.snapped[1]]}
            cellSize={cellSize}
            color="rgba(243, 156, 18, 0.85)"
          />
        )}
        {grid.map((rowStr, r) =>
          rowStr.split('').map((ch, c) => (
            <div
              key={`${r}-${c}`}
              className="mg-ws-cell"
              style={{ width: cellSize, height: cellSize, left: c * cellSize, top: r * cellSize }}
            >
              {ch}
            </div>
          ))
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 240 }}>
        <div className="mg-ws-wordlist">
          {words.map((w, idx) => {
            const doneColor = foundIndices[idx];
            return (
              <div
                key={w[0]}
                className={`mg-ws-word-pill ${doneColor ? 'done' : ''}`}
                style={doneColor ? { background: doneColor } : undefined}
              >
                {doneColor ? `✔ ${w[0]} (${w[1]})` : `${idx + 1}. ${w[1]} (${w[0].length} chữ)`}
              </div>
            );
          })}
        </div>
        {extraControls}
      </div>
    </div>
  );
}
