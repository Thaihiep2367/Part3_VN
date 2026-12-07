import React from 'react';

export default function RangerModal({
  rangerFollowing,
  onToggleFollow,
  onTogglePlayRanger,
  onClose
}) {
  return (
    <div className="modal-backdrop open">
      <div className="rpg-modal" style={{ maxWidth: 480 }}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2>
          🏹 Xạ Thủ Rừng Xanh (<code>Model/image.png</code>)
        </h2>
        <p style={{ fontSize: 13, lineHeight: 1.55 }}>
          &ldquo;Chào Nông Dân! Lũ quái vật nông sản đột biến đang tụ tập quanh Cổng Hang Động phía Đông Bắc. Cậu muốn tôi đi theo bắn tên yểm trợ (+1 sát thương từ vựng) hay muốn trực tiếp điều khiển tôi?&rdquo;
        </p>
        <div
          style={{
            background: '#efe0bc',
            padding: '8px 10px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 700,
            marginBottom: 12
          }}
        >
          {rangerFollowing
            ? 'Trạng thái: Đang đi theo hộ tống Nông Dân (+1 sát thương bắn tên hỗ trợ!)'
            : 'Trạng thái: Đang đứng canh gác lối lên Hang Động.'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="rpg-action-btn" onClick={onToggleFollow}>
            🤝 Bật / Tắt Hộ Tống Theo Sau
          </button>
          <button
            type="button"
            className="rpg-action-btn gold"
            onClick={() => {
              onTogglePlayRanger();
              onClose();
            }}
          >
            🏹 Đổi Sang Điều Khiển Xạ Thủ
          </button>
        </div>
      </div>
    </div>
  );
}
