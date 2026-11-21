"use client";

import { useEffect, useRef } from "react";

const UNSPLASH = [
  "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1487622750296-6360190669a1?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1441716844725-09cedc13a4e7?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1426604966848-d7adac402bff?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1500835556837-99ac94a94552?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1503435980610-a51f3ddfee50?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1477346611705-65d1883cee1e?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1494783367193-149034c05e8f?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1439853949127-fa647821eba0?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1440342359743-84fcb8c21f21?auto=format&fit=crop&w=500&q=80",
  "https://images.unsplash.com/photo-1500259783852-0ba1c8563b23?auto=format&fit=crop&w=500&q=80",
];

const CAPTIONS = [
  "Amber Van Cult",
  "Sky Tone No. 5",
  "From the inside",
  "Lonely Friend",
  "Framed Walls",
  "Nesta Gut",
  "Brighton Flies",
  "Never Story",
  "Quilt Fan",
];

function buildDefaultItems() {
  const defs = [
    {
      title: "Nostalgia",
      intro:
        "A sequential collaboration between Nathan Cutward and Henry Baldimore aiming to capture light.",
      date: "February, 2020",
      bgcolor: "#B9793E",
    },
    {
      title: "361 KM",
      intro:
        "What is that lighthouse over there? We will find out soon with Terrance Love.",
      date: "March, 2020",
      bgcolor: "#5B6A63",
    },
    {
      title: "Moonbox",
      intro:
        "Nothing short of a miracle. What a surprise to your millenial birthday.",
      date: "February, 2020",
      bgcolor: "#7C6FA6",
    },
    {
      title: "Beta Z",
      intro:
        "Pointless you say? Of course, that's the whole idea behind reckless yogurt.",
      date: "February, 2020",
      bgcolor: "#8C9257",
    },
    {
      title: "Pink Dream",
      intro:
        "When you say Pasha, I get excited. But wait for winter, it will blow your mind!",
      date: "February, 2020",
      bgcolor: "#A73450",
    },
  ];
  return defs.map((d, i) => {
    const base = i * 6;
    const images = [0, 1, 2, 3, 4, 5].map(
      (n) => UNSPLASH[(base + n) % UNSPLASH.length],
    );
    const galleryImages = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(
      (n) => UNSPLASH[(base + n) % UNSPLASH.length],
    );
    return { ...d, images, galleryImages, captions: CAPTIONS };
  });
}

const GALLERY_LAYOUTS = [
  ["3/2", "8/3", "1/20", "25/5", "25/18", "15/19"],
  ["1/2", "10/3", "10/20", "25/15", "7/16", "21/18"],
  ["3/3", "11/4", "1/16", "25/10", "4/22", "20/18"],
  ["1/9", "2/1", "6/14", "25/15", "23/22", "15/19"],
  ["7/1", "1/15", "2/13", "25/3", "18/19", "25/21"],
];

const PRINT_ROTATIONS = [-4, 3, -2, 5, -3, 2];


const GRAIN =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const MONO = "font-['IBM_Plex_Mono',ui-monospace,monospace]";
const DISPLAY = "font-['Fraunces','Iowan_Old_Style',serif]";
const PAPER = "text-[color:var(--mgg-paper)]";
const ACCENT = "text-[color:var(--mgg-accent)]";
const MUTED = "text-[color:var(--mgg-muted)]";
const LINE = "border-[color:var(--mgg-line)]";

export default function MenuGridGallery({
  inkColor = "#121410",
  paperColor = "#EDE6D8",
  accentColor = "#C97A3B",
  items = buildDefaultItems(),
  enableCursor = true,
  plateLabel = "N\u00b0",
  exploreLabel = "Explore",
  backLabel = "Back to archive",
  eyebrowLabel = "Plate",
  className = "",
}) {
  const rootRef = useRef(null);
  const cursorRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const currentRef = useRef(0);

  useEffect(() => {
    if (document.querySelector('link[data-id="mgg-fonts"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;1,600;1,650&family=Inter:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap";
    link.setAttribute("data-id", "mgg-fonts");
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let ctx = null;
    const prevBodyBg = document.body.style.backgroundColor;

    let mouse = { x: 0, y: 0 };
    const onMouseMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", onMouseMove);

    import("gsap")
      .then((mod) => {
        const gsap = mod.gsap || mod.default;
        if (cancelled || !gsap || !rootRef.current) return;
        const root = rootRef.current;
        ctx = gsap.context(() => { });

        const menuItemEls = [...root.querySelectorAll("[data-row]")];
        const galleryEls = [...root.querySelectorAll("[data-bg-gallery]")];
        const pageEls = [...root.querySelectorAll("[data-page]")];

        gsap.set(
          menuItemEls.map((el) => el.querySelector("[data-cta]")),
          { opacity: 0 },
        );

        const highlight = (idx) => {
          const gallery = galleryEls[idx];
          const bgItems = [...gallery.querySelectorAll("[data-print]")];
          menuItemEls[idx].classList.add("is-selected");
          gsap.set(menuItemEls[idx].querySelector("[data-cta]"), {
            opacity: 1,
          });
          gsap.fromTo(
            bgItems,
            {
              scale: 0.01,
              rotation: () => gsap.utils.random(-20, 20),
              opacity: 0,
            },
            {
              duration: 1,
              ease: "expo.out",
              scale: 1,
              opacity: 1,
              rotation: (i, t) => t.dataset.rot,
              stagger: 0.05,
            },
          );
        };

        highlight(0);

        const toggleMenuItems = (nextIdx, direction) => {
          const dir = direction === "up" ? 1 : -1;
          const curIdx = currentRef.current;
          const curItem = menuItemEls[curIdx];
          const nextItem = menuItemEls[nextIdx];
          curItem.classList.remove("is-selected");
          nextItem.classList.add("is-selected");

          const curGalleryItems = [
            ...galleryEls[curIdx].querySelectorAll("[data-print]"),
          ];
          const nextGalleryItems = [
            ...galleryEls[nextIdx].querySelectorAll("[data-print]"),
          ];

          gsap
            .timeline({
              defaults: { duration: 1, ease: "expo.inOut" },
              onStart: () => (isAnimatingRef.current = true),
              onComplete: () => (isAnimatingRef.current = false),
            })
            .to(
              nextItem.querySelector("[data-title] span"),
              { ease: "expo.in", duration: 0.5, y: dir * -100 + "%" },
              0,
            )
            .to(
              nextItem.querySelector("[data-title] span"),
              {
                ease: "expo",
                duration: 0.8,
                startAt: { y: dir * 100 + "%" },
                y: "0%",
              },
              0.5,
            )
            .to(
              curItem.querySelector("[data-cta]"),
              { y: "100%", opacity: 0 },
              0,
            )
            .to(
              curGalleryItems,
              {
                y: dir * -window.innerHeight * 1.2,
                stagger: dir * 0.05,
                rotation: () => gsap.utils.random(-30, 30),
              },
              0,
            )
            .addLabel("upcoming", 0.1)
            .to(
              nextItem.querySelector("[data-cta]"),
              { startAt: { y: dir * 100 + "%" }, y: "0%", opacity: 1 },
              "upcoming",
            )
            .to(
              nextGalleryItems,
              {
                startAt: {
                  y: dir * window.innerHeight * 1.2,
                  rotation: () => gsap.utils.random(-30, 30),
                },
                y: 0,
                opacity: 1,
                rotation: (i, t) => t.dataset.rot,
                stagger: dir * 0.05,
              },
              "upcoming",
            );

          currentRef.current = nextIdx;
        };

        const showContent = (idx) => {
          const page = pageEls[idx];
          const item = menuItemEls[idx];
          const galleryItems = [
            ...galleryEls[idx].querySelectorAll("[data-print]"),
          ];
          const figures = [...page.querySelectorAll("[data-gallery] figure")];

          gsap
            .timeline({
              defaults: { duration: 0.8, ease: "expo.inOut" },
              onStart: () => (isAnimatingRef.current = true),
              onComplete: () => (isAnimatingRef.current = false),
            })
            .to(
              galleryItems,
              {
                y: -window.innerHeight * 1.2,
                opacity: 0,
                stagger: 0.05,
                rotation: () => gsap.utils.random(-30, 30),
              },
              0,
            )
            .to(
              menuItemEls.map((el) => el.querySelector("[data-title] span")),
              { y: "100%", stagger: { each: 0.03, from: "end" } },
              0,
            )
            .set(page, { onComplete: () => page.classList.add("is-open") })
            .fromTo(
              figures,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, stagger: 0.08 },
              "-=0.3",
            )
            .to(document.body, { backgroundColor: items[idx].bgcolor }, 0);
        };

        const showMenu = (idx) => {
          const page = pageEls[idx];
          window.scrollTo({ top: 0, behavior: "smooth" });
          gsap
            .timeline({
              defaults: { duration: 0.8, ease: "expo.inOut" },
              onStart: () => (isAnimatingRef.current = true),
              onComplete: () => {
                page.classList.remove("is-open");
                isAnimatingRef.current = false;
              },
            })
            .to(document.body, { backgroundColor: inkColor }, 0)
            .to(
              page.querySelectorAll("[data-gallery] figure"),
              { opacity: 0, y: 18, stagger: 0.05 },
              0,
            )
            .addLabel("menuBack", 0.3)
            .to(
              menuItemEls.map((el) => el.querySelector("[data-title] span")),
              { y: "0%", stagger: { each: 0.03, from: "start" } },
              "menuBack",
            )
            .to(
              [...galleryEls[idx].querySelectorAll("[data-print]")],
              {
                y: 0,
                rotation: (i, t) => t.dataset.rot,
                opacity: 1,
                stagger: -0.05,
              },
              "menuBack",
            )
            .to(
              menuItemEls[idx].querySelector("[data-cta]"),
              { y: "0%" },
              "menuBack",
            );
        };

        menuItemEls.forEach((itemEl, idx) => {
          const onItemClick = (ev) => {
            ev.preventDefault();
            if (idx === currentRef.current || isAnimatingRef.current) return;
            const direction = currentRef.current < idx ? "up" : "down";
            ctx.add(() => toggleMenuItems(idx, direction));
          };
          const ctaEl = itemEl.querySelector("[data-cta]");
          const onCtaClick = (ev) => {
            ev.stopPropagation();
            if (isAnimatingRef.current) return;
            ctx.add(() => showContent(idx));
          };
          itemEl.addEventListener("click", onItemClick);
          ctaEl.addEventListener("click", onCtaClick);
          itemEl._mggCleanup = () => {
            itemEl.removeEventListener("click", onItemClick);
            ctaEl.removeEventListener("click", onCtaClick);
          };
        });

        pageEls.forEach((page, idx) => {
          const backEl = page.querySelector("[data-back]");
          const onBack = (ev) => {
            ev.preventDefault();
            ctx.add(() => showMenu(idx));
          };
          backEl.addEventListener("click", onBack);
          page._mggCleanup = () => backEl.removeEventListener("click", onBack);
        });

        if (enableCursor && cursorRef.current) {
          const cursorEl = cursorRef.current;
          let raf;
          const state = { tx: mouse.x - 13, ty: mouse.y - 13, scale: 1 };
          cursorEl.style.opacity = "0";

          const onFirstMove = (e) => {
            state.tx = e.clientX - 13;
            state.ty = e.clientY - 13;
            cursorEl.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`;
            cursorEl.style.transition = "opacity 0.4s ease";
            cursorEl.style.opacity = "1";
            raf = requestAnimationFrame(render);
          };

          const render = () => {
            state.tx += (mouse.x - 13 - state.tx) * 0.2;
            state.ty += (mouse.y - 13 - state.ty) * 0.2;
            cursorEl.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`;
            raf = requestAnimationFrame(render);
          };

          window.addEventListener("mousemove", onFirstMove, { once: true });

          const links = [...root.querySelectorAll("a, [data-row], [data-back]")];
          const onEnter = () => (state.scale = 1.9);
          const onLeave = () => (state.scale = 1);
          links.forEach((l) => {
            l.addEventListener("mouseenter", onEnter);
            l.addEventListener("mouseleave", onLeave);
          });

          root._mggCursorCleanup = () => {
            if (raf) cancelAnimationFrame(raf);
            window.removeEventListener("mousemove", onFirstMove);
            links.forEach((l) => {
              l.removeEventListener("mouseenter", onEnter);
              l.removeEventListener("mouseleave", onLeave);
            });
          };
        }
      })
      .catch(() => { });

    return () => {
      cancelled = true;
      window.removeEventListener("mousemove", onMouseMove);
      if (ctx) ctx.revert();
      document.body.style.backgroundColor = prevBodyBg;
      const root = rootRef.current;
      if (!root) return;
      root
        .querySelectorAll("[data-row]")
        .forEach((el) => el._mggCleanup && el._mggCleanup());
      root
        .querySelectorAll("[data-page]")
        .forEach((el) => el._mggCleanup && el._mggCleanup());
      if (root._mggCursorCleanup) root._mggCursorCleanup();
    };
  }, [items, inkColor, enableCursor]);

  const rootVars = {
    backgroundColor: inkColor,
    color: paperColor,
    "--mgg-ink": inkColor,
    "--mgg-paper": paperColor,
    "--mgg-accent": accentColor,
    "--mgg-muted": "rgba(237,230,216,0.5)",
    "--mgg-line": "rgba(237,230,216,0.16)",
  };

  return (
    <div
      ref={rootRef}
      className={`relative isolate flex min-h-screen w-full items-center justify-center overflow-hidden font-['Inter',system-ui,sans-serif] ${className}`}
      style={rootVars}
    >
      <div
        className="pointer-events-none absolute -inset-[20%] z-[1] opacity-5 mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />

      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {items.map((item, idx) => (
          <div
            data-bg-gallery
            key={`bg-${idx}`}
            className="absolute left-0 top-1/2 grid h-[min(62vh,520px)] w-full -translate-y-1/2 grid-cols-[repeat(25,4%)] grid-rows-[repeat(25,4%)]"
          >
            {item.images.map((src, i) => {
              const [row, col] =
                GALLERY_LAYOUTS[idx % GALLERY_LAYOUTS.length][i].split("/");
              const isOdd = (i + 1) % 2 !== 0;
              const sizeClass = isOdd
                ? "w-[clamp(96px,19vw,180px)]"
                : "w-[clamp(130px,26vw,260px)]";
              const alignClass = i < 3 ? "self-start" : "self-end";
              return (
                <div
                  key={i}
                  data-print
                  className={`relative justify-self-start bg-[color:var(--mgg-paper)] px-1.5 pb-5 pt-1.5 opacity-0 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.55)] will-change-transform after:absolute after:bottom-[5px] after:left-1.5 after:text-[8px] after:tracking-[0.08em] after:text-[#00000088] after:content-[attr(data-idx)] motion-reduce:transition-none ${MONO} ${sizeClass} ${alignClass}`}
                  data-idx={`${String(idx + 1).padStart(2, "0")}.${i + 1}`}
                  data-rot={PRINT_ROTATIONS[i]}
                  style={{ gridRow: row, gridColumn: col }}
                >
                  <img
                    src={src}
                    alt=""
                    className="block h-full w-full object-cover sepia-[0.12] contrast-[1.03]"
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <nav className="relative z-10 mx-auto flex w-full max-w-[980px] select-none flex-col items-center px-8">
        {items.map((item, idx) => (
          <a
            key={idx}
            data-row
            href={`#content-${idx}`}
            className={`group relative flex w-full cursor-pointer items-baseline justify-center gap-3 overflow-hidden border-t py-[1.1rem] first:border-t-0 last:border-b sm:gap-5 ${LINE}${idx === 0 ? " is-selected" : ""}`}
          >
            <span
              className={`hidden flex-none pt-[0.6em] text-xs tracking-[0.1em] sm:block ${MONO} ${ACCENT}`}
            >
              {plateLabel}{String(idx + 1).padStart(2, "0")}
            </span>
            <span
              data-title
              className={`flex-1 overflow-hidden text-center text-[clamp(2.4rem,7vw,6rem)] font-[650] italic leading-none ${DISPLAY}`}
            >
              <span
                className={`inline-block transition-colors duration-[250ms] group-hover:text-[color:var(--mgg-accent)] group-[.is-selected]:text-[color:var(--mgg-accent)] motion-reduce:transition-none ${PAPER}`}
              >
                {item.title}
              </span>
            </span>
            <span
              data-cta
              className={`inline-flex flex-none items-center gap-2 pt-[0.6em] text-[0.72rem] uppercase tracking-[0.14em] opacity-0 after:text-[0.9rem] after:transition-transform after:duration-[250ms] after:content-['→'] hover:after:translate-x-1 ${MONO} ${PAPER}`}
            >
              {exploreLabel}
            </span>
          </a>
        ))}
      </nav>

      {items.map((item, idx) => (
        <div
          data-page
          key={`page-${idx}`}
          className="pointer-events-none fixed inset-0 z-30 overflow-y-auto opacity-0 transition-opacity duration-[400ms] [&.is-open]:pointer-events-auto [&.is-open]:opacity-100"
        >
          <div className="flex min-h-full items-center justify-center">
            <div className="w-full max-w-[980px] px-8 pb-32 pt-20 text-center">
              <div
                data-back
                className={`mb-12 inline-flex cursor-pointer items-center gap-[0.6rem] text-[0.72rem] uppercase tracking-[0.14em] ${MONO} ${PAPER}`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 511.996 511.996"
                  fill="currentColor"
                  className="rotate-180"
                >
                  <path d="M462.51 220.392H172.707l67.017-68.342a7.133 7.133 0 00.014-9.956l-39.544-40.612a7.13 7.13 0 00-10.204 0L44.383 251.028a7.128 7.128 0 000 9.941L189.99 410.514c1.338 1.375 3.176 2.15 5.099 2.15s3.76-.775 5.105-2.15l39.544-40.612a7.126 7.126 0 00-.014-9.956l-67.017-68.342H462.51c3.93 0 7.12-3.19 7.12-7.12v-56.97a7.124 7.124 0 00-7.12-7.122z" />
                </svg>
                <span>{backLabel}</span>
              </div>
              <span
                className={`mb-4 block text-[0.72rem] uppercase tracking-[0.14em] ${MONO} ${ACCENT}`}
              >
                {eyebrowLabel} {plateLabel}{String(idx + 1).padStart(2, "0")}
              </span>
              <h2
                className={`mb-7 mt-0 text-[clamp(2.6rem,7vw,6.5rem)] font-[650] italic leading-[0.98] ${DISPLAY} ${PAPER}`}
              >
                {item.title}
              </h2>
              <p
                className={`mx-auto mb-5 max-w-[440px] text-[1.2rem] leading-[1.55] ${PAPER}`}
              >
                {item.intro}
              </p>
              <span
                className={`mb-12 block text-[0.72rem] uppercase tracking-[0.1em] ${MONO} ${MUTED}`}
              >
                {item.date}
              </span>
              <div
                data-gallery
                className={`mt-8 grid grid-cols-2 gap-px border bg-[color:var(--mgg-line)] sm:grid-cols-3 ${LINE}`}
              >
                {item.galleryImages.map((src, i) => (
                  <figure
                    key={i}
                    className="m-0 bg-[color:var(--mgg-ink)] px-[0.85rem] pb-[1.1rem] pt-[0.85rem] opacity-0 [transform:translateY(18px)] motion-reduce:transition-none"
                  >
                    <img
                      src={src}
                      alt=""
                      className="block aspect-[4/5] w-full object-cover sepia-[0.1] contrast-[1.03]"
                    />
                    <figcaption
                      className={`mt-[0.65rem] flex justify-between text-[0.68rem] uppercase tracking-[0.06em] ${MONO} ${MUTED}`}
                    >
                      <span>{item.captions[i % item.captions.length]}</span>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}

      {enableCursor && (
        <div
          ref={cursorRef}
          className="pointer-events-none fixed left-0 top-0 z-[9999] hidden [@media(any-pointer:fine)]:block"
        >
          <div className="h-[26px] w-[26px] rounded-full border-[1.5px] border-[color:var(--mgg-accent)] transition-colors duration-200" />
          <div className="absolute left-[11px] top-[11px] h-1 w-1 rounded-full bg-[color:var(--mgg-accent)]" />
        </div>
      )}
    </div>
  );
}