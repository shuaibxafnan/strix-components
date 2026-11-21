"use client";

import { useEffect, useState, useRef } from "react";

const DEFAULT_SLIDES = [
  {
    id: "first-light",
    image:
      "https://images.unsplash.com/photo-1781513747645-757fb2619e57?auto=format&fit=crop&w=1600&q=80",
    title: "First Light",
    subtitle: "Morning",
    description: "Start before the world wakes up",
  },
  {
    id: "long-ridge",
    image:
      "https://images.unsplash.com/photo-1780163930838-1502715c3bc1?auto=format&fit=crop&w=1600&q=80",
    title: "Long Ridge",
    subtitle: "Afternoon",
    description: "Follow the line to the edge",
  },
  {
    id: "still-water",
    image:
      "https://images.unsplash.com/photo-1780269579991-79bc18ee6f56?auto=format&fit=crop&w=1600&q=80",
    title: "Still Water",
    subtitle: "Evening",
    description: "Stay until the light goes quiet",
  },
];

export default function VoyageSlider({
  slidesData = DEFAULT_SLIDES,
  slideWidth = "clamp(160px,28vw,380px)",
  mobileSlideWidth = "62vw",
  slideAspect = "1/1",
  transitionDuration = "800ms",
  backgroundColor = "#0a0a0a",
  textColor = "#ffffff",
  loadingLabel = "Syncing Environments",
  prevLabel = "Previous Slide",
  nextLabel = "Next Slide",
  swipe = true,
  className = "",
}) {
  const [mounted, setMounted] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const containerRef = useRef(null);
  const rafInstanceRef = useRef(null);
  const tiltInstancesRef = useRef([]);

  const wrap = (n, max) => (n + max) % max;
  const lerp = (a, b, t) => a + (b - a) * t;

  class Raf {
    constructor() {
      this.rafId = 0;
      this.callbacks = [];
      this.raf = this.raf.bind(this);
      this.start();
    }
    start() {
      this.raf();
    }
    stop() {
      cancelAnimationFrame(this.rafId);
    }
    raf() {
      this.callbacks.forEach(({ callback }) => callback());
      this.rafId = requestAnimationFrame(this.raf);
    }
    add(callback, id) {
      this.callbacks.push({ callback, id });
    }
    remove(id) {
      this.callbacks = this.callbacks.filter((item) => item.id !== id);
    }
  }

  class Vec2 {
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    set(x, y) {
      this.x = x;
      this.y = y;
    }
    lerp(v, t) {
      this.x = lerp(this.x, v.x, t);
      this.y = lerp(this.y, v.y, t);
    }
  }

  const createTilt = (triggerEl, targetEls) => {
    let lerpAmount = 0.06;
    const rotDeg = { current: new Vec2(), target: new Vec2() };
    const bgPos = { current: new Vec2(), target: new Vec2() };
    const uniqueRafId = Math.random().toString(36).substring(2, 9);

    const ticker = () => {
      rotDeg.current.lerp(rotDeg.target, lerpAmount);
      bgPos.current.lerp(bgPos.target, lerpAmount);

      targetEls.forEach((el) => {
        if (!el) return;
        el.style.setProperty("--rotX", `${rotDeg.current.y.toFixed(2)}deg`);
        el.style.setProperty("--rotY", `${rotDeg.current.x.toFixed(2)}deg`);
        el.style.setProperty("--bgPosX", `${bgPos.current.x.toFixed(2)}%`);
        el.style.setProperty("--bgPosY", `${bgPos.current.y.toFixed(2)}%`);
      });
    };

    const onMouseMove = (e) => {
      lerpAmount = 0.1;
      const rect = triggerEl.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;

      targetEls.forEach((el) => {
        if (!el) return;
        const ox = (offsetX - rect.width * 0.5) / (Math.PI * 3);
        const oy = -(offsetY - rect.height * 0.5) / (Math.PI * 4);
        rotDeg.target.set(ox, oy);
        bgPos.target.set(-ox * 0.3, oy * 0.3);
      });
    };

    const onMouseLeave = () => {
      lerpAmount = 0.06;
      rotDeg.target.set(0, 0);
      bgPos.target.set(0, 0);
    };

    triggerEl.addEventListener("mousemove", onMouseMove);
    triggerEl.addEventListener("mouseleave", onMouseLeave);

    if (rafInstanceRef.current) {
      rafInstanceRef.current.add(ticker, uniqueRafId);
    }

    return {
      destroy: () => {
        triggerEl.removeEventListener("mousemove", onMouseMove);
        triggerEl.removeEventListener("mouseleave", onMouseLeave);
        if (rafInstanceRef.current) {
          rafInstanceRef.current.remove(uniqueRafId);
        }
      },
    };
  };

  useEffect(() => {
    setMounted(true);
    rafInstanceRef.current = new Raf();

    return () => {
      if (rafInstanceRef.current) rafInstanceRef.current.stop();
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;
    let tiltTimeout = null;
    const uniqueProgressId = "loader_progress_loop";

    import("imagesloaded")
      .then((mod) => {
        const imagesLoaded = mod.default || mod;
        if (cancelled || !imagesLoaded || !containerRef.current) return;

        const imgElements = containerRef.current.querySelectorAll("img");
        const totalImages = imgElements.length;

        if (totalImages === 0) {
          setIsLoaded(true);
          return;
        }

        let loadedCount = 0;
        let progressTracking = { current: 0, target: 0 };

        imgElements.forEach((img) => {
          const imgLoader = imagesLoaded(img);
          imgLoader.on("always", () => {
            loadedCount++;
            progressTracking.target = loadedCount / totalImages;
          });
        });

        rafInstanceRef.current.add(() => {
          progressTracking.current = lerp(
            progressTracking.current,
            progressTracking.target,
            0.06,
          );
          const percentInt = Math.round(progressTracking.current * 100);

          setLoadingProgress(percentInt);

          if (percentInt >= 100) {
            setIsLoaded(true);
            rafInstanceRef.current.remove(uniqueProgressId);

            tiltTimeout = setTimeout(() => {
              const slideWrappers =
                containerRef.current.querySelectorAll("[data-slide-item]");
              slideWrappers.forEach((slideNode, idx) => {
                const innerSlide =
                  slideNode.querySelector("[data-slide-inner]");
                const infoNode = containerRef.current.querySelector(
                  `[data-info-inner="${idx}"]`,
                );
                if (innerSlide && infoNode) {
                  const instance = createTilt(slideNode, [
                    innerSlide,
                    infoNode,
                  ]);
                  tiltInstancesRef.current.push(instance);
                }
              });
            }, 100);
          }
        }, uniqueProgressId);
      })
      .catch((err) => console.error("Voyage Slider setup failed:", err));

    return () => {
      cancelled = true;
      clearTimeout(tiltTimeout);
      if (rafInstanceRef.current) rafInstanceRef.current.remove(uniqueProgressId);
      tiltInstancesRef.current.forEach((inst) => inst.destroy?.());
      tiltInstancesRef.current = [];
    };
  }, [mounted, slidesData]);

  useEffect(() => {
    const el = containerRef.current;
    if (!mounted || !swipe || !el) return;
    let x = 0;
    let y = 0;
    const onStart = (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    };
    const onEnd = (e) => {
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      const total = slidesData.length;
      setCurrentIndex((prev) => (prev + (dx < 0 ? 1 : -1) + total) % total);
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
    };
  }, [mounted, swipe, slidesData.length]);

  if (!mounted) {
    return <div className="fixed inset-0" style={{ backgroundColor }} />;
  }

  const prevIdx = wrap(currentIndex - 1, slidesData.length);
  const nextIdx = wrap(currentIndex + 1, slidesData.length);

  const handleStep = (direction) => {
    setCurrentIndex((prev) => wrap(prev + direction, slidesData.length));
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex min-h-screen w-full items-center justify-center overflow-hidden py-10 font-sans antialiased [--slide-width:var(--sw-m)] md:h-screen md:py-0 md:[--slide-width:var(--sw-d)] touch-pan-y ${className}`}
      style={{
        "--sw-d": slideWidth,
        "--sw-m": mobileSlideWidth,
        "--slide-aspect": slideAspect,
        "--slide-transition-duration": transitionDuration,
        backgroundColor,
        color: textColor,
      }}
    >
      {slidesData.map((slide, i) => {
        const state =
          i === currentIndex
            ? "opacity-100"
            : i === nextIdx
              ? "translate-x-10 opacity-0"
              : i === prevIdx
                ? "-translate-x-10 opacity-0"
                : "opacity-0";

        return (
          <div
            key={`bg-${slide.id}`}
            style={{ "--bg": `url(${slide.image})` }}
            className={`pointer-events-none fixed inset-[-20%] z-0 bg-[image:var(--bg)] bg-cover bg-center transition-all duration-[var(--slide-transition-duration)] before:absolute before:inset-0 before:bg-black/75 before:backdrop-blur-md ${state}`}
          />
        );
      })}

      <div className="relative z-10 flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-6 px-4 md:w-[calc(3*var(--slide-width))] md:flex-nowrap md:justify-between md:gap-0">
        <button
          onClick={() => handleStep(-1)}
          aria-label={prevLabel}
          className="group z-50 flex h-12 w-12 items-center justify-center rounded-full opacity-60 ring-1 ring-white/25 transition-opacity hover:opacity-100 md:ring-0"
        >
          <svg
            className="w-10 h-10 fill-none stroke-2 transition-transform group-hover:-translate-x-0.5"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="relative order-first grid w-full basis-full place-items-center md:order-none md:flex-1 md:basis-auto">
          <div className="w-full h-full grid place-items-center [grid-area:1/-1] pointer-events-none z-10">
            {slidesData.map((slide, i) => {
              const isCurrent = i === currentIndex;
              const isNext = i === nextIdx;
              const isPrev = i === prevIdx;

              let placementStyles =
                "opacity-0 scale-75 blur-md pointer-events-none";
              let zIndexClass = "z-10";

              if (isCurrent) {
                placementStyles =
                  "translate-x-0 scale-105 rotate-0 opacity-100 blur-none pointer-events-auto";
                zIndexClass = "z-30";
              } else if (isNext) {
                placementStyles =
                  "translate-x-[calc(0.75*var(--slide-width))] -rotate-6 scale-90 opacity-60 blur-[2px]";
                zIndexClass = "z-20";
              } else if (isPrev) {
                placementStyles =
                  "translate-x-[calc(-0.75*var(--slide-width))] rotate-6 scale-90 opacity-60 blur-[2px]";
                zIndexClass = "z-20";
              }

              return (
                <div
                  key={`slide-${slide.id}`}
                  data-slide-item
                  className={`w-[var(--slide-width)] aspect-[var(--slide-aspect)] select-none [perspective:1200px] [grid-area:1/-1] transition-all duration-[var(--slide-transition-duration)] ${placementStyles} ${zIndexClass}`}
                >
                  <div
                    data-slide-inner
                    className="w-full h-full relative [transform-style:preserve-3d] [backface-visibility:hidden] [transform:rotateX(var(--rotX,0deg))_rotateY(var(--rotY,0deg))]"
                  >
                    <div className="w-full h-full relative shadow-2xl [transform:translateZ(0px)] [mask-image:linear-gradient(white,white)]">
                      <img
                        className={`absolute inset-0 h-full w-full object-cover [transform:scale(1.15)_translate3d(var(--bgPosX,0%),var(--bgPosY,0%),0px)] [backface-visibility:hidden] transition-all duration-300 ${isCurrent ? "brightness-[0.85]" : "brightness-[0.45]"
                          }`}
                        src={slide.image}
                        alt={slide.title}
                        loading="eager"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full h-full grid place-items-center [grid-area:1/-1] pointer-events-none z-40">
            {slidesData.map((slide, i) => {
              const isCurrent = i === currentIndex;

              return (
                <div
                  key={`info-${slide.id}`}
                  className="w-[var(--slide-width)] aspect-[var(--slide-aspect)] select-none [perspective:1200px] [grid-area:1/-1] relative"
                >
                  <div
                    data-info-inner={i}
                    className="w-full h-full relative [transform-style:preserve-3d] [transform:rotateX(var(--rotX,0deg))_rotateY(var(--rotY,0deg))]"
                  >
                    <div className="absolute left-[-5%] bottom-[12%] h-fit pointer-events-none [transform:translateZ(60px)] z-50">
                      <div className="overflow-hidden font-bold uppercase tracking-wider text-[calc(1.4rem+1cqw)] leading-none drop-shadow-md">
                        <span
                          className={`block transition-all duration-[var(--slide-transition-duration)] delay-100 ${isCurrent
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-full"
                            }`}
                        >
                          {slide.title}
                        </span>
                      </div>

                      <div className="overflow-hidden font-semibold text-neutral-200 uppercase tracking-wide text-[calc(0.9rem+0.5cqw)] mt-1.5 ml-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
                        <span
                          className={`block transition-all duration-[var(--slide-transition-duration)] delay-150 ${isCurrent
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-full"
                            }`}
                        >
                          {slide.subtitle}
                        </span>
                      </div>

                      <div className="overflow-hidden font-light text-neutral-300 text-xs tracking-normal mt-2 ml-1.5 font-serif italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
                        <span
                          className={`block transition-all duration-[var(--slide-transition-duration)] delay-200 ${isCurrent
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-full"
                            }`}
                        >
                          {slide.description}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => handleStep(1)}
          aria-label={nextLabel}
          className="group z-50 flex h-12 w-12 items-center justify-center rounded-full opacity-60 ring-1 ring-white/25 transition-opacity hover:opacity-100 md:ring-0"
        >
          <svg
            className="w-10 h-10 fill-none stroke-2 transition-transform group-hover:translate-x-0.5"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      <div
        className={`fixed inset-0 grid place-items-center transition-opacity duration-500 z-[9999] pointer-events-none ${isLoaded ? "opacity-0" : "opacity-100"
          }`}
        style={{ backgroundColor, color: textColor }}
      >
        <div className="text-center space-y-2">
          <span className="block font-black tracking-widest text-4xl md:text-6xl uppercase select-none">
            {loadingProgress}%
          </span>
          <span className="block text-[10px] uppercase text-neutral-500 tracking-[0.3em] animate-pulse">
            {loadingLabel}
          </span>
        </div>
      </div>
    </div>
  );
}