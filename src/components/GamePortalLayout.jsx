import React from 'react';

/**
 * Bố cục 2 cột chuẩn khung narutovsbleach.com (col-md-8 + col-md-4 sticky),
 * loại bỏ hoàn toàn các vùng quảng cáo (AdSense).
 */
export default function GamePortalLayout({ mainColumn, sideColumn }) {
  return (
    <main id="sec-game" className="container game-container">
      <div className="portal-main-row">
        <div className="portal-col-main">{mainColumn}</div>
        <aside className="portal-col-side" aria-label="Quick Teleport Sidebar">
          {sideColumn}
        </aside>
      </div>
    </main>
  );
}
