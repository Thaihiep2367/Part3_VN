import React, { useState } from 'react';
import { CROP_DEFS, ENCHANTMENT_DEFS, FARM_BUFF_RECIPES } from '../../data/gameData.js';

export default function MarketModal({
  initialTab = 'seeds',
  gameState,
  onBuySeed,
  onSellCrop,
  onBuyTool,
  onCookFarmBuff,
  onOpenEnchant,
  onClose
}) {
  const [tab, setTab] = useState(initialTab);
  const ownedEnchants = Object.entries(gameState.enchantments || {}).filter(([, lv]) => lv > 0);

  const toolDefs = [
    {
      id: 'fert',
      icon: '✨',
      name: 'Phân Bón Vi Sinh',
      desc: `Đang có: ${gameState.fertilizer} gói (Chín thần tốc +60s)`,
      cost: 30
    },
    {
      id: 'pest',
      icon: '🧪',
      name: 'Thuốc Trừ Sâu Sinh Học',
      desc: `Đang có: ${gameState.pesticide} bình (Diệt sâu lập tức)`,
      cost: 20
    },
    {
      id: 'scarecrow',
      icon: '🌾',
      name: 'Bù Nhìn Rơm Sơ Cua',
      desc: `Giáp cộng thêm: +${gameState.scarecrowCharges} HP khi đấu Boss Bí Ngô`,
      cost: 80
    }
  ];

  return (
    <div className="modal-backdrop open">
      <div className="rpg-modal" style={{ maxWidth: 680 }}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2>🏪 Chợ Quê &amp; Bếp Buff 2.5D</h2>
        <div style={{ fontSize: 13, color: '#5c4b37' }}>
          Trồng nông sản thường &amp; hạt hiếm Hang Động để bán lấy Vàng hoặc chế biến Buff chiến đấu! (Vàng:{' '}
          <b>{gameState.gold} 🪙</b>)
        </div>

        <div className="market-tabs-row">
          <button
            type="button"
            className={`market-tab-btn ${tab === 'seeds' ? 'active' : ''}`}
            onClick={() => setTab('seeds')}
          >
            🌱 Hạt Giống &amp; Thu Mua (7 Cây)
          </button>
          <button
            type="button"
            className={`market-tab-btn ${tab === 'tools' ? 'active' : ''}`}
            onClick={() => setTab('tools')}
          >
            🧪 Vật Phẩm Hỗ Trợ
          </button>
          <button
            type="button"
            className={`market-tab-btn ${tab === 'kitchen' ? 'active' : ''}`}
            onClick={() => setTab('kitchen')}
          >
            🍲 Bếp Buff Hang Động
          </button>
        </div>

        {tab === 'kitchen' ? (
          <>
            <div className="shop-grid">
              {FARM_BUFF_RECIPES.map((rec) => {
                const active = Boolean(gameState.farmBuffs?.[rec.buffKey]);
                const canCook = Object.entries(rec.cost).every(
                  ([k, qty]) => (gameState.cropsBag?.[k] || 0) >= qty
                );
                const costText = Object.entries(rec.cost)
                  .map(([k, qty]) => `${qty} ${CROP_DEFS[k]?.icon || ''} (có ${gameState.cropsBag?.[k] || 0})`)
                  .join(' + ');

                return (
                  <div
                    key={rec.id}
                    className={`shop-card ${rec.rare ? 'rare-card' : ''}`}
                  >
                    <div style={{ fontSize: 28 }}>{rec.icon}</div>
                    <b>{rec.name}</b>
                    <small>{rec.desc}</small>
                    <small style={{ color: '#8e44ad', fontWeight: 700 }}>Cần: {costText}</small>
                    <button
                      type="button"
                      className={`rpg-action-btn ${active ? '' : 'gold'}`}
                      disabled={active || !canCook}
                      onClick={() => onCookFarmBuff?.(rec.id)}
                    >
                      {active ? '✅ Đã Kích Hoạt' : '🍲 Chế Biến Buff'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="enchant-owned-bar" style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span>
                  <b>🔮 Phù Phép đang trang bị ({ownedEnchants.length}):</b>{' '}
                  {ownedEnchants.length === 0 ? 'Chưa có — mở Rương Hang hoặc học từ!' : null}
                </span>
                <button
                  type="button"
                  className="rpg-action-btn gold"
                  style={{ marginTop: 0, padding: '5px 10px' }}
                  onClick={() => {
                    onClose();
                    onOpenEnchant?.();
                  }}
                >
                  📖 Rèn Phù Phép ({gameState.enchantTomes || 0} Sách)
                </button>
              </div>
              {ownedEnchants.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {ownedEnchants.map(([id, lv]) => {
                    const def = ENCHANTMENT_DEFS[id];
                    if (!def) return null;
                    return (
                      <span key={id} className="enchant-owned-chip" title={def.desc(lv)}>
                        {def.icon} {def.name} Lv.{lv}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="shop-grid">
            {tab === 'seeds'
              ? Object.entries(CROP_DEFS).map(([key, def]) => {
                  const haveSeed = gameState.seeds?.[key] || 0;
                  const haveCrop = gameState.cropsBag?.[key] || 0;
                  return (
                    <div key={key} className={`shop-card ${def.rare ? 'rare-card' : ''}`}>
                      <div style={{ fontSize: 28 }}>{def.icon}</div>
                      <b>
                        {def.name} ({def.hp} HP)
                      </b>
                      <small>
                        Hạt kho: <b>{haveSeed}</b> • Quả kho: <b>{haveCrop}</b>
                      </small>
                      {def.rare ? (
                        <small style={{ color: '#8e44ad', fontWeight: 700, padding: '5px 0' }}>
                          ✨ Chỉ rớt trong Hang Động
                        </small>
                      ) : (
                        <button
                          type="button"
                          className="rpg-action-btn gold"
                          onClick={() => onBuySeed(key)}
                        >
                          Mua Hạt ({def.buyCost} 🪙)
                        </button>
                      )}
                      <button
                        type="button"
                        className="rpg-action-btn"
                        style={{ marginTop: 4 }}
                        onClick={() => onSellCrop(key)}
                      >
                        Bán Quả (+{def.sellGold} 🪙)
                      </button>
                    </div>
                  );
                })
              : toolDefs.map((td) => (
                  <div key={td.id} className="shop-card">
                    <div style={{ fontSize: 28 }}>{td.icon}</div>
                    <b>{td.name}</b>
                    <small>{td.desc}</small>
                    <button
                      type="button"
                      className="rpg-action-btn gold"
                      onClick={() => onBuyTool(td.id)}
                    >
                      Mua ({td.cost} 🪙)
                    </button>
                  </div>
                ))}
          </div>
        )}
      </div>
    </div>
  );
}
