"use client";

import { useEffect, useRef, useState } from "react";

const IMG = (n) =>
  `https://raw.githubusercontent.com/shuaibxafnan/vintage-collectibles/refs/heads/main/${n}.png`;

const DEFAULT_SECTIONS = [
  {
    image: IMG("blue"),
    titleLead: "Visual",
    title: "Identity",
    text: "Brand systems.",
    cardColor: "bg-neutral-900",
  },
  {
    image: IMG("red"),
    titleLead: "Digital",
    title: "Products",
    text: "Web and mobile.",
    cardColor: "bg-neutral-800",
  },
  {
    image: IMG("purple"),
    titleLead: "Motion",
    title: "Design",
    text: "Stories in movement.",
    cardColor: "bg-neutral-900",
  },
  {
    image: IMG("green"),
    titleLead: "Editorial",
    title: "Layouts",
    text: "Print and screen.",
    cardColor: "bg-neutral-800",
  },
  {
    image: IMG("black"),
    titleLead: "Spatial",
    title: "Concepts",
    text: "Ideas given form.",
    cardColor: "bg-neutral-900",
  },
  {
    image: IMG("dblue"),
    titleLead: "Creative",
    title: "Direction",
    text: "From vision to launch.",
    cardColor: "bg-neutral-800",
  },
];

const DEFAULT_FONT_FACES = [
  {
    weight: 300,
    url: "https://cdn.jsdelivr.net/fontsource/fonts/dm-sans@latest/latin-300-normal.woff2",
  },
  {
    weight: 500,
    url: "https://cdn.jsdelivr.net/fontsource/fonts/dm-sans@latest/latin-500-normal.woff2",
  },
  {
    weight: 700,
    url: "https://cdn.jsdelivr.net/fontsource/fonts/dm-sans@latest/latin-700-normal.woff2",
  },
];

const pad = (n) => String(n).padStart(2, "0");

export default function StickySectionsDim({
  sections = DEFAULT_SECTIONS,
  heroTitleLead = "Selected",
  heroTitle = "Work",
  heroDescription = "Recent projects.",
  outro = "Let's build something together.",
  fontFamily = "DM Sans",
  fontFaces = DEFAULT_FONT_FACES,
  className = "",
  backgroundColor = "bg-black",
  textColor = "text-white",
  loaderBackground = "bg-black",
  loaderColor = "border-t-white",
  cardRadius = "rounded-md",
  imageSize = "h-[50%]",
  stickyOffset = 0,
  scrollLength = "+=100%",
  dimBrightness = 60,
  dimContrast = 135,
  sectionYPercent = -15,
  imageYPercent = -40,
  imageRotation = -20,
  imageEase = "power1.in",
  keepLastSection = true,
  imageFromContrast = 400,
  imageToContrast = 100,
  imageScrollStart = "top bottom",
  imageScrollEnd = "max",
  smoothScroll = true,
  lerp = 0.2,
  smoothWheel = true,
  showLoader = true,
}) {
  const rootRef = useRef(null);
  const [ready, setReady] = useState(!showLoader);

  useEffect(() => {
    let killed = false;
    let ctx;
    let lenis;
    let tick;
    let gsapRef;

    const preloadImages = () =>
      Promise.all(
        Array.from(rootRef.current.querySelectorAll("img")).map(
          (img) =>
            new Promise((resolve) => {
              if (img.complete) {
                resolve();
                return;
              }
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
            }),
        ),
      );

    const run = async () => {
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/ScrollTrigger");
      const Lenis = smoothScroll ? (await import("lenis")).default : null;
      if (killed) return;

      const gsap = gsapMod.gsap || gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
      if (!rootRef.current) return;
      gsapRef = gsap;
      gsap.registerPlugin(ScrollTrigger);

      await preloadImages();
      if (killed) return;
      setReady(true);

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (smoothScroll && Lenis && !reduceMotion) {
        lenis = new Lenis({ lerp, smoothWheel });
        lenis.on("scroll", ScrollTrigger.update);
        tick = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }

      ctx = gsap.context(() => {
        const panels = gsap.utils.toArray("[data-panel]");
        panels.forEach((el, i) => {
          const isLast = keepLastSection && i === panels.length - 1;
          gsap
            .timeline({
              scrollTrigger: {
                trigger: el,
                start: "top top",
                end: scrollLength,
                scrub: true,
              },
            })
            .to(
              el,
              {
                ease: "none",
                startAt: { filter: "brightness(100%) contrast(100%)" },
                filter: isLast
                  ? "none"
                  : `brightness(${dimBrightness}%) contrast(${dimContrast}%)`,
                yPercent: isLast ? 0 : sectionYPercent,
              },
              0,
            )
            .to(
              el.querySelector("[data-panel-img]"),
              {
                ease: imageEase,
                yPercent: imageYPercent,
                rotation: imageRotation,
              },
              0,
            );
        });
        panels.forEach((el) => {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: el,
                start: imageScrollStart,
                end: imageScrollEnd,
                scrub: true,
              },
            })
            .fromTo(
              el.querySelector("[data-panel-img]"),
              { filter: `contrast(${imageFromContrast}%)` },
              { ease: "none", filter: `contrast(${imageToContrast}%)` },
              0,
            );
        });
      }, rootRef.current);

      ScrollTrigger.refresh();
    };

    run().catch((e) => {
      console.error("[StickySectionsDim]", e.message);
      setReady(true);
    });

    return () => {
      killed = true;
      if (gsapRef && tick) gsapRef.ticker.remove(tick);
      if (lenis) lenis.destroy();
      if (ctx) ctx.revert();
    };
  }, [
    sections.length,
    scrollLength,
    dimBrightness,
    dimContrast,
    sectionYPercent,
    imageYPercent,
    imageRotation,
    imageEase,
    keepLastSection,
    smoothScroll,
    lerp,
    smoothWheel,
    imageFromContrast,
    imageToContrast,
    imageScrollStart,
    imageScrollEnd,
  ]);

  const fontCss = fontFaces
    .map(
      ({ weight, url }) =>
        '@font-face{font-family:"' +
        fontFamily +
        '";src:url("' +
        url +
        '") format("woff2");font-weight:' +
        weight +
        ";font-display:swap;}",
    )
    .join("");

  return (
    <div
      ref={rootRef}
      className={`relative w-full overflow-x-clip antialiased ${backgroundColor} ${textColor} ${className}`}
      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
    >
      <style>{fontCss}</style>

      {showLoader ? (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[5000] grid place-items-center transition-all duration-300 ${loaderBackground} ${ready ? "invisible opacity-0" : "visible opacity-100"
            }`}
        >
          <div
            className={`h-10 w-10 animate-spin rounded-full border-2 border-white/20 ${loaderColor}`}
          />
        </div>
      ) : null}

      <header className="flex min-h-[80vh] flex-col items-center justify-center px-6 py-[15vh] text-center">
        <h1 className="m-0 text-[clamp(3rem,12vw,9rem)] font-medium leading-[0.95] tracking-[-0.05em]">
          <span className="font-light">{heroTitleLead}</span> {heroTitle}
        </h1>
        <p className="mt-8 max-w-xl text-base leading-[1.6] opacity-70 md:text-lg">
          {heroDescription}
        </p>
      </header>

      <div className="relative w-full">
        {sections.map((item, i) => (
          <div
            key={i}
            data-panel
            className={`sticky flex w-full flex-col items-center justify-center gap-[3vh] overflow-hidden p-6 text-center ring-1 ring-white/10 ${cardRadius} ${item.cardColor}`}
            style={{
              top: `${stickyOffset}px`,
              height: `calc(100vh - ${stickyOffset}px)`,
            }}
          >
            <span className="absolute left-5 top-5 text-xs tabular-nums tracking-[0.1em] opacity-50">
              {pad(i + 1)} / {pad(sections.length)}
            </span>

            <img
              data-panel-img
              src={item.image}
              alt=""
              draggable={false}
              className={`w-auto select-none object-cover ${imageSize}`}
            />

            <h2 className="m-0 text-[clamp(1.75rem,4.5vw,3.5rem)] font-medium leading-none tracking-[-0.05em]">
              {item.titleLead ? (
                <span className="block font-light">{item.titleLead}</span>
              ) : null}
              {item.title}
            </h2>

            <p className="m-0 max-w-[520px] px-4 text-sm leading-[1.6] opacity-70">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      <section className="flex min-h-screen flex-col items-center justify-center px-6">
        <p className="m-0 max-w-[900px] text-[clamp(1.5rem,5vw,3rem)] font-medium leading-[1.2] tracking-[-0.02em]">
          {outro}
        </p>
      </section>
    </div>
  );
}