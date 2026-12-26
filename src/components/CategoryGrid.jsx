import { useStore } from '../context/StoreContext.jsx';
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
            const isActive = cat === activeCat;

            return (
              <SpotlightCard
                key={cat}
                className={`cat-card${isActive ? ' active' : ''}`}
                theme="light"
                spotlightColor="#ff3f6c"
                intensity={0.12}
                borderGlow={0.45}
                grain={0}
                role="listitem"
              >
                <button
                  type="button"
                  className="cat-card-btn"
                  aria-pressed={isActive}
                  onClick={() => setActiveCat(cat)}
                >
                  {sample ? (
                    <div className="cat-card-img">
                      <img src={getImgSrc(sample)} alt={cat} />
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
