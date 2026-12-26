import { useStore } from '../context/StoreContext.jsx';
import { DEFAULT_CATEGORIES } from '../data/catalog.js';
import { IMG } from '../data/images.js';
import { useTheme } from '../utils/theme.js';
import SpotlightCard from './reactbits/SpotlightCard.jsx';

export default function CategoryGrid() {
  const { lang, t, scopedProducts, sectionCategories, activeCat, setActiveCat, getImgSrc } = useStore();
  const { theme } = useTheme();
  const displayCats = sectionCategories.filter(cat => cat !== 'All');

  return (
    <section className="section" id="categories">
      <div className="container">
        <div className="cat-section-head">
          <h2 className="section-heading">{t('catHeading')}</h2>
          <button
            type="button"
            className={`cat-all-link${activeCat === 'All' ? ' active' : ''}`}
            onClick={() => setActiveCat('All')}
          >
            {lang === 'hi' ? 'सभी देखें' : 'View all'}
          </button>
        </div>

        <div className="cat-cards" id="catBubbles" role="list">
          {displayCats.map(cat => {
            const sample = scopedProducts.find(p => p.category === cat);
            const defaultMeta = DEFAULT_CATEGORIES.find(c => c.name === cat);
            const thumbSrc = defaultMeta?.image
              ? defaultMeta.image
              : sample
                ? getImgSrc(sample)
                : defaultMeta
                  ? IMG[defaultMeta.imgIdx]
                  : null;
            const isActive = cat === activeCat;

            return (
              <SpotlightCard
                key={cat}
                className={`cat-card${isActive ? ' active' : ''}`}
                theme={theme}
                spotlightColor="#a88346"
                intensity={0.08}
                borderGlow={0.25}
                grain={0}
                role="listitem"
              >
                <button
                  type="button"
                  className="cat-card-btn"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveCat(cat);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {thumbSrc ? (
                    <div className="cat-card-img">
                      <img src={thumbSrc} alt={cat} />
                    </div>
                  ) : (
                    <div className="cat-card-img cat-card-all">{cat}</div>
                  )}
                  <span className="cat-card-label">{cat}</span>
                </button>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
