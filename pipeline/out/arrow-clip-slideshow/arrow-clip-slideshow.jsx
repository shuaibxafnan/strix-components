"use client";

import { useEffect, useId, useRef, useState } from "react";

const DEFAULT_SLIDES = [
  {
    image:
      "https://images.unsplash.com/photo-1781513747645-757fb2619e57?auto=format&fit=crop&w=1600&q=80",
    rows: [
      [{ text: "Time at " }, { text: "the harbour", style: "em" }],
      [
        { text: "before the " },
        { text: "boats", style: "strong" },
        { text: " leave" },
      ],
    ],
    caption: "Six a.m., cold coffee, and nothing on the water yet.",
    linkLabel: "Read more",
    linkHref: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1780163930838-1502715c3bc1?auto=format&fit=crop&w=1600&q=80",
    rows: [
      [{ text: "A quiet " }, { text: "room", style: "strong" }],
      [
        { text: "with the " },
        { text: "windows", style: "em" },
        { text: " open" },
      ],
    ],
    caption: "Dust in the light and a radio somewhere down the hall.",
    linkLabel: "Read more",
    linkHref: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1780269579991-79bc18ee6f56?auto=format&fit=crop&w=1600&q=80",
    rows: [
      [{ text: "Where the " }, { text: "road", style: "em" }],
      [{ text: "runs " }, { text: "out", style: "strong" }],
    ],
    caption: "Forty kilometres of nothing, and the best lunch of the year.",
    linkLabel: "Read more",
    linkHref: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1611419010196-a360856fc42f?auto=format&fit=crop&w=1600&q=80",
    rows: [
      [{ text: "Late " }, { text: "summer", style: "strong" }],
      [
        { text: "in a " },
        { text: "borrowed", style: "em" },
        { text: " town" },
      ],
    ],
    caption: "Long tables, loud neighbours and a language we mostly guessed.",
    linkLabel: "Read more",
    linkHref: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1490682143684-14369e18dce8?auto=format&fit=crop&w=1600&q=80",
    rows: [
      [{ text: "First " }, { text: "snow", style: "em" }],
      [
        { text: "on the " },
        { text: "high", style: "strong" },
        { text: " pass" },
      ],
    ],
    caption: "The last bus turned back. We kept walking.",
    linkLabel: "Read more",
    linkHref: "#",
  },
];

export default function ArrowClipSlideshow({
  slides = DEFAULT_SLIDES,
  bgColor = "#000",
  textColor = "#fff",
  frameColor = "#ff5ba4",
  prevLabel = "Previous slide",
  nextLabel = "Next slide",
  showNav = true,
  showIndex = true,
  clipInitial = "polygon(100% 0%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 0% 0%)",
  clipFinalRight = "polygon(75% 10%, 90% 50%, 75% 90%, 10% 90%, 20% 50%, 10% 10%)",
  clipFinalLeft = "polygon(90% 10%, 75% 50%, 90% 90%, 30% 90%, 10% 50%, 30% 10%)",
  clipFinalRightMobile = "polygon(78% 29%, 95% 50%, 78% 71%, 5% 71%, 16% 50%, 5% 29%)",
  clipFinalLeftMobile = "polygon(95% 29%, 84% 50%, 95% 71%, 22% 71%, 5% 50%, 22% 29%)",
  mobileBreakpoint = 768,
  clipOutDuration = 0.7,
  clipOutEase = "expo",
  clipInDuration = 0.7,
  clipInEase = "expo.inOut",
  clipInDelay = 0.7,
  slideOutDuration = 0.5,
  slideOutEase = "expo.inOut",
  slideOutDelay = 0.4,
  slideInDuration = 0.5,
  slideInEase = "expo",
  slideInDelay = 0.7,
  textOutDuration = 1,
  textOutEase = "power3",
  textInDuration = 1.5,
  textInEase = "expo.inOut",
  textInDelay = 0.4,
  textStagger = 0.1,
  linkFadeDuration = 0.5,
  linkFadeDelay = 1,
  imgParallax = 100,
  autoplay = false,
  autoplayDelay = 5000,
  enableKeyboard = true,
  enableWheel = false,
  headlineSize = "clamp(2.25rem,6vw,5.5rem)",
  accentSize = "clamp(2.5rem,7.5vw,6.75rem)",
  serifFamily = "'Instrument Serif', Georgia, serif",
  sansFamily = "'Geist', system-ui, sans-serif",
  fontUrl = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300;400;500&display=swap",
  height = "100vh",
  className = "",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const cls = "ssr" + uid;

  const rootRef = useRef(null);
  const gsapRef = useRef(null);
  const animatingRef = useRef(false);
  const currentRef = useRef(0);
  const navigateRef = useRef(null);

  const [current, setCurrent] = useState(0);
  const [ready, setReady] = useState(false);

  const total = slides.length;

  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: " + mobileBreakpoint + "px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: " + mobileBreakpoint + "px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [mobileBreakpoint]);

  const activeClipFinalRight = isMobile ? clipFinalRightMobile : clipFinalRight;
  const activeClipFinalLeft = isMobile ? clipFinalLeftMobile : clipFinalLeft;

  useEffect(() => {
    let cancelled = false;

    import("gsap")
      .then((mod) => {
        if (cancelled) return;
        const gsap = mod.gsap || mod.default;
        const root = rootRef.current;
        if (!gsap || !root) return;

        gsapRef.current = gsap;

        const slideEls = Array.from(
          root.querySelectorAll("." + cls + "-slide"),
        );
        if (!slideEls.length) return;

        const parts = slideEls.map((el) => ({
          el,
          imgWrap: el.querySelector("." + cls + "-imgwrap"),
          img: el.querySelector("." + cls + "-img"),
          text: el.querySelectorAll("." + cls + "-row > span"),
          link: el.querySelector("." + cls + "-link"),
        }));

        gsap.set(parts[currentRef.current].imgWrap, {
          clipPath: clipInitial,
        });
        setReady(true);

        const navigate = (direction) => {
          if (animatingRef.current) return false;
          animatingRef.current = true;

          const currentSlide = parts[currentRef.current];
          const nextIndex =
            direction === "next"
              ? currentRef.current < total - 1
                ? currentRef.current + 1
                : 0
              : currentRef.current > 0
                ? currentRef.current - 1
                : total - 1;
          currentRef.current = nextIndex;
          const upcomingSlide = parts[nextIndex];
          const isNext = direction === "next";
          const clipFinal = isNext ? activeClipFinalRight : activeClipFinalLeft;

          gsap
            .timeline({
              onStart: () => upcomingSlide.el.classList.add(cls + "-current"),
              onComplete: () => {
                animatingRef.current = false;
                currentSlide.el.classList.remove(cls + "-current");
              },
            })
            .addLabel("start", 0)
            .set(
              upcomingSlide.imgWrap,
              { x: isNext ? "-100%" : "100%", clipPath: clipFinal },
              "start",
            )
            .set(upcomingSlide.el, { opacity: 1 }, "start")
            .set(
              upcomingSlide.img,
              { x: isNext ? imgParallax + "%" : -imgParallax + "%" },
              "start",
            )
            .set(upcomingSlide.text, { y: isNext ? "100%" : "-100%" }, "start")
            .set(upcomingSlide.link, { opacity: 0 }, "start")
            .to(
              currentSlide.imgWrap,
              {
                duration: clipOutDuration,
                ease: clipOutEase,
                clipPath: clipFinal,
                rotation: 0.001,
              },
              "start",
            )
            .to(
              currentSlide.text,
              {
                duration: textOutDuration,
                ease: textOutEase,
                y: isNext ? "-100%" : "100%",
              },
              "start",
            )
            .to(
              currentSlide.link,
              { duration: 0.5, ease: textOutEase, opacity: 0 },
              "start",
            )
            .to(
              currentSlide.imgWrap,
              {
                duration: slideOutDuration,
                ease: slideOutEase,
                x: isNext ? "100%" : "-100%",
                rotation: 0.001,
              },
              "start+=" + slideOutDelay,
            )
            .to(
              currentSlide.img,
              {
                duration: slideOutDuration,
                ease: slideOutEase,
                x: isNext ? -imgParallax + "%" : imgParallax + "%",
              },
              "start+=" + slideOutDelay,
            )
            .to(
              upcomingSlide.imgWrap,
              {
                duration: slideInDuration,
                ease: slideInEase,
                x: "0%",
                rotation: 0.001,
              },
              "start+=" + slideInDelay,
            )
            .to(
              upcomingSlide.img,
              { duration: slideInDuration, ease: slideInEase, x: "0%" },
              "start+=" + slideInDelay,
            )
            .to(
              upcomingSlide.imgWrap,
              {
                duration: clipInDuration,
                ease: clipInEase,
                clipPath: clipInitial,
              },
              "start+=" + clipInDelay,
            )
            .to(
              upcomingSlide.text,
              {
                duration: textInDuration,
                ease: textInEase,
                y: "0%",
                rotation: 0.001,
                stagger: isNext ? textStagger : -textStagger,
              },
              "start+=" + textInDelay,
            )
            .to(
              upcomingSlide.link,
              {
                duration: linkFadeDuration,
                ease: "power3.in",
                opacity: 1,
              },
              "start+=" + linkFadeDelay,
            );

          setCurrent(nextIndex);
        };

        navigateRef.current = navigate;
      })
      .catch(() => { });

    return () => {
      cancelled = true;
      navigateRef.current = null;
      animatingRef.current = false;
      if (gsapRef.current && rootRef.current) {
        gsapRef.current.killTweensOf(rootRef.current.querySelectorAll("*"));
      }
    };
  }, [
    cls,
    total,
    clipInitial,
    activeClipFinalRight,
    activeClipFinalLeft,
    clipOutDuration,
    clipOutEase,
    clipInDuration,
    clipInEase,
    clipInDelay,
    slideOutDuration,
    slideOutEase,
    slideOutDelay,
    slideInDuration,
    slideInEase,
    slideInDelay,
    textOutDuration,
    textOutEase,
    textInDuration,
    textInEase,
    textInDelay,
    textStagger,
    linkFadeDuration,
    linkFadeDelay,
    imgParallax,
  ]);

  useEffect(() => {
    if (!enableKeyboard) return;
    const onKey = (e) => {
      if (!navigateRef.current) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown")
        navigateRef.current("next");
      if (e.key === "ArrowLeft" || e.key === "ArrowUp")
        navigateRef.current("prev");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enableKeyboard]);

  useEffect(() => {
    if (!enableWheel) return;
    const root = rootRef.current;
    if (!root) return;
    let locked = false;
    let timer;
    const onWheel = (e) => {
      if (locked || !navigateRef.current) return;
      locked = true;
      navigateRef.current(e.deltaY > 0 ? "next" : "prev");
      timer = setTimeout(() => {
        locked = false;
      }, 900);
    };
    root.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      clearTimeout(timer);
      root.removeEventListener("wheel", onWheel);
    };
  }, [enableWheel]);

  useEffect(() => {
    if (!autoplay || !ready) return;
    const id = setInterval(() => {
      if (navigateRef.current) navigateRef.current("next");
    }, autoplayDelay);
    return () => clearInterval(id);
  }, [autoplay, autoplayDelay, ready]);

  const pad = (n) => (n < 10 ? "0" + n : String(n));

  const css =
    "." +
    cls +
    "-slide{opacity:0;pointer-events:none;}" +
    "." +
    cls +
    "-slide." +
    cls +
    "-current{opacity:1;pointer-events:auto;}" +
    "." +
    cls +
    "-headline{font-size:" +
    headlineSize +
    ";line-height:1;}" +
    "." +
    cls +
    "-headline em,." +
    cls +
    "-headline strong{font-family:" +
    serifFamily +
    ";font-size:" +
    accentSize +
    ";font-weight:400;}" +
    "." +
    cls +
    "-headline em{font-style:italic;}";

  const circleBtn =
    "grid h-12 w-12 md:h-14 md:w-14 cursor-pointer place-items-center rounded-full border border-[color:var(--as-text)] bg-transparent p-0 text-[color:var(--as-text)] outline-none transition-colors duration-300 hover:bg-[color:var(--as-text)] hover:text-[color:var(--as-bg)] focus-visible:bg-[color:var(--as-text)] focus-visible:text-[color:var(--as-bg)]";

  return (
    <div
      ref={rootRef}
      className={
        "relative w-full overflow-hidden antialiased " + className
      }
      style={{
        backgroundColor: bgColor,
        color: textColor,
        height,
        fontFamily: sansFamily,
        "--as-text": textColor,
        "--as-bg": bgColor,
      }}
    >
      <link rel="stylesheet" href={fontUrl} />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div className="pointer-events-none absolute inset-0 z-50">
        {showIndex && (
          <div className="absolute inset-x-0 top-0 flex items-center justify-end px-6 pt-6 md:px-[6vw] md:pt-8">
            <div className="flex items-center gap-3 text-xs tabular-nums tracking-[0.2em] md:gap-4 md:text-sm">
              <span style={{ color: frameColor }}>{pad(current + 1)}</span>
              <span className="relative h-px w-12 md:w-20">
                <span
                  className="absolute inset-0 opacity-30"
                  style={{ backgroundColor: textColor }}
                />
                <span
                  className="absolute inset-0 origin-left transition-transform duration-700 ease-out"
                  style={{
                    backgroundColor: frameColor,
                    transform: "scaleX(" + (current + 1) / total + ")",
                  }}
                />
              </span>
              <span className="opacity-60">{pad(total)}</span>
            </div>
          </div>
        )}

        {showNav && (
          <div className="pointer-events-auto absolute bottom-8 right-6 flex gap-3 md:bottom-[9vh] md:right-[6vw]">
            <button
              type="button"
              aria-label={prevLabel}
              onClick={() => navigateRef.current && navigateRef.current("prev")}
              className={circleBtn}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5M11 5l-7 7 7 7" />
              </svg>
            </button>

            <button
              type="button"
              aria-label={nextLabel}
              onClick={() => navigateRef.current && navigateRef.current("next")}
              className={circleBtn}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div
        className="relative w-full overflow-hidden"
        style={{ height, backgroundColor: bgColor }}
      >
        {slides.map((slide, i) => (
          <figure
            key={i}
            className={
              cls +
              "-slide absolute left-0 top-0 m-0 flex h-full w-full items-end justify-start" +
              (i === 0 ? " " + cls + "-current" : "")
            }
          >
            <div
              className={
                cls +
                "-imgwrap absolute left-0 top-0 h-full w-full overflow-hidden will-change-transform"
              }
            >
              <div
                className={
                  cls +
                  "-img absolute left-0 top-0 h-full w-full bg-cover bg-center bg-no-repeat will-change-transform"
                }
                style={{ backgroundImage: "url(" + slide.image + ")" }}
              />
            </div>

            <figcaption className="relative w-full cursor-default px-6 pb-8 text-left md:px-[6vw] md:pb-[9vh]">
              <h2
                className={
                  cls +
                  "-headline m-0 font-light tracking-[-0.02em] [&_strong]:font-normal"
                }
              >
                {slide.rows.map((row, r) => (
                  <span
                    key={r}
                    className={
                      cls +
                      "-row relative block overflow-hidden whitespace-nowrap"
                    }
                  >
                    <span className="relative block py-2">
                      {row.map((seg, s) =>
                        seg.style === "em" ? (
                          <em key={s}>{seg.text}</em>
                        ) : seg.style === "strong" ? (
                          <strong key={s}>{seg.text}</strong>
                        ) : (
                          <span key={s}>{seg.text}</span>
                        ),
                      )}
                    </span>
                  </span>
                ))}
              </h2>

              {slide.caption ? (
                <p
                  className={
                    cls + "-row relative mt-5 block max-w-[34ch] overflow-hidden"
                  }
                >
                  <span className="relative block text-base font-light leading-snug opacity-70 md:text-lg">
                    {slide.caption}
                  </span>
                </p>
              ) : null}

              <a
                href={slide.linkHref || "#"}
                className={
                  cls +
                  "-link relative mt-6 inline-flex items-center gap-3 rounded-full border border-[color:var(--as-text)] px-6 py-3 text-base font-light no-underline outline-none transition-colors duration-300 hover:bg-[color:var(--as-text)] hover:text-[color:var(--as-bg)] focus-visible:bg-[color:var(--as-text)] focus-visible:text-[color:var(--as-bg)] md:mt-8 md:text-lg"
                }
              >
                <span>{slide.linkLabel || "Explore"}</span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}