"use client";

import { useEffect, useRef } from "react";

const DEFAULT_ITEMS = [
  {
    label: "Gotiva",
    image:
      "https://images.unsplash.com/photo-1781513747645-757fb2619e57?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Hava",
    image:
      "https://images.unsplash.com/photo-1780163930838-1502715c3bc1?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Sikter",
    image:
      "https://images.unsplash.com/photo-1780269579991-79bc18ee6f56?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Valo",
    image:
      "https://images.unsplash.com/photo-1611419010196-a360856fc42f?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Opanci",
    image:
      "https://images.unsplash.com/photo-1777902609361-a8b8b7a697fb?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Insan",
    image:
      "https://images.unsplash.com/photo-1777947085284-d454d1aa2f40?auto=format&fit=crop&w=720&q=80",
  },
];

export default function LettersMenuHover({
  items = DEFAULT_ITEMS,
  bgColor = "#000000",
  textColor = "#ffffff",
  counterColor = "#ccc0a2",
  showCounter = true,
  displayFontUrl = "https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@400;700;900&display=swap",
  displayFontFamily = "'Big Shoulders Display', sans-serif",
  fontSize = "2rem",
  fontSizeLarge = "10vw",
  letterPadding = "1.25rem",
  letterPaddingLarge = "3vw",
  revealWidth = 350,
  revealHeight = 450,
  hoverDelay = 100,
  startingAngle = -30,
  rotationRange = 100,
  lerpAmount = 0.15,
  charDuration = 0.5,
  charStagger = 0.025,
  revealDuration = 1.3,
  introStagger = 0.05,
  showCursor = true,
  cursorColor = "#e0530e",
  cursorSize = 20,
  fadeOverlay = true,
  className = "",
}) {
  const rootRef = useRef(null);
  const cursorRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const loadStyle = (href) => {
      if (!href) return;
      if (document.querySelector('link[data-id="' + href + '"]')) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.setAttribute("data-id", href);
      document.head.appendChild(link);
    };
    loadStyle(displayFontUrl);
  }, [displayFontUrl]);

  useEffect(() => {
    let cancelled = false;
    const cleanups = [];

    import("gsap")
      .then((mod) => {
        if (cancelled || !rootRef.current) return;
        const gsap = mod.gsap || mod.default;
        if (!gsap) return;

        const root = rootRef.current;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        const map = (x, a, b, c, d) => ((x - a) * (d - c)) / (b - a) + c;
        const lerp = (a, b, n) => (1 - n) * a + n * b;
        const clamp = (n, min, max) => (n <= min ? min : n >= max ? max : n);

        let mousepos = { x: 0, y: 0 };
        let mousePosCache = { x: 0, y: 0 };
        let cursorDirection = { x: 0, y: 0 };

        const onMouseMove = (ev) => {
          mousepos = { x: ev.clientX, y: ev.clientY };
        };
        window.addEventListener("mousemove", onMouseMove);
        cleanups.push(() =>
          window.removeEventListener("mousemove", onMouseMove),
        );

        const animatableProperties = {
          tx: { previous: 0, current: 0, amt: lerpAmount },
          ty: { previous: 0, current: 0, amt: lerpAmount },
          rotation: { previous: 0, current: 0, amt: lerpAmount },
        };

        const nodes = itemRefs.current.filter(Boolean);

        nodes.forEach((el, index) => {
          const reveal = el.querySelector("[data-reveal]");
          const revealInner = el.querySelector("[data-reveal-inner]");
          const revealImage = el.querySelector("[data-reveal-img]");
          const word = el.querySelector("[data-word]");
          const wordClone = el.querySelector("[data-word-clone]");
          if (!reveal || !word || !wordClone) return;

          const titleChars = [...word.querySelectorAll("[data-char]")];
          const cloneChars = [...wordClone.querySelectorAll("[data-char]")];

          let bounds = null;
          let requestId;
          let firstCycle = true;
          let hoverEnter = null;
          let hoverTimeout;
          let charsTl;
          let imageTl;

          const calcBounds = () => {
            bounds = {
              el: el.getBoundingClientRect(),
              width: reveal.offsetWidth,
              height: reveal.offsetHeight,
            };
          };

          const render = () => {
            requestId = undefined;
            if (!bounds) return;

            const mouseDistanceX = clamp(
              Math.abs(mousePosCache.x - mousepos.x),
              0,
              100,
            );
            cursorDirection = {
              x: mousePosCache.x - mousepos.x,
              y: mousePosCache.y - mousepos.y,
            };
            mousePosCache = { x: mousepos.x, y: mousepos.y };

            animatableProperties.tx.current =
              Math.abs(mousepos.x - bounds.el.left) - bounds.width;
            animatableProperties.ty.current = firstCycle
              ? bounds.height / 1.5
              : Math.abs(mousepos.y - bounds.el.top);
            animatableProperties.rotation.current = firstCycle
              ? startingAngle
              : map(
                mouseDistanceX,
                0,
                300,
                startingAngle,
                cursorDirection.x < 0
                  ? startingAngle + rotationRange
                  : startingAngle - rotationRange,
              );

            ["tx", "ty", "rotation"].forEach((key) => {
              animatableProperties[key].previous = firstCycle
                ? animatableProperties[key].current
                : lerp(
                  animatableProperties[key].previous,
                  animatableProperties[key].current,
                  animatableProperties[key].amt,
                );
            });

            gsap.set(reveal, {
              x: animatableProperties.tx.previous,
              y: animatableProperties.ty.previous,
              rotation: animatableProperties.rotation.previous,
            });

            firstCycle = false;
            loopRender();
          };

          const loopRender = () => {
            if (!requestId) {
              requestId = requestAnimationFrame(render);
            }
          };

          const stopRendering = () => {
            if (requestId) {
              cancelAnimationFrame(requestId);
              requestId = undefined;
            }
          };

          const animateCharsIn = () => {
            if (charsTl) charsTl.kill();
            charsTl = gsap
              .timeline({
                defaults: {
                  duration: charDuration,
                  ease: "power2",
                  stagger: charStagger,
                },
              })
              .to(titleChars, { y: "100%", rotationX: -90, opacity: 0 })
              .to(
                cloneChars,
                {
                  startAt: { y: "-100%", rotationX: 90, opacity: 0 },
                  y: "0%",
                  rotationX: 0,
                  opacity: 1,
                },
                0,
              );
          };

          const animateCharsOut = () => {
            if (charsTl) charsTl.kill();
            charsTl = gsap
              .timeline({
                defaults: {
                  duration: charDuration,
                  ease: "power2",
                  stagger: charStagger,
                },
              })
              .to(cloneChars, { y: "-100%", rotationX: 90, opacity: 0 })
              .to(
                titleChars,
                {
                  startAt: { y: "100%", rotationX: -90, opacity: 0 },
                  y: "0%",
                  rotationX: 0,
                  opacity: 1,
                },
                0,
              );
          };

          const showImage = () => {
            if (imageTl) imageTl.kill();
            imageTl = gsap
              .timeline({
                onStart: () => {
                  gsap.set([reveal, revealInner], { opacity: 1 });
                  gsap.set(el, { zIndex: nodes.length });
                },
              })
              .to(revealInner, {
                duration: revealDuration,
                ease: "expo",
                startAt: { scale: 0.5 },
                scale: 1,
              })
              .to(
                revealImage,
                {
                  duration: revealDuration,
                  ease: "expo",
                  startAt: { scaleX: 2 },
                  scaleX: 1,
                },
                0,
              )
              .to(reveal, { duration: 0.6, ease: "power1.inOut" }, 0);
          };

          const hideImage = () => {
            if (imageTl) imageTl.kill();
            imageTl = gsap
              .timeline({
                defaults: { duration: 1.2, ease: "power1" },
                onStart: () => {
                  gsap.set(el, { zIndex: 1 });
                },
                onComplete: () => {
                  gsap.set(reveal, { opacity: 0 });
                },
              })
              .to(revealInner, { opacity: 0 })
              .to(revealImage, { scaleX: 1.7 }, 0)
              .to(
                reveal,
                {
                  rotation: cursorDirection.x < 0 ? "+=5" : "-=5",
                  y: "200%",
                },
                0,
              );
          };

          const onEnter = () => {
            hoverTimeout = setTimeout(() => {
              hoverEnter = true;
              firstCycle = true;
              calcBounds();
              reveal.style.transformOrigin = "100% 0%";
              animateCharsIn();
              showImage();
              loopRender();
            }, hoverDelay);
          };

          const onLeave = () => {
            if (hoverTimeout) clearTimeout(hoverTimeout);
            if (hoverEnter) {
              hoverEnter = null;
              stopRendering();
              animateCharsOut();
              hideImage();
            }
          };

          el.addEventListener("mouseenter", onEnter);
          el.addEventListener("mouseleave", onLeave);

          cleanups.push(() => {
            el.removeEventListener("mouseenter", onEnter);
            el.removeEventListener("mouseleave", onLeave);
            if (hoverTimeout) clearTimeout(hoverTimeout);
            stopRendering();
            if (charsTl) charsTl.kill();
            if (imageTl) imageTl.kill();
          });
        });

        const innerTexts = nodes
          .map((el) => el.querySelector("[data-text]"))
          .filter(Boolean);

        if (reduceMotion) {
          gsap.set(innerTexts, { x: "0%", opacity: 1 });
        } else {
          const introTl = gsap
            .timeline()
            .set(innerTexts, { x: "20%", opacity: 0 })
            .to(innerTexts, {
              duration: 1,
              ease: "power3",
              x: "0%",
              stagger: introStagger,
            })
            .to(
              innerTexts,
              {
                duration: 0.4,
                ease: "power1",
                opacity: 1,
                stagger: introStagger,
              },
              0,
            );
          cleanups.push(() => introTl.kill());
        }

        if (showCursor && cursorRef.current) {
          const cursorEl = cursorRef.current;
          const fine = window.matchMedia("(any-pointer: fine)").matches;
          if (fine) {
            const bounds = cursorEl.getBoundingClientRect();
            const styles = {
              tx: { previous: 0, current: 0, amt: 0.15 },
              ty: { previous: 0, current: 0, amt: 0.15 },
              scale: { previous: 1, current: 1, amt: 0.15 },
              opacity: { previous: 1, current: 1, amt: 0.1 },
            };
            let rafId;
            let started = false;

            const renderCursor = () => {
              styles.tx.current = mousepos.x - bounds.width / 2;
              styles.ty.current = mousepos.y - bounds.height / 2;
              Object.keys(styles).forEach((key) => {
                styles[key].previous = lerp(
                  styles[key].previous,
                  styles[key].current,
                  styles[key].amt,
                );
              });
              cursorEl.style.transform =
                "translateX(" +
                styles.tx.previous +
                "px) translateY(" +
                styles.ty.previous +
                "px) scale(" +
                styles.scale.previous +
                ")";
              cursorEl.style.opacity = styles.opacity.previous;
              rafId = requestAnimationFrame(renderCursor);
            };

            const startCursor = (ev) => {
              if (started) return;
              started = true;
              styles.tx.previous = styles.tx.current =
                ev.clientX - bounds.width / 2;
              styles.ty.previous = styles.ty.current =
                ev.clientY - bounds.height / 2;
              gsap.to(cursorEl, {
                duration: 0.9,
                ease: "power3.out",
                opacity: 1,
              });
              rafId = requestAnimationFrame(renderCursor);
            };

            window.addEventListener("mousemove", startCursor);

            const enterFns = [];
            root.querySelectorAll("[data-cursor-target]").forEach((link) => {
              const enter = () => {
                styles.scale.current = 2.5;
                styles.opacity.current = 0.5;
              };
              const leave = () => {
                styles.scale.current = 1;
                styles.opacity.current = 1;
              };
              link.addEventListener("mouseenter", enter);
              link.addEventListener("mouseleave", leave);
              enterFns.push(() => {
                link.removeEventListener("mouseenter", enter);
                link.removeEventListener("mouseleave", leave);
              });
            });

            cleanups.push(() => {
              window.removeEventListener("mousemove", startCursor);
              if (rafId) cancelAnimationFrame(rafId);
              enterFns.forEach((fn) => fn());
            });
          }
        }
      })
      .catch(() => { });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [
    items,
    hoverDelay,
    startingAngle,
    rotationRange,
    lerpAmount,
    charDuration,
    charStagger,
    revealDuration,
    introStagger,
    showCursor,
  ]);

  const vars = {
    "--lm-bg": bgColor,
    "--lm-text": textColor,
    "--lm-counter": counterColor,
    "--lm-df": displayFontFamily,
    "--lm-fs": fontSize,
    "--lm-fsl": fontSizeLarge,
    "--lm-lp": letterPadding,
    "--lm-lpl": letterPaddingLarge,
    "--lm-rw": revealWidth + "px",
    "--lm-rh": revealHeight + "px",
  };

  const counterContent = showCounter
    ? "before:content-[counters(lmh,'.',decimal-leading-zero)]"
    : "before:content-['']";

  const fadeClasses = fadeOverlay
    ? "after:pointer-events-none after:fixed after:inset-0 after:z-[1] after:content-[''] after:[background:linear-gradient(transparent_0%,transparent_70%,var(--lm-bg)_100%)]"
    : "";

  return (
    <div
      ref={rootRef}
      className={`relative isolate flex min-h-screen w-full items-center justify-center overflow-hidden bg-[color:var(--lm-bg)] antialiased ${fadeClasses} ${className}`}
      style={vars}
    >
      <nav className="relative z-[100] flex select-none flex-col flex-nowrap items-center justify-center px-4 py-8 [counter-reset:lmh] min-[53em]:flex-row min-[53em]:flex-wrap">
        {items.map((item, index) => (
          <a
            key={index}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            data-cursor-target
            className={`relative mb-4 cursor-pointer font-bold uppercase text-[color:var(--lm-text)] will-change-transform [font-family:var(--lm-df)] before:absolute before:left-0 before:top-0 before:z-[-1] before:leading-none before:text-[color:var(--lm-counter)] before:[counter-increment:lmh] min-[53em]:before:left-[1vw] min-[53em]:before:top-[0.25vw] ${counterContent}`}
          >
            <span
              data-text
              className="pointer-events-none relative z-[-1] block leading-none [font-size:var(--lm-fs)] min-[53em]:[font-size:var(--lm-fsl)]"
            >
              <span
                data-word
                className="block overflow-hidden px-[var(--lm-lp)] [perspective-origin:-150%_50%] [perspective:1000px] min-[53em]:px-[var(--lm-lpl)]"
              >
                {item.label.split("").map((ch, i) => (
                  <span
                    key={i}
                    data-char
                    className="inline-block origin-top-left will-change-transform"
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <span
                data-word-clone
                className="absolute left-0 top-0 h-full w-full overflow-hidden px-[var(--lm-lp)] [perspective-origin:-150%_50%] [perspective:1000px] min-[53em]:px-[var(--lm-lpl)]"
              >
                {item.label.split("").map((ch, i) => (
                  <span
                    key={i}
                    data-char
                    className="inline-block origin-top-left opacity-0 will-change-transform"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </span>

            <div
              data-reveal
              className="pointer-events-none absolute left-0 top-0 z-[-1] h-[calc(var(--lm-rh)*0.5)] w-[calc(var(--lm-rw)*0.5)] origin-top-left opacity-0 will-change-transform min-[53em]:h-[var(--lm-rh)] min-[53em]:w-[var(--lm-rw)]"
            >
              <div
                data-reveal-inner
                className="relative h-full w-full overflow-hidden will-change-transform"
              >
                <div
                  data-reveal-img
                  className="relative h-full w-full bg-cover bg-center will-change-transform"
                  style={{ backgroundImage: "url(" + item.image + ")" }}
                />
              </div>
            </div>
          </a>
        ))}
      </nav>

      {showCursor ? (
        <svg
          ref={cursorRef}
          className="pointer-events-none fixed left-0 top-0 z-[1001] opacity-0 [@media(any-pointer:coarse)]:hidden"
          width={cursorSize}
          height={cursorSize}
          viewBox="0 0 20 20"
        >
          <circle cx="10" cy="10" r="5" fill={cursorColor} opacity="0.7" />
        </svg>
      ) : null}
    </div>
  );
}