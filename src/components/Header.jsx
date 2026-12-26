import { useRef } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_TABS = [
  { key: 'tabAll', section: 'all', jumpCat: '' },
  { key: 'tabHome', section: 'furnishing', jumpCat: '' },
  { key: 'tabEvents', section: 'events', jumpCat: '' },
  { key: 'tabUniforms', section: 'events', jumpCat: 'Uniforms' },
  { key: 'tabTech', section: 'tech', jumpCat: '' }
];

export default function Header() {
  const {
    t,
    activeSection,
    activeCat,
    setActiveSection,
    searchQuery,
    setSearchQuery,
    wishlist,
    cartCount,
    openWish,
    openCart
  } = useStore();
  const searchRef = useRef(null);

  const handleTabClick = (section, jumpCat) => {
    setActiveSection(section, jumpCat || 'All');
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="site-header" id="top">
      <div className="container header-inner">
        <a
          className="brand"
          href="#top"
          aria-label="Dhairya Enterprises home"
          onClick={e => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <img
            className="brand-logo-img"
            src="/logo-de.jpg"
            alt=""
            aria-hidden="true"
          />
          <span className="brand-text">
            <strong>DHAIRYA</strong>
            <small>
              <span className="devanagari">धैर्य</span> Enterprises
            </small>
          </span>
        </a>

        <nav className="main-nav" role="tablist" aria-label="Store sections">
          {NAV_TABS.map(tab => {
            const isCatTab = Boolean(tab.jumpCat);
            const isActive = isCatTab
              ? activeCat === tab.jumpCat
              : activeCat !== 'Uniforms' && tab.section === activeSection;

            return (
              <button
                key={tab.key}
                type="button"
                className={`nav-tab${isActive ? ' active' : ''}`}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabClick(tab.section, tab.jumpCat)}
              >
                {t(tab.key)}
              </button>
            );
          })}
        </nav>

        <label className="search-wrap" aria-label="Search products">
          <svg
            className="icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={searchRef}
            id="q"
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('searchPh')}
            autoComplete="off"
          />
          <button
            type="button"
            id="clearSearch"
            className="clear-btn"
            aria-label="Clear search"
            hidden={!searchQuery}
            onClick={() => {
              setSearchQuery('');
              searchRef.current?.focus();
            }}
          >
            <span className="clear-btn-circle" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </span>
          </button>
        </label>

        <div className="header-actions">
          <ThemeToggle />
          <button
            className="hdr-action"
            id="openWishlist"
            type="button"
            aria-label="Open wishlist"
            onClick={openWish}
          >
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M12 20.5s-7.5-4.6-9.5-9.2A5.3 5.3 0 0 1 12 6.8a5.3 5.3 0 0 1 9.5 4.5c-2 4.6-9.5 9.2-9.5 9.2z" />
            </svg>
            <span>{t('savedLabel')}</span>
            <span className="hdr-badge" id="wishCount">
              {wishlist.length}
            </span>
          </button>

          <button
            className="hdr-action"
            id="openCart"
            type="button"
            aria-label="Open bag"
            onClick={openCart}
          >
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M5 8h14l-1.2 12H6.2z" />
              <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
            </svg>
            <span>{t('cartLabel')}</span>
            <span className="hdr-badge hdr-badge-pink" id="cartCount">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
