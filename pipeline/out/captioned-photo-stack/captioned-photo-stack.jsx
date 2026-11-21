"use client";

import { useEffect, useState } from "react";

const SERIF = "font-['Cormorant_Garamond',Georgia,serif]";
const SANS = "font-['DM_Sans',system-ui,sans-serif]";

const DEFAULT_ACTIVITIES = [
  {
    title: "Ice Catch",
    description:
      "It's like regular catch, but it's on ice so it's cooler literally. Perfect for freezing winter midnights.",
    image:
      "https://images.unsplash.com/photo-1723274565296-2945e2ebc306?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    rotation: "4deg",
  },
  {
    title: "Mud Touching",
    description:
      "Mud isn't going to touch itself. Get closer to earth textures with industrial-grade outdoor therapy.",
    image:
      "https://images.unsplash.com/photo-1607930232028-f01079639b00?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    rotation: "-2deg",
  },
  {
    title: "BMX Football",
    description:
      "High velocity stadium athletics combined with heavy action extreme cycling gear. High stakes only.",
    image:
      "https://images.unsplash.com/photo-1677757103853-a304b6a182f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    rotation: "-9deg",
  },
  {
    title: "Shoe Tying",
    description:
      "I love tying shoes. Bunny style. The other bunny style. Complete technical execution of all lace variants.",
    image:
      "https://images.unsplash.com/photo-1676312830459-f6f13dfdd899?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    rotation: "7deg",
  },
];

export default function CaptionedPhotoStack({
  data = DEFAULT_ACTIVITIES,
  animationDuration = "0.66s",
  initialIndex = 0,
  indexLabel = "Entry",
  prevLabel = "Previous entry",
  nextLabel = "Next entry",
  className = "",
}) {
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleNext = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActiveIndex((prev) => (prev + 1) % data.length);
  };

  const handlePrev = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setActiveIndex((prev) => (prev - 1 + data.length) % data.length);
  };

  const handleAnimationEnd = () => {
    setIsAnimating(false);
  };

  const rootClass = `flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-black px-4 py-10 sm:px-8 ${className}`;

  if (!mounted) {
    return (
      <div className={rootClass}>
        <div className="mx-auto h-80 w-full max-w-3xl animate-pulse rounded-3xl border border-white/10 bg-white/[0.03]" />
      </div>
    );
  }

  const total = String(data.length).padStart(2, "0");

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=DM+Sans:wght@300;400&display=swap');
        @keyframes moveOutIn {
          50% {
            transform: translate3d(-112%, 0, 0) scale3d(1.06, 1.06, 1) rotate(-6deg);
          }
          100% {
            transform: translate3d(0, 0, 0) scale3d(1, 1, 1) rotate(var(--rot, 0deg));
          }
        }
      `}</style>

      <div className={rootClass}>
        <div className="group relative mx-auto w-full max-w-3xl select-none rounded-3xl bg-black p-6 antialiased sm:p-8 md:p-12">
          <div className="grid grid-cols-1 items-center gap-12 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-10 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:gap-14">
            <div className="relative mx-auto aspect-square w-full max-w-[17rem] sm:max-w-none">
              {data.map((item, idx) => {
                const isActive = idx === activeIndex;
                const computeZIndex = isActive
                  ? data.length + 2
                  : data.length - idx;

                return (
                  <div
                    key={idx}
                    onAnimationEnd={isActive ? handleAnimationEnd : undefined}
                    style={{
                      "--rot": isAnimating && isActive ? "0deg" : item.rotation,
                      "--dur": animationDuration,
                      zIndex: computeZIndex,
                      transform: "rotate(var(--rot, 0deg))",
                    }}
                    className={`absolute inset-0 origin-center overflow-hidden rounded-2xl border bg-black transition-all duration-500 ease-out ${isActive
                        ? "scale-100 border-white/70 opacity-100"
                        : "scale-95 border-white/25 opacity-90"
                      } ${isActive && isAnimating
                        ? "animate-[moveOutIn_var(--dur)_cubic-bezier(0.34,1.56,0.64,1)_forwards]"
                        : ""
                      }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      draggable={false}
                      className="pointer-events-none h-full w-full scale-100 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                    />
                    {!isActive && <div className="absolute inset-0 bg-black/40" />}
                  </div>
                );
              })}
            </div>

            <div className="flex min-w-0 flex-col gap-8 sm:gap-10">
              <div
                className={`${SANS} flex items-center gap-4 text-[0.65rem] font-light uppercase tracking-[0.3em] text-white/50`}
              >
                <span className="tabular-nums">
                  {indexLabel} {String(activeIndex + 1).padStart(2, "0")} / {total}
                </span>
              </div>

              <div className="grid">
                {data.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={idx}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 flex flex-col gap-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isActive
                          ? "translate-x-0 opacity-100"
                          : "pointer-events-none -translate-x-4 opacity-0"
                        }`}
                    >
                      <h3
                        className={`${SERIF} m-0 text-4xl font-light leading-[0.95] tracking-tight text-white sm:text-5xl md:text-6xl`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`${SANS} m-0 max-w-sm text-sm font-light leading-relaxed text-white/55`}
                      >
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <nav className="relative z-50 flex items-center gap-6">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={prevLabel}
                    className="group/btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-transparent text-white outline-none transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:ring-1 focus-visible:ring-white/70 active:scale-95"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="h-4 w-4 transition-transform duration-200 group-hover/btn:-translate-x-0.5"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={nextLabel}
                    className="group/btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-transparent text-white outline-none transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:ring-1 focus-visible:ring-white/70 active:scale-95"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {data.map((_, i) => (
                    <span
                      key={i}
                      className={`h-px transition-all duration-500 ${i === activeIndex ? "w-8 bg-white" : "w-3 bg-white/25"
                        }`}
                    />
                  ))}
                </div>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}