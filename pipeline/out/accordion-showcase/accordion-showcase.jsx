'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const DEFAULT_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=2070&q=80',
    number: '01',
    brand: 'BMW',
    name: 'M3 Competition',
    subtitle: 'Twin-Turbo Inline-6 Performance',
    specs: [
      { label: 'Engine', value: '3.0L Twin-Turbo I6' },
      { label: 'Power', value: '503 HP @ 6,250 RPM' },
      { label: 'Torque', value: '650 Nm @ 2,750 RPM' },
      { label: 'Transmission', value: '8-Speed M Steptronic' },
    ],
    badges: [
      { label: '0 to 100', value: '3.9s' },
      { label: 'Top Speed', value: '290 km/h' },
      { label: 'Price', value: '$73,400' },
    ],
  },
  {
    image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1974&q=80',
    number: '02',
    brand: 'Lamborghini',
    name: 'Huracán EVO',
    subtitle: 'Naturally Aspirated V10 Excellence',
    specs: [
      { label: 'Engine', value: '5.2L V10 NA' },
      { label: 'Power', value: '610 HP @ 8,250 RPM' },
      { label: 'Torque', value: '560 Nm @ 6,500 RPM' },
      { label: 'Transmission', value: '7-Speed Dual-Clutch' },
    ],
    badges: [
      { label: '0 to 100', value: '3.2s' },
      { label: 'Top Speed', value: '325 km/h' },
      { label: 'Price', value: '$248,295' },
    ],
  },
  {
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=2070&q=80',
    number: '03',
    brand: 'Ferrari',
    name: 'SF90 Stradale',
    subtitle: 'Plug-in Hybrid Revolution',
    specs: [
      { label: 'Engine', value: '4.0L V8 TT + Electric' },
      { label: 'Power', value: '1,000 HP Combined' },
      { label: 'Torque', value: '800 Nm @ 6,000 RPM' },
      { label: 'Transmission', value: '8-Speed F1 DCT' },
    ],
    badges: [
      { label: '0 to 100', value: '2.5s' },
      { label: 'Top Speed', value: '340 km/h' },
      { label: 'Price', value: '$625,000' },
    ],
  },
  {
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=2070&q=80',
    number: '04',
    brand: 'Porsche',
    name: '911 Turbo S',
    subtitle: 'Twin-Turbo Flat-Six Perfection',
    specs: [
      { label: 'Engine', value: '3.8L Twin-Turbo F6' },
      { label: 'Power', value: '640 HP @ 6,750 RPM' },
      { label: 'Torque', value: '800 Nm @ 2,500 RPM' },
      { label: 'Transmission', value: '8-Speed PDK' },
    ],
    badges: [
      { label: '0 to 100', value: '2.7s' },
      { label: 'Top Speed', value: '330 km/h' },
      { label: 'Price', value: '$207,000' },
    ],
  },
];

const THEMES = {
  dark: {
    bg: '#0a0a0a',
    text: '#fafafa',
    line: 'rgba(250,250,250,0.16)',
    cardBg: '#fafafa',
    cardText: '#0a0a0a',
    cardLine: 'rgba(10,10,10,0.14)',
    cardMuted: 'rgba(10,10,10,0.5)',
  },
  light: {
    bg: '#fafafa',
    text: '#0a0a0a',
    line: 'rgba(10,10,10,0.14)',
    cardBg: '#0a0a0a',
    cardText: '#fafafa',
    cardLine: 'rgba(250,250,250,0.16)',
    cardMuted: 'rgba(250,250,250,0.5)',
  },
};

const MOBILE_QUERY = '(max-width: 767px)';

export default function AccordionShowcase({
  slides = DEFAULT_SLIDES,
  initialActive = 0,
  theme = 'dark',

  height = '100vh',
  collapsedFlex = 1,
  activeFlex = 5,
  mobileImageHeight = '18rem',
  mobileCollapsedHeight = '5rem',

  transitionDuration = '0.8s',
  transitionEasing = 'cubic-bezier(0.65, 0, 0.35, 1)',

  showroomLabel = 'Now in Showroom',
  prevLabel = 'Previous',
  nextLabel = 'Next',

  titleFont = "'Instrument Serif', Georgia, serif",
  bodyFont = "'Geist', system-ui, sans-serif",

  showNav = true,
  enableKeyboard = true,
  scrollOnOpen = true,

  onSlideChange = null,

  className = '',
}) {
  const [active, setActive] = useState(initialActive);
  const panelRefs = useRef([]);
  const previous = useRef(initialActive);
  const t = THEMES[theme] || THEMES.dark;

  const update = useCallback((next) => {
    setActive(next);
    onSlideChange?.(next);
  }, [onSlideChange]);

  const goNext = useCallback(() => {
    update(active === -1 ? 0 : (active + 1) % slides.length);
  }, [active, slides.length, update]);

  const goPrev = useCallback(() => {
    update(active === -1 ? slides.length - 1 : (active - 1 + slides.length) % slides.length);
  }, [active, slides.length, update]);

  useEffect(() => {
    if (!enableKeyboard) return;
    const handler = (e) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enableKeyboard, goNext, goPrev]);

  useEffect(() => {
    if (previous.current === active) return;
    previous.current = active;
    if (!scrollOnOpen || active < 0 || !window.matchMedia(MOBILE_QUERY).matches) return;
    const ms = parseFloat(transitionDuration) * (transitionDuration.trim().endsWith('ms') ? 1 : 1000);
    const id = setTimeout(() => {
      panelRefs.current[active]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, ms * 0.6);
    return () => clearTimeout(id);
  }, [active, scrollOnOpen, transitionDuration]);

  const rootStyle = {
    fontFamily: bodyFont,
    '--h': height,
    '--dur': transitionDuration,
    '--ease': transitionEasing,
    '--mih': mobileImageHeight,
    '--mch': mobileCollapsedHeight,
    '--bg': t.bg,
    '--text': t.text,
    '--line': t.line,
    '--card-bg': t.cardBg,
    '--card-text': t.cardText,
    '--card-line': t.cardLine,
    '--card-muted': t.cardMuted,
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Geist:wght@300;400;500&display=swap"
      />

      <div
        className={`flex w-full flex-col overflow-clip bg-[color:var(--bg)] text-[color:var(--text)] md:h-[var(--h)] ${className}`}
        style={rootStyle}
      >
        <div className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-[color:var(--line)] bg-[color:var(--bg)] px-5 md:px-8">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em]">
            {showroomLabel}
          </span>

          <div className="flex items-center gap-4">
            <span className="text-[0.7rem] tabular-nums tracking-[0.2em] opacity-60">
              {active >= 0 ? String(active + 1).padStart(2, '0') : '00'} / {String(slides.length).padStart(2, '0')}
            </span>

            {showNav && (
              <div className="flex">
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center border border-[color:var(--line)] transition-opacity hover:opacity-60"
                  onClick={goPrev}
                  aria-label={prevLabel}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="-ml-px flex h-9 w-9 items-center justify-center border border-[color:var(--line)] transition-opacity hover:opacity-60"
                  onClick={goNext}
                  aria-label={nextLabel}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-px bg-[color:var(--line)] md:flex-row">
          {slides.map((slide, i) => {
            const isActive = i === active;
            const toggle = () => update(isActive ? -1 : i);

            return (
              <div
                key={i}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                className="relative flex min-w-0 scroll-mt-14 flex-col overflow-hidden transition-[flex-grow] duration-[var(--dur)] ease-[var(--ease)] md:min-h-0 md:shrink md:grow-[var(--fg)] md:basis-0"
                style={{ '--fg': isActive ? activeFlex : collapsedFlex }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  aria-label={slide.name}
                  className={`group/panel relative shrink-0 cursor-pointer overflow-hidden text-white transition-[height] duration-[var(--dur)] ease-[var(--ease)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white md:absolute md:inset-0 md:h-auto ${isActive ? 'h-[var(--mih)]' : 'h-[var(--mch)]'}`}
                  onClick={toggle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggle();
                    }
                  }}
                >
                  <img
                    src={slide.image}
                    alt=""
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-[var(--dur)] ease-[var(--ease)] ${isActive
                      ? 'scale-100 grayscale-0 brightness-100'
                      : 'scale-110 grayscale brightness-50 hover:brightness-75 md:hover:scale-105 md:hover:grayscale-0 md:hover:brightness-90'
                      }`}
                  />

                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-[var(--dur)] ease-[var(--ease)] ${isActive ? 'opacity-100' : 'opacity-0'}`}
                  />

                  <div
                    className={`pointer-events-none absolute inset-0 flex flex-row items-center justify-between p-4 transition-opacity ease-in-out md:flex-col md:py-6 ${isActive ? 'opacity-0 duration-200' : 'opacity-100 delay-300 duration-500'}`}
                  >
                    <span className="text-[0.7rem] tabular-nums tracking-[0.2em] opacity-70">
                      {slide.number}
                    </span>
                    <span className="flex items-center gap-3">
                      <span
                        className="select-none whitespace-nowrap text-xl tracking-wide opacity-90 md:rotate-180 md:text-2xl md:[writing-mode:vertical-rl]"
                        style={{ fontFamily: titleFont }}
                      >
                        {slide.brand}
                      </span>
                      <svg className="md:hidden" width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                      </svg>
                    </span>
                    <span className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/50 transition-colors duration-300 group-hover/panel:border-white group-hover/panel:bg-white group-hover/panel:text-black md:flex">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                      </svg>
                    </span>
                  </div>

                  <div
                    className={`pointer-events-none absolute right-5 top-5 hidden h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-black/30 backdrop-blur-sm transition-opacity ease-in-out md:flex ${isActive ? 'opacity-100 delay-500 duration-500' : 'opacity-0 duration-200'}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                    </svg>
                  </div>
                </div>

                <div
                  className={`grid bg-[color:var(--card-bg)] text-[color:var(--card-text)] transition-[grid-template-rows,opacity,transform] duration-[var(--dur)] ease-[var(--ease)] md:absolute md:bottom-0 md:left-0 md:block md:w-[min(28rem,100%)] md:min-w-[20rem] md:duration-500 md:ease-in-out ${isActive
                    ? 'pointer-events-auto grid-rows-[1fr] opacity-100 md:translate-y-0 md:delay-[350ms]'
                    : 'pointer-events-none grid-rows-[0fr] opacity-0 md:translate-y-6'
                    }`}
                  aria-hidden={!isActive}
                >
                  <div className="min-h-0 overflow-hidden md:overflow-visible">
                    <div className="p-5 md:p-6">
                      <div className="flex items-center justify-between text-[0.65rem] font-medium uppercase tracking-[0.2em]">
                        <span className="tabular-nums">{slide.number}</span>
                        <span className="text-[color:var(--card-muted)]">{slide.brand}</span>
                      </div>

                      <h2
                        className="mt-4 text-4xl leading-none md:mt-5 md:text-5xl"
                        style={{ fontFamily: titleFont }}
                      >
                        {slide.name}
                      </h2>

                      <p className="mt-2 text-sm text-[color:var(--card-muted)]">
                        {slide.subtitle}
                      </p>

                      <dl className="mt-4 md:mt-5">
                        {slide.specs.map((spec, si) => (
                          <div
                            key={si}
                            className="flex items-center justify-between gap-4 border-t border-[color:var(--card-line)] py-2 text-xs"
                          >
                            <dt className="uppercase tracking-[0.12em] text-[color:var(--card-muted)]">
                              {spec.label}
                            </dt>
                            <dd className="text-right font-medium">{spec.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div
                      className="grid border-t border-[color:var(--card-line)]"
                      style={{ gridTemplateColumns: `repeat(${slide.badges.length}, minmax(0, 1fr))` }}
                    >
                      {slide.badges.map((badge, bi) => (
                        <div
                          key={bi}
                          className={`px-4 py-3 md:px-6 ${bi > 0 ? 'border-l border-[color:var(--card-line)]' : ''}`}
                        >
                          <div className="text-[0.6rem] uppercase tracking-[0.16em] text-[color:var(--card-muted)]">
                            {badge.label}
                          </div>
                          <div className="mt-0.5 text-xl" style={{ fontFamily: titleFont }}>
                            {badge.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}