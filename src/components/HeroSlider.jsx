import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { IMG } from '../data/images.js';
import { openWhatsApp } from '../utils/export.js';
import BlurText from './reactbits/BlurText.jsx';
import GlareHover from './reactbits/GlareHover.jsx';
import StarBorder from './reactbits/StarBorder.jsx';

const SLIDES = [
  {
    id: 'slide-home',
    bgClass: 'slide-home',
    kicker: 'DHAIRYA ENTERPRISES · MANGALDAS MARKET',
    titleKey: 'slide1T',
    descKey: 'slide1D',
    ctaKey: 'shopNow',
    targetSection: 'furnishing',
    secondaryType: 'whatsapp',
    images: [0, 1, 5, 9],
    single: false
  },
  {
    id: 'slide-events',
    bgClass: 'slide-events',
    kicker: 'WHOLESALE & BULK ORDERS',
    titleKey: 'slide2T',
    descKey: 'slide2D',
    ctaKey: 'exploreEvents',
    targetSection: 'events',
    secondaryType: 'bulk',
    images: [10, 11, 12, 7],
    single: false
  },
  {
    id: 'slide-tech',
    bgClass: 'slide-tech',
    kicker: 'SISTER COUNTER · LOHAR CHAWL',
    titleKey: 'slide3T',
    descKey: 'slide3D',
    ctaKey: 'exploreTech',
    targetSection: 'tech',
    secondaryType: null,
    images: [13],
    single: true
  }
];

export default function HeroSlider() {
  const { lang, t, settings, setActiveSection, logLead } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const timerRef = useRef(null);

  const startTimer = useCallback(() => {
    window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % SLIDES.length);
    }, 5000);
  }, []);

  useEffect(() => {
    startTimer();
    return () => window.clearInterval(timerRef.current);
  }, [startTimer]);

  const handleDotClick = idx => {
    setCurrentSlide(idx);
    startTimer();
  };

  const handleSectionJump = section => {
    setActiveSection(section, 'All');
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHeroWa = () => {
    const msg = `Hello ${settings.brandName}, I want to see your catalogue / place an order.`;
    logLead('Chat', msg);
    openWhatsApp(settings.phone, msg);
  };

  return (
    <section className="hero-slider-section">
      <div className="hero-slider" id="heroSlider">
        <div
          className="hero-track"
          id="heroTrack"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {SLIDES.map((slide, idx) => (
            <div key={slide.id} className={`hero-slide ${slide.bgClass}`}>
              <div className="container slide-inner">
                <div className="slide-copy">
                  <span className="slide-kicker">{slide.kicker}</span>
                  <div role="heading" aria-level={idx === 0 ? 1 : 2}>
                    <BlurText
                      key={`${slide.id}-${lang}`}
                      text={t(slide.titleKey)}
                      trigger="load"
                      animateBy="words"
                      direction="top"
                      delay={80}
                      stepDuration={0.32}
                      blur={8}
                      distance={24}
                      className="slide-title"
                    />
                  </div>
                  <p>{t(slide.descKey)}</p>
                  <div className="slide-actions">
                    <StarBorder
                      type="button"
                      className="btn btn-dark"
                      backgroundColor="#282c3f"
                      textColor="#ffffff"
                      borderColor="transparent"
                      color="#ff3f6c"
                      trailColor="#ffffff"
                      radius={4}
                      onClick={() => handleSectionJump(slide.targetSection)}
                    >
                      {t(slide.ctaKey)}
                    </StarBorder>

                    {slide.secondaryType === 'whatsapp' && (
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        id="heroWaBtn"
                        onClick={handleHeroWa}
                      >
                        {t('sideBtn')}
                      </button>
                    )}

                    {slide.secondaryType === 'bulk' && (
                      <a className="btn btn-outline-dark" href="#bulk">
                        {t('bulkLink')}
                      </a>
                    )}
                  </div>
                </div>

                <div
                  className={`slide-collage${slide.single ? ' slide-collage-single' : ''}`}
                  aria-hidden="true"
                >
                  {slide.images.map(imgIdx => (
                    <GlareHover
                      key={imgIdx}
                      width="100%"
                      height="auto"
                      glareColor="#ffffff"
                      glareOpacity={0.24}
                      borderRadius="8px"
                      background="#ffffff"
                      className="hero-glare-frame"
                    >
                      <img src={IMG[imgIdx]} alt="" />
                    </GlareHover>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="slider-dots" id="sliderDots" aria-label="Banner slides">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`s-dot${idx === currentSlide ? ' active' : ''}`}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => handleDotClick(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
