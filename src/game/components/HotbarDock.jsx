import React from 'react';
import { CROP_DEFS, HOTBAR_ITEMS } from '../data/gameData.js';
import { BattlefieldConfig } from '../data/battlefieldConfig.js';

export default function HotbarDock({
  gameState,
  onSelectSlot,
  onUseArtifact,
  onTriggerDodge,
  onTogglePlayRanger,
  onOpenBattleCharge
}) {
  const inBattle = gameState.sceneMode === 'battlefield';
  const bc = gameState.battleCombat || {};
  const souls = gameState.souls ?? 0;
  const maxSouls = gameState.maxSouls || 100;
  const soulPct = Math.max(0, Math.min(100, (souls / maxSouls) * 100));
  const artifacts =
    bc.artifacts ||
    BattlefieldConfig.ARTIFACTS.map((a) => ({
      id: a.id,
      keyNum: a.keyNum,
      icon: a.icon,
      name: a.name,
      cost: a.cost,
      cd: 0,
      maxCd: a.cooldown,
      canAfford: souls >= a.cost,
      activeTimer: 0
    }));
  const dodgeCd = bc.dodgeCd || 0;
  const dodgeReady = dodgeCd <= 0;
  const isRanger = Boolean(gameState.controllingRanger);

  return (
    <section className="hotbar-dock">
      <div className="controls-hint">
        {inBattle ? (
          <>
            <kbd>WASD</kbd> Di chuyển • <kbd>Click Trái</kbd> / <kbd>J</kbd> Đánh •{' '}
            <kbd>Space</kbd> / <kbd>Chuột Phải</kbd> Lăn Né • <kbd>1–3</kbd> Cổ Vật •{' '}
            <kbd>Q</kbd> Đổi Tướng • <kbd>G</kbd> Tiếp tế • <kbd>E</kbd> Mở Rương
          </>
        ) : (
          <>
            <kbd>WASD</kbd> Di chuyển • <kbd>Shift</kbd> Chạy • <kbd>Space</kbd> Nhảy 3D •{' '}
            <kbd>E</kbd> Tương tác • <kbd>G</kbd> Mini-Games • <kbd>Chuột Phải</kbd> Xoay 360°
          </>
        )}
      </div>

      {inBattle ? (
        <div className="battle-action-dock">
          <div className="soul-meter" title="Linh Hồn Từ Vựng: Sạc khi đánh quái, hạ quái, thu hoạch và học từ">
            <div className="soul-meter-head">
              <span>✨ Linh Hồn</span>
              <b>
                {souls}/{maxSouls}
              </b>
            </div>
            <div className="soul-bar-track">
              <div className="soul-bar-fill" style={{ width: `${soulPct}%` }} />
            </div>
          </div>

          <div className="battle-slots-row">
            {artifacts.map((art, idx) => {
              const onCd = art.cd > 0;
              const activeBuff = art.activeTimer > 0;
              return (
                <button
                  key={art.id}
                  type="button"
                  className={`artifact-slot ${activeBuff ? 'active-buff' : ''} ${!art.canAfford && !onCd ? 'no-souls' : ''}`}
                  onClick={() => onUseArtifact?.(idx)}
                  title={`${art.name} (Phím ${art.keyNum}) — Cần ${art.cost} Linh Hồn`}
                >
                  <span className="hb-key">{art.keyNum}</span>
                  <span className="hb-icon">{art.icon}</span>
                  <span className="hb-label">{art.name}</span>
                  <span className="art-cost">{activeBuff ? `${art.activeTimer.toFixed(1)}s` : `${art.cost}✨`}</span>
                  {onCd && <span className="cd-overlay">{art.cd.toFixed(1)}s</span>}
                </button>
              );
            })}

            <button
              type="button"
              className={`artifact-slot dodge-slot ${bc.dodging ? 'active-buff' : ''}`}
              onClick={() => onTriggerDodge?.()}
              title="Lăn né (Space / K / Chuột Phải) — Bất tử 0.3s + cường hóa đòn kế tiếp"
            >
              <span className="hb-key">SPC</span>
              <span className="hb-icon">💨</span>
              <span className="hb-label">Lăn Né</span>
              <span className="art-cost">{dodgeReady ? 'Sẵn sàng' : `${dodgeCd.toFixed(1)}s`}</span>
              {!dodgeReady && <span className="cd-overlay">{dodgeCd.toFixed(1)}s</span>}
            </button>

            <button
              type="button"
              className={`artifact-slot role-slot ${bc.postRollReady ? 'post-roll-ready' : ''}`}
              onClick={() => onTogglePlayRanger?.()}
              title="Đổi vai trò chiến đấu (Phím Q): Nông Dân (Combo 3 nhịp) ↔ Xạ Thủ (Cung + Trickbow)"
            >
              <span className="hb-key">Q</span>
              <span className="hb-icon">{isRanger ? '🏹' : '🔱'}</span>
              <span className="hb-label">{isRanger ? 'Xạ Thủ' : `Combo ${(bc.comboStep || 0) + 1}/3`}</span>
              <span className="art-cost">
                {bc.postRollReady ? (isRanger ? 'TRICKBOW' : 'ĐỘNG NĂNG') : 'Đổi Tướng'}
              </span>
            </button>

            <button
              type="button"
              className="artifact-slot"
              onClick={() => onOpenBattleCharge?.()}
              title="Mở nhanh 6 Game Từ Vựng [G] để nạp Linh Hồn + hồi HP rồi quay lại trận"
            >
              <span className="hb-key">G</span>
              <span className="hb-icon">⚡</span>
              <span className="hb-label">Tiếp Tế</span>
              <span className="art-cost">+HP &amp; ✨</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="hotbar-slots">
          {HOTBAR_ITEMS.map((item, idx) => {
            let qty = '∞';
            if (CROP_DEFS[item.key]) qty = gameState.seeds?.[item.key] || 0;
            else if (item.key === 'fertilizer') qty = gameState.fertilizer;
            else if (item.key === 'pesticide') qty = gameState.pesticide;

            return (
              <button
                key={item.key}
                type="button"
                className={`hb-slot ${gameState.selectedHotbar === idx ? 'selected' : ''} ${item.rare ? 'rare-slot' : ''}`}
                onClick={() => onSelectSlot(idx)}
                title={item.rare ? `${item.label} (Rớt từ Hang Động)` : item.label}
              >
                <span className="hb-key">{idx === 9 ? '0' : idx + 1}</span>
                <span className="hb-icon">{item.icon}</span>
                <span className="hb-label">{item.label}</span>
                <span className="hb-qty">{qty}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
