"use client";

import { useRef, useState } from "react";

const DEFAULT_SLIDES = [
  {
    title: "Earth",
    subtitle: "Third planet",
    body: "Mass — 5.972 × 10²⁴ kg",
    image:
      "https://images.unsplash.com/photo-1614314107768-6018061b5b72?auto=format&fit=crop&q=80&w=1374",
    accent: "#6ab4c8",
  },
  {
    title: "Saturn",
    subtitle: "Sixth planet",
    body: "Mass — 5.683 × 10²⁶ kg",
    image:
      "https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?auto=format&fit=crop&q=80&w=1374",
    accent: "#c8c46a",
  },
  {
    title: "Neptune",
    subtitle: "Eighth planet",
    body: "Mass — 1.024 × 10²⁶ kg",
    image:
      "https://images.unsplash.com/photo-1614732414444-096e5f1122d5?auto=format&fit=crop&q=80&w=1374",
    accent: "#8485d6",
  },
  {
    title: "Pluto",
    subtitle: "Dwarf planet",
    body: "Mass — 1.303 × 10²² kg",
    image:
      "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&q=80&w=1374",
    accent: "#c09a7a",
  },
];

const pad = (n) => String(n + 1).padStart(2, "0");

const NAV_BTN =
  "absolute flex h-12 w-12 cursor-pointer items-center justify-center border-none bg-white/[0.07] text-xl [transition:color_var(--ms)_ease-in-out,background-color_0.2s,transform_0.2s] hover:bg-white/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 active:scale-95";

export default function VerticalSplitSlider({
  slides = DEFAULT_SLIDES,
  splitRatio = 35,
  mobileSplitRatio = 40,
  transitionMs = 500,
  leftBg = "#0d0d0d",
  leftTextColor = "#e8e8e8",
  leftMutedColor = "#555555",
  fontFamily = "Sometype Mono",
  showCounter = true,
  prevLabel = "Previous slide",
  nextLabel = "Next slide",
  swipe = true,
  className = "",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef({ x: 0, y: 0 });

  const total = slides.length;
  const accent = slides[activeIndex]?.accent ?? "#888";
  const textSlides = slides.map((slide, i) => ({ slide, i })).reverse();

  const step = (direction) =>
    setActiveIndex((prev) => (prev + direction + total) % total);

  const onTouchStart = (e) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e) => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 1 : -1);
  };

  const rootStyle = {
    fontFamily: `'${fontFamily}', monospace`,
    "--i": activeIndex,
    "--n": total,
    "--ms": `${transitionMs}ms`,
    "--split": `${splitRatio}%`,
    "--m-split": `${mobileSplitRatio}%`,
    "--lbg": leftBg,
    "--ltext": leftTextColor,
    "--lmuted": leftMutedColor,
  };

  return (
    <div
      className={`relative flex h-[100svh] w-full touch-pan-y flex-col overflow-hidden md:h-screen md:flex-row ${className}`}
      style={rootStyle}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <link
        rel="stylesheet"
        href={`https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, "+")}:wght@400;700&display=swap`}
      />

      <div className="relative order-2 h-[var(--m-split)] w-full shrink-0 overflow-hidden bg-[color:var(--lbg)] md:order-1 md:h-full md:w-[var(--split)]">
        <div className="absolute inset-0 flex transition-transform duration-[var(--ms)] ease-in-out [transform:translateX(calc((var(--i)_-_var(--n)_+_1)*100%))] md:flex-col md:[transform:translateY(calc((var(--i)_-_var(--n)_+_1)*100%))]">
          {textSlides.map(({ slide, i }) => {
            const isActive = i === activeIndex;

            return (
              <div
                key={i}
                className="relative flex h-full w-full shrink-0 flex-col justify-center overflow-hidden bg-[color:var(--lbg)] px-6 md:px-10"
              >
                <span
                  className="pointer-events-none absolute bottom-3 right-4 select-none text-[clamp(6rem,14vw,11rem)] font-bold leading-none [transition:color_var(--ms)_ease-in-out,opacity_var(--ms)_ease-in-out] md:bottom-4"
                  style={{
                    color: isActive ? slide.accent : "transparent",
                    opacity: isActive ? 0.08 : 0,
                  }}
                  aria-hidden="true"
                >
                  {pad(i)}
                </span>

                <div
                  className="relative border-l-[3px] pl-4 [transition:border-color_var(--ms)_ease-in-out] md:pl-6"
                  style={{ borderLeftColor: isActive ? slide.accent : "transparent" }}
                >
                  <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[color:var(--lmuted)]">
                    {slide.subtitle}
                  </p>
                  <h1 className="mb-4 text-[length:clamp(1.75rem,8vw,2.75rem)] font-bold leading-none text-[color:var(--ltext)] md:text-[length:clamp(1.25rem,4vw,3.5rem)]">
                    {slide.title}
                  </h1>
                  <p className="text-sm tracking-wide text-[color:var(--lmuted)]">
                    {slide.body}
                  </p>
                </div>

                {showCounter && isActive && (
                  <div className="absolute bottom-6 left-6 text-xs tracking-[0.25em] text-[color:var(--lmuted)] md:bottom-10 md:left-10">
                    <span style={{ color: slide.accent }}>{pad(i)}</span>
                    <span className="mx-1">/</span>
                    <span>{pad(total - 1)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative order-1 min-h-0 w-full flex-1 overflow-hidden md:order-2 md:h-full">
        <div className="absolute inset-0 flex transition-transform duration-[var(--ms)] ease-in-out [transform:translateX(calc(var(--i)*-100%))] md:flex-col md:[transform:translateY(calc(var(--i)*-100%))]">
          {slides.map((slide, i) => (
            <div
              key={i}
              role="img"
              aria-label={slide.title}
              className="relative h-full w-full shrink-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url('${slide.image}')` }}
            >
              <div className="pointer-events-none absolute inset-0 [background:linear-gradient(to_top,rgba(0,0,0,0.35)_0%,transparent_18%)] md:[background:linear-gradient(to_right,rgba(0,0,0,0.35)_0%,transparent_18%)]" />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute left-1/2 top-[calc(100%-var(--m-split))] z-50 md:left-[var(--split)] md:top-1/2">
        <button
          type="button"
          className={`${NAV_BTN} -translate-x-full -translate-y-1/2 rounded-l-full md:translate-y-0`}
          onClick={() => step(-1)}
          aria-label={prevLabel}
          style={{ color: accent }}
        >
          <svg
            className="rotate-90 md:rotate-0"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          className={`${NAV_BTN} -translate-y-1/2 rounded-r-full md:-translate-y-full`}
          onClick={() => step(1)}
          aria-label={nextLabel}
          style={{ color: accent }}
        >
          <svg
            className="rotate-90 md:rotate-0"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 10l4-4 4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}