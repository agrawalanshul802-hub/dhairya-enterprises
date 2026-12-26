import { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { buildOrderQuoteText, buildOrderWhatsAppText, openWhatsApp } from '../utils/export.js';

export default function CartDrawer() {
  const {
    cartOpen,
    cartEntries,
    cartTotal,
    getItem,
    getImgSrc,
    updateCartQty,
    removeCartItem,
    closeAllOverlays,
    settings,
    logLead,
    showToast,
    t
  } = useStore();

  const [who, setWho] = useState('');
  const [cphone, setCphone] = useState('');
  const [addr, setAddr] = useState('');
  const [msg, setMsg] = useState('');

  const handlePlaceOrder = () => {
    const cleanWho = who.trim();
    const cleanPhone = cphone.replace(/\D/g, '');
    const cleanAddr = addr.trim();

    if (!cartEntries.length || !cleanWho || !cleanAddr || cleanPhone.length < 10) {
      setMsg('Please add a product, your name, 10-digit WhatsApp number, and delivery address.');
      return;
    }

    const text = buildOrderWhatsAppText({
      brandName: settings.brandName,
      entries: cartEntries,
      getItem,
      who: cleanWho,
      phone: cleanPhone,
      addr: cleanAddr
    });

    logLead('Cart Order', text, {
      customerName: cleanWho,
      customerPhone: cleanPhone,
      address: cleanAddr,
      estimatedTotal: cartTotal
    });
    setMsg('');
    openWhatsApp(settings.phone, text);
  };

  const handleCopyQuote = async () => {
    if (!cartEntries.length) {
      setMsg('Add a product to your bag first.');
      return;
    }

    const quote = buildOrderQuoteText({
      brandName: settings.brandName,
      phone: settings.phone,
      entries: cartEntries,
      getItem
    });

    try {
      await navigator.clipboard.writeText(quote);
      setMsg('');
      showToast('Order quote copied!');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = quote;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(ta);
        if (copied) {
          setMsg('');
          showToast('Order quote copied!');
          return;
        }
      } catch {
        // ignore fallback failure
      }
      setMsg('Could not copy automatically — please use WhatsApp order.');
    }
  };

  return (
    <>
      {cartOpen && <div className="backdrop drawer-backdrop" onClick={closeAllOverlays} />}
      <aside
        className={`drawer${cartOpen ? ' open' : ''}`}
        id="cartDrawer"
        aria-label="Shopping bag"
        aria-hidden={!cartOpen}
        inert={!cartOpen}
      >
        <div className="drawer-head">
          <h2>{t('yourCart')}</h2>
          <button
            className="close-btn"
            type="button"
            id="closeCart"
            aria-label="Close bag"
            onClick={closeAllOverlays}
          >
            &times;
          </button>
        </div>

        <div className="drawer-body" id="cartLines">
          {cartEntries.length === 0 ? (
            <div className="drawer-empty">
              Your bag is empty. Add items from the catalogue to order on WhatsApp.
            </div>
          ) : (
            cartEntries.map(entry => {
              const item = getItem(entry.id);
              if (!item) return null;
              const lineTotal = entry.price * entry.qty;
              return (
                <div className="drawer-item" key={entry.key}>
                  <img src={getImgSrc(item)} alt={item.name} />
                  <div>
                    <h4>
                      {item.name}
                      {entry.variant ? (
                        <small style={{ color: 'var(--muted)', fontWeight: 600 }}>
                          {' '}
                          ({entry.variant})
                        </small>
                      ) : null}
                    </h4>
                    <div className="drawer-item-meta">
                      ₹{entry.price} each &middot; <strong>₹{lineTotal}</strong>
                    </div>
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(entry.key, -1)}
                      >
                        -
                      </button>
                      <span className="qty-val">{entry.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(entry.key, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="remove-link"
                        onClick={() => removeCartItem(entry.key)}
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

        <div className="drawer-foot">
          <div className="cart-summary">
            <span>{t('totalLabel')}</span>
            <strong id="cartTotal">₹{cartTotal}</strong>
          </div>
          <p className="shipping-note">{t('shippingNote')}</p>

          <div className="checkout-fields">
            <input
              id="who"
              type="text"
              aria-label="Your name"
              placeholder="Your Name *"
              value={who}
              onChange={e => setWho(e.target.value)}
            />
            <input
              id="cphone"
              type="tel"
              inputMode="numeric"
              aria-label="WhatsApp number (10 digits)"
              required
              placeholder="WhatsApp Number (10 digits) *"
              value={cphone}
              onChange={e => setCphone(e.target.value)}
            />
            <textarea
              id="addr"
              rows={2}
              aria-label="Delivery address and pincode"
              placeholder="Delivery Address & Pincode *"
              value={addr}
              onChange={e => setAddr(e.target.value)}
            />
          </div>

          <button
            className="btn btn-pink btn-block"
            type="button"
            id="sendOrder"
            onClick={handlePlaceOrder}
          >
            PLACE ORDER ON WHATSAPP
          </button>

          <button
            className="btn btn-outline-dark btn-block"
            type="button"
            id="copyQuote"
            onClick={handleCopyQuote}
          >
            COPY ORDER QUOTE
          </button>

          <p className="status-msg" id="msg" role="status">
            {msg}
          </p>
        </div>
      </aside>
    </>
  );
}
