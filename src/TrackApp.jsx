import { useState } from 'react';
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
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 16px 60px' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <img src="/logo-de.jpg" alt="" style={{ width: '40px', height: '40px', objectFit: 'contain', mixBlendMode: 'multiply' }} />
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '22px', color: 'var(--ink)' }}>
              Dhairya Enterprises
            </strong>
          </a>
          <a href="/" className="btn btn-outline-dark" style={{ padding: '8px 14px', fontSize: '12.5px' }}>
            Back to Shop
          </a>
        </header>

        <section style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '10px', padding: '28px 24px', boxShadow: 'var(--shadow-sm)' }}>
          <h1 style={{ margin: '0 0 8px', fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 600, color: 'var(--ink)' }}>
            Track Your Order
          </h1>
          <p style={{ margin: '0 0 20px', color: 'var(--muted)', fontSize: '14px' }}>
            Enter the 10-digit WhatsApp number you used while placing your order or enquiry.
          </p>

          <form onSubmit={handleTrack} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              type="tel"
              inputMode="numeric"
              placeholder="10-digit WhatsApp number"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              style={{
                flex: '1 1 220px',
                height: '44px',
                padding: '0 14px',
                border: '1px solid var(--border-strong)',
                borderRadius: '6px',
                fontSize: '14.5px',
                background: '#fff'
              }}
              required
            />
            <button type="submit" className="btn btn-dark" disabled={loading} style={{ height: '44px' }}>
              {loading ? 'Checking...' : 'Track Status'}
            </button>
          </form>

          {error && (
            <p style={{ margin: '12px 0 0', color: '#9e233b', fontSize: '13px', fontWeight: 600 }}>
              {error}
            </p>
          )}
        </section>

        {results !== null && (
          <div style={{ marginTop: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {results.length === 0 ? (
              <div style={{ background: '#fff', border: '1px dashed var(--border-strong)', borderRadius: '10px', padding: '28px 20px', textAlign: 'center', color: 'var(--muted)' }}>
                <p style={{ margin: '0 0 12px' }}>No recent orders found for this number.</p>
                <a
                  href="https://wa.me/919819363079"
                  target="_blank"
                  rel="noopener"
                  className="btn btn-dark"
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
                  <article
                    key={order.id}
                    style={{
                      background: '#fff',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '20px',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <div>
                        <strong style={{ fontSize: '15px' }}>Order #{order.id}</strong>
                        <span style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--subtle)' }}>
                          {order.type}
                        </span>
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{dateText}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '14px' }}>
                      {STEPS.map((step, idx) => {
                        const done = idx <= activeIdx;
                        return (
                          <div key={step} style={{ textAlign: 'center' }}>
                            <div
                              style={{
                                height: '6px',
                                borderRadius: '999px',
                                background: done ? 'var(--pink)' : 'var(--border)',
                                marginBottom: '6px'
                              }}
                            />
                            <span style={{ fontSize: '11.5px', fontWeight: done ? 700 : 500, color: done ? 'var(--pink)' : 'var(--subtle)' }}>
                              {LABELS[step]}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {order.estimated_total > 0 && (
                      <div style={{ fontSize: '13.5px', color: 'var(--ink)', fontWeight: 600 }}>
                        Estimated Total: ₹{order.estimated_total}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
