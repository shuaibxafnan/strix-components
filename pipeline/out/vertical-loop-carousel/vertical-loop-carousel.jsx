"use client";

import { useState, useEffect, useRef } from "react";

const INITIAL_MEMBERS = [
  {
    id: 1,
    name: "Amara Cole",
    role: "Creative Director",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "Elias Ward",
    role: "Photographer",
    img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "Mira Tanaka",
    role: "Art Director",
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    name: "Jonas Berg",
    role: "Product Designer",
    img: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 5,
    name: "Noah Fischer",
    role: "Lead Developer",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 6,
    name: "Sofia Marin",
    role: "Producer",
    img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
  },
];

const CARD_POSITIONS = {
  0: "[transform:translate3d(0,0,0)_rotateX(0deg)_scale(1)]",
  1: "[transform:translate3d(0,22%,-70px)_rotateX(-12deg)_scale(0.92)]",
  2: "[transform:translate3d(0,42%,-140px)_rotateX(-20deg)_scale(0.84)]",
  "-1": "[transform:translate3d(0,-22%,-70px)_rotateX(12deg)_scale(0.92)]",
  "-2": "[transform:translate3d(0,-42%,-140px)_rotateX(20deg)_scale(0.84)]",
};

const CARD_STATES = {
  0: "z-30 opacity-100 pointer-events-auto shadow-[0_30px_70px_-15px_rgba(0,0,0,0.8)] border-neutral-700/70",
  1: "z-20 opacity-45 hover:opacity-60 pointer-events-auto border-neutral-800/60",
  2: "z-10 opacity-15 pointer-events-none border-neutral-900",
  "-1": "z-20 opacity-45 hover:opacity-60 pointer-events-auto border-neutral-800/60",
  "-2": "z-10 opacity-15 pointer-events-none border-neutral-900",
};

const TEXT_ENTER_BELOW = "[transform:translateY(18px)]";
const TEXT_ENTER_ABOVE = "[transform:translateY(-18px)]";

export default function VerticalLoopCarousel({
  items = INITIAL_MEMBERS,
  autoPlay = false,
  interval = 5000,
  bgColor = "#0a0a0a",
  textColor = "#f5f5f5",
  prevLabel = "Previous frame",
  nextLabel = "Next frame",
  jumpLabel = "Jump to slide",
  className = "",
}) {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStart = useRef(0);
  const touchEnd = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!autoPlay || items.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, interval);
    return () => clearInterval(timer);
  }, [autoPlay, interval, items.length]);

  if (!mounted) {
    return (
      <div
        className="min-h-screen w-full"
        style={{ backgroundColor: bgColor }}
      />
    );
  }

  if (!items || items.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleTouchStart = (e) => {
    touchStart.current = e.targetTouches[0].clientY;
    touchEnd.current = e.targetTouches[0].clientY;
  };
  const handleTouchMove = (e) => {
    touchEnd.current = e.targetTouches[0].clientY;
  };
  const handleTouchEnd = () => {
    if (touchStart.current - touchEnd.current > 40) handleNext();
    if (touchStart.current - touchEnd.current < -40) handlePrev();
  };

  const half = Math.floor(items.length / 2);

  return (
    <div
      className={`flex min-h-screen w-full select-none flex-col items-center justify-center overflow-hidden px-5 py-10 font-sans sm:px-8 md:px-12 ${className}`}
      style={{ backgroundColor: bgColor, color: textColor }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="grid w-full max-w-5xl grid-cols-1 items-center gap-6 md:grid-cols-2 md:gap-16">
        <div className="relative flex h-[min(470px,58svh)] items-center justify-center [perspective:1200px] sm:h-[420px] md:h-[540px]">
          <div className="relative aspect-[4/5] w-[min(66vw,290px,31svh)] [transform-style:preserve-3d] sm:aspect-auto sm:h-[230px] sm:w-[360px] md:h-[260px] md:w-[400px]">
            {items.map((item, index) => {
              let offset = index - currentIndex;
              if (offset < -half) offset += items.length;
              if (offset > half) offset -= items.length;

              const isActive = offset === 0;
              const clamped = Math.max(-2, Math.min(2, offset));
              const hidden = Math.abs(offset) > 2;

              return (
                <div
                  key={item.id || index}
                  onClick={() => setCurrentIndex(index)}
                  className={`group absolute inset-0 cursor-pointer overflow-hidden rounded-2xl border bg-neutral-900 transition-[transform,opacity] duration-[750ms] ease-[cubic-bezier(0.25,1,0.5,1)] will-change-transform [transform-style:preserve-3d] ${CARD_POSITIONS[clamped]} ${CARD_STATES[clamped]} ${hidden ? "!opacity-0 !pointer-events-none" : ""}`}
                >
                  <img
                    src={item.img}
                    alt={item.name}
                    className={`h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${isActive ? "scale-100 group-hover:scale-105" : "scale-110"}`}
                    loading="eager"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent transition-opacity duration-500 ${isActive ? "opacity-50" : "opacity-80"}`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center text-center md:items-start md:text-left">
          <div className="grid h-24 w-full place-items-center md:h-28 md:place-items-start">
            {items.map((item, index) => {
              let offset = index - currentIndex;
              if (offset < -half) offset += items.length;
              if (offset > half) offset -= items.length;
              const isActive = offset === 0;
              return (
                <div
                  key={item.id || index}
                  aria-hidden={!isActive}
                  className={`col-start-1 row-start-1 flex flex-col justify-center transition-[opacity,transform] duration-[600ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${isActive
                      ? "opacity-100 [transform:translateY(0)] delay-150"
                      : offset > 0
                        ? `opacity-0 ${TEXT_ENTER_BELOW}`
                        : `opacity-0 ${TEXT_ENTER_ABOVE}`
                    }`}
                >
                  <h2 className="bg-gradient-to-r from-neutral-50 via-neutral-200 to-neutral-400 bg-clip-text pb-1 text-3xl font-black tracking-tight text-transparent sm:text-4xl md:text-5xl">
                    {item.name}
                  </h2>
                  <p className="mt-2 text-xs font-bold uppercase tracking-widest text-neutral-400">
                    {item.role}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-center gap-5 md:mt-8 md:grid md:grid-cols-[auto_auto] md:justify-start md:gap-x-3 md:gap-y-10">
            <button
              onClick={handlePrev}
              aria-label={prevLabel}
              className="order-1 rounded-full border border-neutral-800 bg-neutral-900 p-3 text-neutral-300 transition-all duration-200 active:scale-90 md:rounded-xl md:p-3.5 md:hover:bg-neutral-800 md:active:scale-95"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <div className="order-2 flex items-center justify-center gap-2 md:order-3 md:col-span-2 md:justify-start">
              {items.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-1.5 rounded-full transition-all duration-500 ease-out ${index === currentIndex
                      ? "w-6 bg-neutral-100 md:w-8"
                      : "w-1.5 bg-neutral-800 hover:bg-neutral-700"
                    }`}
                  aria-label={`${jumpLabel} ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              aria-label={nextLabel}
              className="order-3 rounded-full border border-neutral-800 bg-neutral-900 p-3 text-neutral-300 transition-all duration-200 active:scale-90 md:order-2 md:rounded-xl md:p-3.5 md:hover:bg-neutral-800 md:active:scale-95"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}