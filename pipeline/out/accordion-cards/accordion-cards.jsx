'use client';

import { useState, useRef, useCallback } from 'react';

const SERIF = "font-['Cormorant_Garamond',Georgia,serif]";
const SANS = "font-['DM_Sans',system-ui,sans-serif]";

const unsplash = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=900&q=80`;

const DEFAULT_CARDS = [
  {
    id: 'craft',
    tag: 'Foundations',
    meta: '12 lessons',
    title: 'The Craft',
    desc: 'Gain the confidence to build anything you envision, transforming motion, interaction, and design principles into second nature.',
    href: '#',
    cta: 'Watch now',
    image: unsplash('1506744038136-46273834b3fb'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h12l4 6-10 13L2 9Z" /><path d="M11 3 8 9l4 13 4-13-3-6" /><path d="M2 9h20" />
      </svg>
    ),
  },
  {
    id: 'css',
    tag: 'Animation',
    meta: '18 lessons',
    title: 'CSS Animation',
    desc: 'Master CSS animations from your very first @keyframes right through to techniques no one else teaches.',
    href: '#',
    cta: 'Watch now',
    image: unsplash('1469474968028-56623f02e42e'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="2" /><path d="M7 3v18" /><path d="M3 7.5h4" /><path d="M3 12h18" /><path d="M3 16.5h4" /><path d="M17 3v18" /><path d="M17 7.5h4" /><path d="M17 16.5h4" />
      </svg>
    ),
  },
  {
    id: 'svg',
    tag: 'Graphics',
    meta: '9 lessons',
    title: 'SVG Filters',
    desc: 'Shaders on a budget. Learn to use noise to your advantage whilst making flames and stickers.',
    href: '#',
    cta: 'Watch now',
    image: unsplash('1441974231531-c6227db76b6e'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
      </svg>
    ),
  },
  {
    id: 'scroll',
    tag: 'Interaction',
    meta: '14 lessons',
    title: 'Scroll Anim',
    desc: 'Take your users on a journey with the joy of tasteful scroll animation. You might not even need JavaScript.',
    href: '#',
    cta: 'Watch now',
    image: unsplash('1470071459604-3b5ec3a7fe05'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 17V5a2 2 0 0 0-2-2H4" /><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />
      </svg>
    ),
  },
  {
    id: 'canvas',
    tag: 'Performance',
    meta: '11 lessons',
    title: 'Canvas',
    desc: 'Grasp how to tame the pixel playground and when to do so, whilst building with Performance Driven Development.',
    href: '#',
    cta: 'Watch now',
    image: unsplash('1501785888041-af3ef285b470'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    ),
  },
  {
    id: 'layout',
    tag: 'Fundamentals',
    meta: '8 lessons',
    title: 'Layout',
    desc: 'Do you really need a library for that? Sometimes stepping back and rethinking the problem yields a nifty solution.',
    href: '#',
    cta: 'Watch now',
    image: unsplash('1472214103451-9374bd1c798e'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" /><path d="m14 7 3 3" /><path d="M5 6v4" /><path d="M19 14v4" /><path d="M10 2v2" /><path d="M7 8H3" /><path d="M21 16h-4" /><path d="M11 3H9" />
      </svg>
    ),
  },
  {
    id: 'time',
    tag: 'Motion',
    meta: '10 lessons',
    title: 'Timing',
    desc: "Time plays a crucial part in various UI patterns. Learn easings, compositions, and timing patterns that aren't obvious.",
    href: '#',
    cta: 'Watch now',
    image: unsplash('1507525428034-b723cf961d3e'),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 22h14" /><path d="M5 2h14" /><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" /><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
      </svg>
    ),
  },
];

export default function AccordionCards({
  cards = DEFAULT_CARDS,
  initialActive = 0,

  height = 'clamp(380px, 56vh, 580px)',
  mobileActiveHeight = '32rem',
  mobileCollapsedHeight = '3.75rem',
  maxWidth = '60rem',
  gap = 8,
  collapsedFlex = 1,
  activeFlex = 10,

  transitionSpeed = '0.65s',
  transitionEasing = 'cubic-bezier(0.4, 0, 0.2, 1)',

  goToLabel = 'Go to',

  className = '',
}) {
  const [activeIdx, setActiveIdx] = useState(initialActive);
  const gridRef = useRef(null);

  const template = cards
    .map((_, i) => (i === activeIdx ? `${activeFlex}fr` : `${collapsedFlex}fr`))
    .join(' ');
  const mobileTemplate = cards
    .map((_, i) => (i === activeIdx ? mobileActiveHeight : mobileCollapsedHeight))
    .join(' ');

  const handleInteraction = useCallback((e) => {
    if (e.type === 'pointermove' && e.pointerType !== 'mouse') return;
    const li = e.target.closest('li');
    if (!li || !gridRef.current) return;
    const items = [...gridRef.current.querySelectorAll('li')];
    const idx = items.indexOf(li);
    if (idx !== -1) setActiveIdx(idx);
  }, []);

  const timing = { transitionDuration: transitionSpeed, transitionTimingFunction: transitionEasing };
  const total = String(cards.length).padStart(2, '0');

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=DM+Sans:wght@300;400&display=swap');`}</style>

      <div
        className={`flex min-h-dvh w-full flex-col items-center justify-center bg-black px-4 py-12 sm:px-6 ${className}`}
      >
        <ul
          ref={gridRef}
          className="m-0 grid h-auto w-full list-none grid-cols-1 grid-rows-[var(--cg-tpl-m)] p-0 transition-[grid-template-rows,grid-template-columns] md:h-[var(--cg-h)] md:grid-cols-[var(--cg-tpl)] md:grid-rows-none"
          style={{
            '--cg-tpl': template,
            '--cg-h': height,
            '--cg-tpl-m': mobileTemplate,
            gap: `${gap}px`,
            maxWidth,
            ...timing,
          }}
          onClick={handleInteraction}
          onPointerMove={handleInteraction}
        >
          {cards.map((card, i) => {
            const isActive = i === activeIdx;
            return (
              <li
                key={card.id}
                data-active={isActive}
                className="group relative min-h-0 min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-black transition-colors duration-500 data-[active=true]:border-white/60"
              >
                <img
                  className={`pointer-events-none absolute inset-0 h-full w-full select-none object-cover transition-[filter,transform] ${isActive
                      ? 'scale-100 grayscale-0 brightness-[0.75]'
                      : 'scale-110 grayscale brightness-[0.35]'
                    }`}
                  style={timing}
                  src={card.image}
                  alt=""
                  draggable={false}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />

                <div
                  className="pointer-events-none absolute inset-0 flex select-none flex-row items-center justify-between px-5 transition-opacity group-data-[active=true]:opacity-0 md:flex-col md:px-0 md:py-6"
                  style={timing}
                >
                  <span className={`${SANS} text-[0.6rem] tabular-nums tracking-[0.2em] text-white/45`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`${SANS} text-[0.7rem] font-normal uppercase tracking-[0.28em] text-white/70 max-md:ml-5 max-md:mr-auto md:rotate-180 md:[writing-mode:vertical-rl]`}
                  >
                    {card.title}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 text-white/80 transition-colors duration-300 group-hover:border-white group-hover:bg-white group-hover:text-black md:h-9 md:w-9">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>

                <div
                  className={`${SANS} pointer-events-none absolute left-5 right-5 top-5 flex items-center justify-between text-[0.62rem] font-light uppercase tracking-[0.25em] text-white/75 opacity-0 transition-opacity duration-500 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-200 md:left-8 md:right-8 md:top-7`}
                >
                  <span className="tabular-nums">
                    {String(i + 1).padStart(2, '0')} / {total}
                  </span>
                  <span className="rounded-full border border-white/30 bg-black/30 px-3 py-1.5 backdrop-blur-sm">
                    {card.tag}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 z-[2] flex flex-col gap-5 px-5 pb-5 md:flex-row md:items-end md:justify-between md:gap-8 md:px-8 md:pb-8">
                  <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex translate-y-2 items-center gap-3.5 opacity-0 transition-[opacity,transform] duration-[400ms] ease-in-out group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-100">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-white [&_svg]:h-4 [&_svg]:w-4 [&_svg]:[stroke-width:1.5]">
                        {card.icon}
                      </span>
                      <span className={`${SANS} text-[0.62rem] font-light uppercase tracking-[0.25em] text-white/60`}>
                        {card.meta}
                      </span>
                    </div>

                    <h3
                      className={`${SERIF} m-0 translate-y-2.5 text-4xl font-light leading-[0.95] tracking-tight text-white opacity-0 transition-[opacity,transform] duration-[400ms] ease-in-out group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-150 md:text-5xl lg:text-6xl`}
                    >
                      {card.title}
                    </h3>

                    <p
                      className={`${SANS} m-0 line-clamp-4 max-w-[40ch] translate-y-2.5 text-[0.82rem] font-light leading-[1.7] text-white/65 opacity-0 transition-[opacity,transform] duration-[400ms] ease-in-out group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-[220ms] md:line-clamp-none md:text-sm`}
                    >
                      {card.desc}
                    </p>
                  </div>

                  <a
                    className={`${SANS} group/cta inline-flex w-fit shrink-0 translate-y-2.5 items-center gap-3 rounded-full bg-white px-6 py-3.5 text-[0.65rem] font-normal uppercase tracking-[0.22em] text-black no-underline opacity-0 outline-none transition-[opacity,transform,background-color] duration-[400ms] ease-in-out hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-300`}
                    href={card.href}
                    tabIndex={isActive ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {card.cta}
                    <svg
                      width="14"
                      height="8"
                      viewBox="0 0 14 8"
                      fill="none"
                      className="transition-transform duration-200 group-hover/cta:translate-x-1"
                      aria-hidden="true"
                    >
                      <path d="M1 4h12M10 1l3 3-3 3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex items-center gap-2">
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={`${goToLabel} ${card.title}`}
              className="group/dot flex h-6 cursor-pointer items-center border-none bg-transparent p-0 outline-none"
            >
              <span
                className={`h-px transition-all duration-500 ${i === activeIdx
                    ? 'w-10 bg-white'
                    : 'w-4 bg-white/25 group-hover/dot:bg-white/60'
                  }`}
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}