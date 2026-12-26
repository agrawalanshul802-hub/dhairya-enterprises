import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppUrl, cleanPhoneDigits, formatDisplayPhone } from '../utils/export.js';

export default function Footer() {
  const { settings, t } = useStore();
  const cleanPhone = cleanPhoneDigits(settings.phone);
  const displayPhone = formatDisplayPhone(cleanPhone);

  return (
    <footer className="site-footer" id="stores">
      <div className="container footer-grid">
        <div className="footer-col">
          <h3>Dhairya Enterprises</h3>
          <p className="footer-dev">
            <span className="devanagari">धैर्य एंटरप्राइजेज</span> · Wholesaler &amp; Retailer
          </p>
          <p id="footerAddress">{settings.address}</p>
          <p className="footer-hours" id="footerHours">
            {t('storeHours')}
          </p>
          <p>
            Email:{' '}
            <a id="footerEmail" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          </p>
          <p className="footer-alt-nums">
            Other lines: +91 88985 59956 · +91 80975 15377 · +91 81691 45500
          </p>
          <div className="footer-links">
            <a id="footerPhoneLink" href={`tel:+${cleanPhone}`}>
              {displayPhone}
            </a>
            <a
              id="footerWaLink"
              href={buildWhatsAppUrl(cleanPhone)}
              target="_blank"
              rel="noopener"
            >
              WhatsApp
            </a>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Mangaldas+Market+Bldg+No+6+Mumbai+400002"
              target="_blank"
              rel="noopener"
            >
              Directions
            </a>
            <a href="/track">Track Order</a>
          </div>
        </div>

        <div className="footer-col">
          <h3>Krishna Enterprises (Sister Counter)</h3>
          <p className="footer-dev">Mobile Service Center · Accessories &amp; Computers</p>
          <p>34, Kitchen Garden Lane (Lohar Chawl), Mangaldas Market, Mumbai 400002</p>
          <p>
            Email: <a href="mailto:akibhavna@gmail.com">akibhavna@gmail.com</a>
          </p>
          <p className="footer-alt-nums">
            Mobiles, repairing, laptop accessories, recharge &amp; money transfer
          </p>
          <div className="footer-links">
            <a href="tel:+919892331703">+91 98923 31703</a>
            <a href="tel:+918369559911">+91 83695 59911</a>
            <a href="https://wa.me/919892331703" target="_blank" rel="noopener">
              WhatsApp
            </a>
          </div>
        </div>

        <div className="footer-col footer-promises">
          <h3>Store Promise</h3>
          <ul>
            <li>Quality you trust, service you deserve</li>
            <li>Direct Mangaldas Market pricing</li>
            <li>Delivery all over India</li>
            <li>Instant WhatsApp catalogue &amp; ordering</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>&copy; Dhairya Enterprises · Mumbai 400002</span>
        <a
          href="#top"
          onClick={e => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          {t('backTop')}
        </a>
      </div>
    </footer>
  );
}
