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
    cardColor: "bg-neutral-950",
  },
  {
    image: IMG("green"),
    titleLead: "Editorial",
    title: "Layouts",
    text: "Print and screen.",
    cardColor: "bg-neutral-900",
  },
  {
    image: IMG("black"),
    titleLead: "Spatial",
    title: "Concepts",
    text: "Ideas given form.",
    cardColor: "bg-neutral-800",
  },
  {
    image: IMG("dblue"),
    titleLead: "Creative",
    title: "Direction",
    text: "From vision to launch.",
    cardColor: "bg-neutral-950",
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

export default function StickySectionsSlide({
  sections = DEFAULT_SECTIONS,
  heroTitleLead = "Selected",
  heroTitle = "Work",
  heroDescription = "Recent projects.",
  outro = "Let's build something together.",
  fontFamily = "DM Sans",
  fontFaces = DEFAULT_FONT_FACES,
  backgroundColor = "bg-black",
  textColor = "text-white",
  loaderBackground = "bg-black",
  loaderColor = "border-t-white",
  cardRadius = "rounded-md",
  imageSize = "h-[50%]",
  textMaxWidth = "max-w-[300px]",
  alternateSides = true,
  stickyOffset = 0,
  scrollLength = "+=100%",
  panelYPercent = -100,
  imageFromYPercent = 20,
  imageToYPercent = -100,
  imageFromRotation = 40,
  imageToRotation = 0,
  imageFromScale = 0.8,
  imageToScale = 1,
  imageFromContrast = 400,
  imageToContrast = 100,
  imageScrollStart = "top bottom",
  imageScrollEnd = "max",
  smoothScroll = true,
  lerp = 0.2,
  smoothWheel = true,
  showLoader = true,
  className = "",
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
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("lenis"),
        ]);
      if (killed || !rootRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      gsapRef = gsap;

      await preloadImages();
      if (killed) return;
      setReady(true);

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (smoothScroll && !reduceMotion) {
        lenis = new Lenis({ lerp, smoothWheel });
        lenis.on("scroll", ScrollTrigger.update);
        tick = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }

      ctx = gsap.context(() => {
        const panels = gsap.utils.toArray("[data-panel]");
        panels.forEach((el, i) => {
          const isLast = i === panels.length - 1;
          const isPreLast = i === panels.length - 2;

          gsap
            .timeline({
              scrollTrigger: {
                trigger: el,
                start: () => {
                  if (isLast) return "top top";
                  if (isPreLast) return "bottom top";
                  return "bottom+=100% top";
                },
                end: scrollLength,
                scrub: true,
              },
            })
            .to(el, { ease: "none", yPercent: panelYPercent }, 0);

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
              {
                yPercent: imageFromYPercent,
                rotation: imageFromRotation,
                scale: imageFromScale,
                filter: `contrast(${imageFromContrast}%)`,
              },
              {
                ease: "none",
                yPercent: imageToYPercent,
                rotation: imageToRotation,
                scale: imageToScale,
                filter: `contrast(${imageToContrast}%)`,
              },
              0,
            );
        });
      }, rootRef.current);

      ScrollTrigger.refresh();
    };

    run().catch((e) => {
      console.error("[StickySectionsSlide]", e.message);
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
    panelYPercent,
    imageFromYPercent,
    imageToYPercent,
    imageFromRotation,
    imageToRotation,
    imageFromScale,
    imageToScale,
    imageFromContrast,
    imageToContrast,
    imageScrollStart,
    imageScrollEnd,
    smoothScroll,
    lerp,
    smoothWheel,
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
            className={`sticky flex w-full flex-col items-center justify-center gap-[3vh] overflow-hidden p-6 text-center ring-1 ring-white/10 lg:w-1/2 ${alternateSides && i % 2 === 0 ? "lg:ml-auto" : ""
              } ${cardRadius} ${item.cardColor}`}
            style={{
              top: `${stickyOffset}px`,
              height: `calc(100vh - ${stickyOffset}px)`,
              zIndex: i + 1,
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

            <p
              className={`m-0 px-4 text-sm leading-[1.6] opacity-70 ${textMaxWidth}`}
            >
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