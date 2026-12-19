import React, { useState } from 'react';
import { LogoIcon, MenuIcon, CloseIcon } from './Icons.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Dashboard' },
  { id: 'browse', label: 'Browse Items' },
  { id: 'report-lost', label: 'Report Lost' },
  { id: 'report-found', label: 'Report Found' },
];

export default function Navbar({ activeView, onNavigate, itemCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (viewId) => {
    onNavigate(viewId);
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => handleSelect('home')}
          aria-label="CampusConnect Home"
        >
          <span className="brand-mark">
            <LogoIcon className="brand-svg" />
          </span>
          <span className="brand-text">
            <span className="brand-name">CampusConnect</span>
            <span className="brand-subtitle">Lost &amp; Found Portal</span>
          </span>
        </button>

        <nav className="nav-desktop" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
                {item.id === 'browse' && (
                  <span className="nav-count" aria-label={`${itemCount} reported items`}>
                    {itemCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <CloseIcon className="icon-md" /> : <MenuIcon className="icon-md" />}
        </button>
      </div>

      {mobileOpen && (
        <nav id="mobile-navigation" className="nav-mobile" aria-label="Mobile navigation">
          <div className="container nav-mobile-inner">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-mobile-link ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {item.id === 'browse' && <span className="nav-count">{itemCount}</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
