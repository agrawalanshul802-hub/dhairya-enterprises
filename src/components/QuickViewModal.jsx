import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { SECTION_LABELS } from '../data/catalog.js';
import { getPhoneForItem, openWhatsApp } from '../utils/export.js';

export default function QuickViewModal() {
  const {
    quickViewId,
    getItem,
    getImgSrc,
    wishlist,
    toggleWishlist,
    addToCart,
    enquireItem,
    closeAllOverlays,
    showToast,
    settings,
    t
  } = useStore();

  const item = quickViewId ? getItem(quickViewId) : null;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    setActivePhotoIdx(0);
    if (!item || !Array.isArray(item.variants) || item.variants.length === 0) {
      setSelectedIdx(0);
      return;
    }
    const matchIdx = item.variants.findIndex(v => v.price === item.price);
    setSelectedIdx(matchIdx >= 0 ? matchIdx : 0);
  }, [quickViewId, item]);

  if (!item) return null;

  const gallery = [
    getImgSrc(item),
    ...(Array.isArray(item.extraImages) ? item.extraImages.filter(Boolean) : [])
  ];
  const mainPhoto = gallery[activePhotoIdx] || gallery[0];

  const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;
  const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;
  const activeVariant = hasVariants ? item.variants[selectedIdx] || item.variants[0] : null;
  const selectedVariantLabel = activeVariant ? activeVariant.label : '';
  const finalPrice = activeVariant && activeVariant.price ? activeVariant.price : item.price;

  let priceDisplay;
  if (finalPrice > 0) {
    priceDisplay = `₹${finalPrice}`;
  } else if (item.fromPrice > 0) {
    priceDisplay = `Starting from ₹${item.fromPrice}`;
  } else {
    priceDisplay = t('priceOnEnquiry');
  }

  const isSaved = wishlist.includes(item.id);

  const handleAdd = () => {
    addToCart(item.id, selectedVariantLabel, finalPrice);
    closeAllOverlays();
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}?item=${encodeURIComponent(item.id)}`;
    const shareText = `${item.name} — ${settings.brandName}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: shareText, text: shareText, url });
        return;
      } catch {
        // Fall through silently on AbortError or unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast('Product link copied!');
    } catch {
      openWhatsApp(getPhoneForItem(item, settings), `${shareText}\n${url}`);
    }
  };

  return (
    <>
      <div className="backdrop" onClick={closeAllOverlays} />
      <div
        className="modal"
        id="productModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
      >
        <div className="modal-card qv-grid" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            className="close-btn modal-close"
            id="closeModal"
            aria-label="Close"
            onClick={closeAllOverlays}
          >
            &times;
          </button>

          <div className="modal-media" style={{ flexDirection: 'column', gap: '12px' }}>
            <img id="modalImg" src={mainPhoto} alt={item.name} />
            {gallery.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {gallery.map((src, idx) => (
                  <button
                    key={`${src.slice(0, 24)}-${idx}`}
                    type="button"
                    aria-label={`View photo ${idx + 1}`}
                    onClick={() => setActivePhotoIdx(idx)}
                    style={{
                      padding: 0,
                      width: '52px',
                      height: '52px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      border: idx === activePhotoIdx ? '2px solid var(--pink)' : '1px solid var(--border)',
                      background: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="modal-body">
            <div className="modal-meta">
              <span className={`store-tag ${meta.tagClass}`} id="modalStoreTag">
                {meta.label}
              </span>
              <span className="product-cat" id="modalCat">
                {item.category}
              </span>
            </div>

            <h2 id="modalTitle">{item.name}</h2>
            <div className="modal-price" id="modalPrice">
              {priceDisplay}
            </div>
            <p className="modal-desc" id="modalDesc">
              {item.desc || ''}
            </p>

            {hasVariants && (
              <div className="variant-group" id="variantGroup">
                <span className="variant-label" id="variantLabel">
                  {item.variantLabel || 'Select option'}
                </span>
                <div className="variant-options variant-chips" id="variantOptions">
                  {item.variants.map((v, idx) => (
                    <button
                      key={v.label}
                      type="button"
                      className={`variant-btn${idx === selectedIdx ? ' active' : ''}`}
                      onClick={() => setSelectedIdx(idx)}
                    >
                      {v.label}
                      {v.price ? ` · ₹${v.price}` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="moq-note" id="modalMoq">
              {item.moq || 'Delivery all over India. Contact us on WhatsApp for bulk rates.'}
            </p>

            <div className="modal-actions" id="modalActions">
              {item.inStock && finalPrice > 0 ? (
                <button
                  type="button"
                  className="btn btn-pink btn-block"
                  id="modalAddBtn"
                  onClick={handleAdd}
                >
                  {t('addToCart')} — ₹{finalPrice}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-pink btn-block"
                  id="modalEnqBtn"
                  onClick={() => enquireItem(item.id, selectedVariantLabel)}
                >
                  {t('enquireWa')}
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline-dark btn-block"
                onClick={() => toggleWishlist(item.id)}
              >
                {isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
              </button>

              <button
                type="button"
                className="btn btn-outline-dark btn-block"
                id="qvShare"
                onClick={handleShare}
              >
                SHARE PRODUCT LINK
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
