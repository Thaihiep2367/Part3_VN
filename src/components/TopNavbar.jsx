import React, { useState, useRef, useEffect } from 'react';

export default function TopNavbar({
  t,
  lang,
  onChangeLang,
  onQuickAction,
  lightingMode = 'day',
  activeSection,
  onNavigateSection
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleZoneJump = (zone) => {
    setMenuOpen(false);
    onNavigateSection('sec-game');
    onQuickAction('teleport', zone);
  };

  return (
    <nav className="navbar fixed-top bg-dark" aria-label="Main Portal Navigation">
      <div className="navbar-inner">
        <a
          href="#sec-game"
          className="navbar-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('sec-game');
          }}
        >
          <span aria-hidden="true">🌾</span>
          <span>{t.brand}</span>
          <span className="navbar-brand-badge">{t.badge}</span>
        </a>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label="Toggle Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`navbar-collapse ${menuOpen ? 'open' : ''}`}>
          <div className="navbar-links">
            <button
              type="button"
              className={`nav-link-btn ${activeSection === 'sec-game' ? 'active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                onNavigateSection('sec-game');
              }}
            >
              🎮 {t.world}
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => handleZoneJump('farm')}
            >
              🌱 {t.farm}
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => handleZoneJump('market')}
            >
              🏪 {t.market}
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => handleZoneJump('bridge')}
            >
              🌉 {t.bridge}
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => handleZoneJump('cave')}
            >
              👑 {t.cave}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeSection === 'sec-minigames' ? 'active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                onNavigateSection('sec-minigames');
              }}
            >
              🎯 {t.minigames}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeSection === 'sec-gallery' ? 'active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                onNavigateSection('sec-gallery');
              }}
            >
              🧭 {t.gallery}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeSection === 'sec-guide' ? 'active' : ''}`}
              onClick={() => {
                setMenuOpen(false);
                onNavigateSection('sec-guide');
              }}
            >
              📖 {t.guide}
            </button>
          </div>

          <div className="navbar-actions">
            {/* Quick Day / Sunset / Night switcher synced with world25d */}
            <div className="nav-env-group" role="group" aria-label="Lighting Mode">
              {[
                { key: 'day', icon: '☀️', title: 'Day' },
                { key: 'sunset', icon: '🌅', title: 'Sunset' },
                { key: 'night', icon: '🌙', title: 'Night' }
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  title={m.title}
                  className={`nav-env-btn ${lightingMode === m.key ? 'active' : ''}`}
                  onClick={() => onQuickAction('setLighting', m.key)}
                >
                  {m.icon}
                </button>
              ))}
            </div>

            {/* VI / EN Language Dropdown */}
            <div className="lang-switcher" ref={dropdownRef}>
              <button
                type="button"
                className="lang-btn"
                aria-expanded={langDropdownOpen}
                onClick={() => setLangDropdownOpen((v) => !v)}
              >
                <span>{t.langLabel}</span>
                <span aria-hidden="true">▾</span>
              </button>

              {langDropdownOpen && (
                <div className="lang-menu" role="menu">
                  <button
                    type="button"
                    className={lang === 'vi' ? 'selected' : ''}
                    onClick={() => {
                      onChangeLang('vi');
                      setLangDropdownOpen(false);
                    }}
                  >
                    <span>🇻🇳 Tiếng Việt</span>
                    {lang === 'vi' && <span>✓</span>}
                  </button>
                  <button
                    type="button"
                    className={lang === 'en' ? 'selected' : ''}
                    onClick={() => {
                      onChangeLang('en');
                      setLangDropdownOpen(false);
                    }}
                  >
                    <span>🇬🇧 English</span>
                    {lang === 'en' && <span>✓</span>}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
