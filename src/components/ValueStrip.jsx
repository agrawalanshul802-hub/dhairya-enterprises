import { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { useTheme } from '../utils/theme.js';
import SpotlightCard from './reactbits/SpotlightCard.jsx';

export default function ValueStrip() {
  const { t } = useStore();
  const { theme } = useTheme();
  const [pinInput, setPinInput] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [pinError, setPinError] = useState(false);

  const handlePinSubmit = e => {
    e.preventDefault();
    const pin = pinInput.trim();
    if (!/^\d{6}$/.test(pin)) {
      setPinMsg('Enter a valid 6-digit Indian pincode.');
      setPinError(true);
      return;
    }
    setPinError(false);
    if (pin.startsWith('400')) {
      setPinMsg(`Mumbai (${pin}): Same / next-day dispatch available.`);
    } else {
      setPinMsg(`Pincode ${pin}: Delivery poore India mein (3–6 working days).`);
    }
  };

  return (
    <section className="container">
      <SpotlightCard
        className="value-bar"
        theme={theme}
        spotlightColor="#a88346"
        intensity={0.12}
        borderGlow={0.45}
        grain={0}
      >
        <div className="value-items">
          <div className="v-item">
            <strong>{t('trust1T')}</strong>
            <span>{t('trust1S')}</span>
          </div>
          <div className="v-sep" aria-hidden="true" />
          <div className="v-item">
            <strong>{t('trust2T')}</strong>
            <span>{t('trust2S')}</span>
          </div>
          <div className="v-sep" aria-hidden="true" />
          <div className="v-item">
            <strong>{t('trust3T')}</strong>
            <span>{t('trust3S')}</span>
          </div>
        </div>

        <form className="pin-form" id="pinForm" onSubmit={handlePinSubmit}>
          <label htmlFor="pinInput" className="sr-only">
            Check delivery pincode
          </label>
          <input
            id="pinInput"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pinInput}
            onChange={e => setPinInput(e.target.value)}
            placeholder={t('pinPh')}
          />
          <button type="submit" className="pin-btn">
            {t('checkBtn')}
          </button>
          <span id="pinResult" className={`pin-result${pinError ? ' error' : ''}`} role="status">
            {pinMsg}
          </span>
        </form>
      </SpotlightCard>
    </section>
  );
}
