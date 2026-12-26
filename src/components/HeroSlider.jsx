import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { openWhatsApp } from '../utils/export.js';
import BlurText from './reactbits/BlurText.jsx';

const SLIDES = [
  {
    id: 'slide-home',
    bgClass: 'slide-home',
    kicker: 'Dhairya Enterprises · Mangaldas Market',
    titleKey: 'slide1T',
    descKey: 'slide1D',
    ctaKey: 'shopNow',
    targetSection: 'furnishing',
    secondaryType: 'whatsapp',
    image: '/hero-home.jpg'
  },
  {
    id: 'slide-events',
    bgClass: 'slide-events',
    kicker: 'Wholesale & Bulk Orders',
    titleKey: 'slide2T',
    descKey: 'slide2D',
    ctaKey: 'exploreEvents',
    targetSection: 'events',
    secondaryType: 'bulk',
    image: '/hero-events.jpg'
  },
  {
    id: 'slide-tech',
    bgClass: 'slide-tech',
    kicker: 'Sister Counter · Lohar Chawl',
    titleKey: 'slide3T',
    descKey: 'slide3D',
    ctaKey: 'exploreTech',
    targetSection: 'tech',
    secondaryType: null,
    image: '/hero-tech.jpg'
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
    }, 6500);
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
              <img
                className="hero-bg-img"
                src={slide.image}
                alt=""
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
              <div className="hero-scrim" aria-hidden="true" />
              <div className="container slide-inner">
                <div className="slide-copy">
                  <span className="slide-kicker">{slide.kicker}</span>
                  {idx === 0 ? (
                    <h1>
                      <BlurText
                        key={`${slide.id}-${lang}`}
                        text={t(slide.titleKey)}
                        trigger="load"
                        animateBy="words"
                        direction="top"
                        delay={60}
                        stepDuration={0.28}
                        blur={6}
                        distance={14}
                        className="slide-title"
                      />
                    </h1>
                  ) : (
                    <h2>
                      <BlurText
                        key={`${slide.id}-${lang}`}
                        text={t(slide.titleKey)}
                        trigger="load"
                        animateBy="words"
                        direction="top"
                        delay={60}
                        stepDuration={0.28}
                        blur={6}
                        distance={14}
                        className="slide-title"
                      />
                    </h2>
                  )}
                  <p>{t(slide.descKey)}</p>
                  <div className="slide-actions">
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={() => handleSectionJump(slide.targetSection)}
                    >
                      {t(slide.ctaKey)}
                    </button>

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
              aria-pressed={idx === currentSlide}
              onClick={() => handleDotClick(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}