import { useState } from 'react';
import ThemeToggle from './components/ThemeToggle.jsx';
import { getSupabaseClient } from './services/supabase.js';

const STEPS = ['New', 'Confirmed', 'Dispatched', 'Closed'];
const LABELS = {
  New: 'Received',
  Confirmed: 'Confirmed',
  Dispatched: 'Dispatched',
  Closed: 'Delivered'
};

export default function TrackApp() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async e => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter your 10-digit WhatsApp number.');
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setError('Tracking service is temporarily unavailable.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const { data, error: rpcErr } = await client.rpc('track_orders_by_phone', {
        p_phone: digits
      });
      if (rpcErr) {
        setError('Could not fetch order status. Please check on WhatsApp.');
        setResults([]);
      } else {
        setResults(Array.isArray(data) ? data : []);
      }
    } catch {
      setError('Network error. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="track-page">
      <div className="track-container">
        <header className="track-header">
          <a href="/" className="track-brand" aria-label="Dhairya Enterprises home">
            <img src="/logo-de.jpg" alt="" className="track-logo-img" aria-hidden="true" />
            <strong className="track-brand-name">Dhairya Enterprises</strong>
          </a>
          <div className="track-header-actions">
            <ThemeToggle />
            <a href="/" className="btn btn-outline-dark track-back-link" aria-label="Back to Shop">
              Back to Shop
            </a>
          </div>
        </header>

        <main>
          <section className="track-card">
            <h1 className="track-title">Track Your Order</h1>
            <p className="track-sub">
              Enter the 10-digit WhatsApp number you used while placing your order or enquiry.
            </p>

            <form className="track-form" onSubmit={handleTrack}>
              <label htmlFor="trackPhone" className="sr-only">
                10-digit WhatsApp number
              </label>
              <input
                id="trackPhone"
                type="tel"
                inputMode="numeric"
                className="track-input"
                placeholder="10-digit WhatsApp number"
                aria-label="10-digit WhatsApp number"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn btn-dark track-submit-btn"
                disabled={loading}
                aria-label={loading ? 'Checking order status' : 'Track Status'}
              >
                {loading ? 'Checking...' : 'Track Status'}
              </button>
            </form>

            <div aria-live="polite">
              {error && (
                <p className="track-error" role="status">
                  {error}
                </p>
              )}
            </div>
          </section>

          {loading ? (
            <div className="track-skeleton-list" aria-busy="true" aria-label="Loading orders">
              {[0, 1].map(idx => (
                <div className="track-skeleton-card" key={idx}>
                  <div className="track-skeleton-row">
                    <span className="skeleton-block track-skeleton-title" />
                    <span className="skeleton-block track-skeleton-date" />
                  </div>
                  <div className="track-skeleton-steps">
                    <span className="skeleton-block track-skeleton-step" />
                    <span className="skeleton-block track-skeleton-step" />
                    <span className="skeleton-block track-skeleton-step" />
                    <span className="skeleton-block track-skeleton-step" />
                  </div>
                  <span className="skeleton-block track-skeleton-total" />
                </div>
              ))}
            </div>
          ) : results !== null ? (
            <div className="track-results" aria-live="polite">
              {results.length === 0 ? (
                <div className="track-empty" role="status">
                  <p>No recent orders found for this number.</p>
                  <a
                    href="https://wa.me/919819363079"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn track-wa-btn"
                    aria-label="Ask on WhatsApp about your order"
                  >
                    Ask on WhatsApp
                  </a>
                </div>
              ) : (
                results.map(order => {
                  const activeIdx = Math.max(0, STEPS.indexOf(order.status || 'New'));
                  const dateText = order.created_at
                    ? new Date(order.created_at).toLocaleString('en-IN')
                    : '';
                  return (
                    <article key={order.id} className="track-order-card">
                      <div className="track-order-head">
                        <div>
                          <strong className="track-order-id">Order #{order.id}</strong>
                          <span className="track-order-type">{order.type}</span>
                        </div>
                        <span className="track-order-date">{dateText}</span>
                      </div>

                      <div className="track-steps" aria-label={`Order status: ${LABELS[STEPS[activeIdx]] || 'Received'}`}>
                        {STEPS.map((step, idx) => {
                          const done = idx <= activeIdx;
                          return (
                            <div key={step} className={`track-step${done ? ' is-done' : ''}`}>
                              <div className="track-step-bar" />
                              <span className="track-step-label">{LABELS[step]}</span>
                            </div>
                          );
                        })}
                      </div>

                      {order.estimated_total > 0 && (
                        <div className="track-order-total">
                          Estimated Total: ₹{order.estimated_total}
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
