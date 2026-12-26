import { useStore } from '../context/StoreContext.jsx';
import ShinyText from './reactbits/ShinyText.jsx';

export default function AnnouncementBar() {
  const { t, toggleLang } = useStore();

  return (
    <div className="announce-bar">
      <div className="container announce-inner">
        <ShinyText
          text={t('utilityLeft')}
          color="#ffffff"
          shineColor="#ffb3c6"
          speed={3.2}
          delay={1.5}
        />
        <div className="announce-right">
          <a href="#stores">{t('contactLink')}</a>
          <button
            type="button"
            className="lang-btn"
            id="langToggle"
            aria-label="Switch language"
            onClick={toggleLang}
          >
            {t('toggleText')}
          </button>
        </div>
      </div>
    </div>
  );
}
