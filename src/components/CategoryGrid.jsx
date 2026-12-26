import { useStore } from '../context/StoreContext.jsx';
import { DEFAULT_CATEGORIES } from '../data/catalog.js';
import { IMG } from '../data/images.js';
import SpotlightCard from './reactbits/SpotlightCard.jsx';

export default function CategoryGrid() {
  const { lang, t, scopedProducts, sectionCategories, activeCat, setActiveCat, getImgSrc } = useStore();

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-heading">{t('catHeading')}</h2>
        <div className="cat-cards" id="catBubbles" role="list">
          {sectionCategories.map(cat => {
            const sample = cat === 'All' ? null : scopedProducts.find(p => p.category === cat);
            const defaultMeta = cat === 'All' ? null : DEFAULT_CATEGORIES.find(c => c.name === cat);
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
                theme="light"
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
                  onClick={() => setActiveCat(cat)}
                >
                  {thumbSrc ? (
                    <div className="cat-card-img">
                      <img src={thumbSrc} alt={cat} />
                    </div>
                  ) : (
                    <div className="cat-card-img cat-card-all">{lang === 'hi' ? 'सभी' : 'ALL'}</div>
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
