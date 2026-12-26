import { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { buildBulkWhatsAppText, openWhatsApp } from '../utils/export.js';
import DotGrid from './reactbits/DotGrid.jsx';
import ShinyText from './reactbits/ShinyText.jsx';
import StarBorder from './reactbits/StarBorder.jsx';

export default function BulkSection() {
  const { settings, t, logLead } = useStore();
  const [name, setName] = useState('');
  const [need, setNeed] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanNeed = need.trim();
    if (!cleanName || !cleanNeed) return;
    const text = buildBulkWhatsAppText({
      brandName: settings.brandName,
      name: cleanName,
      need: cleanNeed
    });
    logLead('Bulk Enquiry', text, { customerName: cleanName });
    openWhatsApp(settings.phone, text);
  };

  return (
    <section className="section" id="bulk">
      <div className="container">
        <div className="bulk-strip">
          <div className="bulk-dot-bg" aria-hidden="true">
            <DotGrid
              baseColor="#ffffff"
              opacity={0.14}
              activeColor="#a88346"
              dotSize={3}
              gap={24}
            />
          </div>

          <div className="bulk-copy">
            <ShinyText
              text={t('bulkEyebrow')}
              color="#ff9cb5"
              shineColor="#ffffff"
              speed={2.8}
              delay={1.2}
              className="slide-kicker slide-kicker-light"
            />
            <h2>{t('bulkTitle')}</h2>
            <p>{t('bulkDesc')}</p>
          </div>

          <form className="bulk-form" id="bulkForm" onSubmit={handleSubmit}>
            <input
              type="text"
              id="bulkName"
              aria-label="Your name or business"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name or business"
              required
            />
            <input
              type="text"
              id="bulkNeed"
              aria-label="Items and quantity"
              value={need}
              onChange={e => setNeed(e.target.value)}
              placeholder="Items & quantity (e.g. 50 uniforms)"
              required
            />
            <StarBorder
              type="submit"
              className="btn btn-pink"
              backgroundColor="var(--pink)"
              textColor="#ffffff"
              borderColor="transparent"
              color="#ffffff"
              trailColor="#ffb3c6"
              radius={4}
            >
              {t('bulkBtn')}
            </StarBorder>
          </form>
        </div>
      </div>
    </section>
  );
}
