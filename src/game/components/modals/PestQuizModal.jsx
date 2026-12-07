import React from 'react';

export default function PestQuizModal({
  modalData,
  pesticideCount,
  onSolve,
  onWrongOption,
  onUsePesticide,
  onClose
}) {
  const { word, correct, options, isReviewMistake } = modalData;

  return (
    <div className="modal-backdrop open">
      <div className="rpg-modal" style={{ maxWidth: 480, textAlign: 'center' }}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 style={{ justifyContent: 'center', color: '#c0392b' }}>
          🐛 Bắt Sâu Bệnh Cứu Nông Sản!
        </h2>

        {isReviewMistake && (
          <div
            style={{
              background: '#fdebd0',
              color: '#b95008',
              border: '1px solid #e67e22',
              padding: '4px 10px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 800,
              marginBottom: 6
            }}
          >
            ⚠️ ÔN TẬP TỪ TỪNG LÀM SAI TRONG HANG ĐỘNG / MINI-GAME!
          </div>
        )}

        <p style={{ fontSize: 13, margin: '4px 0 10px' }}>
          Chọn đúng nghĩa tiếng Việt của từ vựng dưới đây để diệt sâu (+25 EXP) hoặc dùng Thuốc Trừ Sâu:
        </p>

        <div
          style={{
            background: '#281609',
            color: '#f1c40f',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 3,
            padding: 10,
            borderRadius: 8
          }}
        >
          {word}
        </div>

        <div className="quiz-options">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              className="quiz-opt-btn"
              onClick={() => {
                if (opt === correct) onSolve(isReviewMistake);
                else onWrongOption();
              }}
            >
              {opt}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            className="rpg-action-btn gold"
            disabled={pesticideCount <= 0}
            onClick={onUsePesticide}
          >
            🧪 Xịt Thuốc Trừ Sâu Sinh Học (Còn {pesticideCount})
          </button>
        </div>
      </div>
    </div>
  );
}
