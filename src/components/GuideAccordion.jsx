import React, { useState } from 'react';

export default function GuideAccordion({ t }) {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section id="sec-guide" className="portal-section-lg" aria-labelledby="guide-h2">
      <div className="section-title-bar">
        <h2 id="guide-h2">📖 {t.heading}</h2>
      </div>

      <div className="accordion">
        {t.items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className={`accordion-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="accordion-header-btn"
                aria-expanded={isOpen}
                onClick={() => toggleItem(idx)}
              >
                <span>{item.q}</span>
                <span className="accordion-chevron" aria-hidden="true">
                  ▼
                </span>
              </button>
              {isOpen && (
                <div className="accordion-body">
                  <ul>
                    {item.a.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
