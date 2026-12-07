import React from 'react';
import { ENCHANTMENT_DEFS } from '../../data/gameData.js';

export default function EnchantmentDraftModal({
  modalData,
  enchantments = {},
  onPickEnchant,
  onClose
}) {
  const choices = modalData?.choices || [];
  const ownedList = Object.entries(enchantments).filter(([, lv]) => lv > 0);

  return (
    <div className="modal-backdrop open">
      <div className="rpg-modal" style={{ maxWidth: 680 }}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2>🔮 Chọn Phù Phép (1 trong 3)</h2>
        <div style={{ fontSize: 13, color: '#5c4b37' }}>
          Nguồn: <b>{modalData?.sourceLabel || 'Phần thưởng'}</b> — Chọn 1 Phù Phép để cường hóa vĩnh viễn lối đánh của bạn!
        </div>

        <div className="enchant-grid">
          {choices.map((item) => (
            <div key={item.id} className="enchant-card">
              <div className="enchant-tag">{item.tag}</div>
              <div style={{ fontSize: 34, lineHeight: 1.1 }}>{item.icon}</div>
              <b style={{ fontSize: 15, color: '#281609' }}>{item.name}</b>
              <div className="enchant-lv-pill">
                {item.currentLevel > 0
                  ? `Lv.${item.currentLevel} → Lv.${item.nextLevel}`
                  : `MỚI • Lv.1`}
              </div>
              <p className="enchant-desc">{item.desc}</p>
              <button
                type="button"
                className="rpg-action-btn gold"
                onClick={() => onPickEnchant(item.id, Boolean(modalData?.consumeTome))}
              >
                ✨ Khắc Phù Phép
              </button>
            </div>
          ))}
        </div>

        <div className="enchant-owned-bar">
          <b>📜 Build hiện tại:</b>{' '}
          {ownedList.length === 0 ? (
            <span>Chưa có phù phép nào</span>
          ) : (
            ownedList.map(([id, lv]) => {
              const def = ENCHANTMENT_DEFS[id];
              if (!def) return null;
              return (
                <span key={id} className="enchant-owned-chip">
                  {def.icon} {def.name} Lv.{lv}
                </span>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
