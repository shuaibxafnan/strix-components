"use client";

import { useEffect, useId, useRef } from "react";

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1780163930838-1502715c3bc1?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1780269579991-79bc18ee6f56?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1611419010196-a360856fc42f?auto=format&fit=crop&w=1200&q=80",
];

const DEFAULT_SLIDES = [
  {
    kicker: "Reykjavik, Iceland",
    title: "Northern Quiet",
    meta: ["Shot over 12 days", "Leica, Q2"],
    imageIndex: 0,
  },
  {
    kicker: "Marrakesh, Morocco",
    title: "Salt and Terracotta",
    meta: ["Shot over 8 days", "Nikon, Z6 II"],
    imageIndex: 1,
  },
  {
    kicker: "Hokkaido, Japan",
    title: "Winter Ledger",
    meta: ["Shot over 15 days", "Ricoh, GR III"],
    imageIndex: 2,
  },
];

const OPEN_CLIP = "polygon(0 0, 0 100%, 100% 100%, 100% 0)";
const CLOSED_CLIP = "polygon(0 0, 0 0%, 100% 0%, 100% 0)";

const loadFont = (href) => {
  if (document.querySelector(`link[data-id="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.setAttribute("data-id", href);
  document.head.appendChild(link);
};

export default function ClippedScrollGallery({
  images = DEFAULT_IMAGES,
  imageAlts = [],
  slides = DEFAULT_SLIDES,
  bgColor = "#0a0a0a",
  textColor = "#f5f5f5",
  showIntro = true,
  introTitle = "Qorvex",
  introHint = "Scroll down",
  showOutro = true,
  outroText = "End of transition",
  outroLabel = "FIN",
  scrollLength = 3,
  scrub = 1,
  blurAmount = 12,
  blurScale = 1.1,
  thumbAspect = "1/1",
  titleFontFamily = "'Playfair Display', serif",
  bodyFontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  labelFontFamily = "'Space Mono', monospace",
  className = "",
}) {
  const uid = useId().replace(/[:]/g, "");

  const rootRef = useRef(null);
  const outerRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    loadFont(
      "https://fonts.googleapis.com/css2?family=Playfair+Display:ital@0;1&family=Space+Mono:wght@400;700&display=swap",
    );

    let ctx;
    let cancelled = false;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !rootRef.current) return;

      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const sections = gsap.utils.toArray(`.pg-section-${uid}`);
        const thumbs = gsap.utils.toArray(`.pg-thumb-${uid}`);

        if (stageRef.current && sections.length > 1) {
          sections.slice(0, -1).forEach((section) => {
            gsap.set(section, { clipPath: OPEN_CLIP });
          });
          thumbs.slice(0, -1).forEach((thumb) => {
            gsap.set(thumb, { clipPath: OPEN_CLIP });
          });

          const sectionTl = gsap.timeline({
            scrollTrigger: {
              trigger: outerRef.current,
              start: "top top",
              end: () => "+=" + window.innerHeight * scrollLength,
              scrub: true,
              pin: stageRef.current,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          sections.slice(0, -1).forEach((section) => {
            sectionTl.to(section, { clipPath: CLOSED_CLIP, ease: "none" });
          });

          const thumbTl = gsap.timeline({
            scrollTrigger: {
              trigger: outerRef.current,
              start: "top top",
              end: () => "+=" + window.innerHeight * scrollLength,
              scrub,
              invalidateOnRefresh: true,
            },
          });

          thumbs.slice(0, -1).forEach((thumb) => {
            thumbTl.to(thumb, { clipPath: CLOSED_CLIP, ease: "none" });
          });
        }

        ScrollTrigger.refresh();
      }, rootRef);
    })();

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
    };
  }, [uid, scrollLength, scrub, slides]);

  const outerHeight = `${(scrollLength + 1) * 100}vh`;

  return (
    <div
      ref={rootRef}
      className={`relative z-[1] flex w-full flex-col ${className}`}
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      {showIntro && (
        <div className="grid h-dvh place-items-center px-6 text-center">
          <div className="flex flex-col items-center gap-6">
            <h1
              className="leading-[0.9] tracking-tight"
              style={{
                fontFamily: titleFontFamily,
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
              }}
            >
              {introTitle}
            </h1>
            <div className="flex flex-col items-center gap-3">
              <span
                className="text-sm uppercase tracking-[0.2em] opacity-60"
                style={{ fontFamily: bodyFontFamily }}
              >
                {introHint}
              </span>
              <svg
                viewBox="0 0 16 9"
                className={`${uid}-chevron h-2.5 w-4 opacity-60`}
                fill="none"
              >
                <path
                  d="M1 1l7 7 7-7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      )}

      <div ref={outerRef} style={{ height: outerHeight }}>
        <div
          ref={stageRef}
          className="relative h-dvh w-full overflow-hidden"
        >
          <div
            className="absolute left-6 top-20 z-10 w-[55%] overflow-hidden sm:left-12 sm:w-[40%] lg:left-[7.5%] lg:top-1/2 lg:w-[35%] lg:-translate-y-1/2"
            style={{ aspectRatio: thumbAspect }}
          >
            {slides.map((slide, i) => (
              <div
                key={i}
                className={`pg-thumb-${uid} absolute inset-0`}
                style={{ zIndex: slides.length - i }}
              >
                <img
                  src={images[slide.imageIndex % images.length]}
                  alt={imageAlts[slide.imageIndex % images.length] ?? ""}
                  draggable={false}
                  className="block h-full w-full select-none object-cover"
                />
              </div>
            ))}
          </div>

          {slides.map((slide, i) => (
            <section
              key={i}
              className={`pg-section-${uid} absolute inset-0 h-dvh max-w-full overflow-hidden`}
              style={{ zIndex: slides.length - i }}
            >
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img
                  src={images[slide.imageIndex % images.length]}
                  alt={imageAlts[slide.imageIndex % images.length] ?? ""}
                  draggable={false}
                  className="block h-full w-full select-none object-cover"
                  style={{
                    filter: `blur(${blurAmount}px) brightness(0.6)`,
                    transform: `scale(${blurScale})`,
                  }}
                />
              </div>

              <div className="relative z-[1] flex h-full flex-col justify-end gap-8 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] normal-case sm:px-12 lg:ml-[50%] lg:w-1/2 lg:justify-center lg:gap-12 lg:px-16 lg:pb-0">
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs tracking-[0.15em] opacity-50"
                    style={{ fontFamily: labelFontFamily }}
                  >
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(slides.length).padStart(2, "0")}
                  </span>
                  <span
                    className="rounded-full border px-4 py-1.5 text-[0.65rem] uppercase tracking-[0.2em] sm:text-xs"
                    style={{
                      fontFamily: labelFontFamily,
                      borderColor: `${textColor}4d`,
                    }}
                  >
                    {slide.kicker}
                  </span>
                </div>

                <h3
                  className="max-w-3xl leading-[0.9] tracking-tight"
                  style={{
                    fontFamily: titleFontFamily,
                    fontSize: "clamp(2.5rem, 6vw, 6rem)",
                  }}
                >
                  {slide.title}
                </h3>

                <ul className="flex flex-col">
                  {slide.meta.map((line, j) => (
                    <li
                      key={j}
                      className="border-t py-3 text-xs uppercase tracking-[0.15em] opacity-70 sm:text-sm"
                      style={{
                        fontFamily: bodyFontFamily,
                        borderColor: `${textColor}33`,
                      }}
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      </div>

      {showOutro && (
        <div className="grid h-dvh place-items-center px-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <span
              className="text-xs tracking-[0.3em] opacity-40"
              style={{ fontFamily: labelFontFamily }}
            >
              {outroLabel}
            </span>
            <h1
              className="leading-[0.9] tracking-tight opacity-70"
              style={{
                fontFamily: titleFontFamily,
                fontSize: "clamp(1.75rem, 4vw, 3rem)",
              }}
            >
              {outroText}
            </h1>
          </div>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .${uid}-chevron {
              animation: ${uid}-bounce 1.6s ease-in-out infinite;
            }
            @keyframes ${uid}-bounce {
              0%, 100% { transform: translateY(0); opacity: 0.6; }
              50% { transform: translateY(4px); opacity: 0.3; }
            }
          `,
        }}
      />
    </div>
  );
}