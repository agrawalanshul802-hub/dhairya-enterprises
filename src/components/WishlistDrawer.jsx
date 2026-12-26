import { useStore } from '../context/StoreContext.jsx';

export default function WishlistDrawer() {
  const {
    wishOpen,
    wishlist,
    getItem,
    getImgSrc,
    toggleWishlist,
    addToCart,
    enquireItem,
    closeAllOverlays,
    t
  } = useStore();

  const savedProducts = wishlist.map(id => getItem(id)).filter(Boolean);

  return (
    <>
      {wishOpen && <div className="backdrop drawer-backdrop" onClick={closeAllOverlays} />}
      <aside
        className={`drawer${wishOpen ? ' open' : ''}`}
        id="wishDrawer"
        aria-label="Wishlist"
        aria-hidden={!wishOpen}
      >
        <div className="drawer-head">
          <h2>{t('savedItems')}</h2>
          <button
            className="close-btn"
            type="button"
            id="closeWish"
            aria-label="Close"
            onClick={closeAllOverlays}
          >
            &times;
          </button>
        </div>

        <div className="drawer-body" id="wishLines">
          {savedProducts.length === 0 ? (
            <div className="drawer-empty">Tap the heart on any item to save it for later.</div>
          ) : (
            savedProducts.map(item => {
              const priceText = item.price
                ? `₹${item.price}`
                : item.fromPrice
                  ? `From ₹${item.fromPrice}`
                  : t('priceOnEnquiry');

              return (
                <div className="drawer-item" key={item.id}>
                  <img src={getImgSrc(item)} alt={item.name} />
                  <div>
                    <h4>{item.name}</h4>
                    <div className="drawer-item-meta">
                      {priceText} &middot; {item.category}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {item.price && item.inStock ? (
                        <button
                          type="button"
                          className="btn btn-pink"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => addToCart(item.id)}
                        >
                          {t('addToCart')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-dark"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => enquireItem(item.id)}
                        >
                          Enquire
                        </button>
                      )}
                      <button
                        type="button"
                        className="remove-link"
                        onClick={() => toggleWishlist(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
