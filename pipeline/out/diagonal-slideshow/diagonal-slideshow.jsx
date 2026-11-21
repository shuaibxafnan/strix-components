"use client";

import { useEffect, useRef } from "react";

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&h=800&q=80`;

const DEFAULT_SLIDES = [
  {
    image: photo("1725161834547-ba8a90bf5a15"),
    side: "Process",
    title: "Draft",
    subtitle: "The first version is only a guess",
    text: "Start rough and leave it rough for a while. A first pass is there to find the shape, not to defend it. Come back after a break and keep only what still makes sense.",
  },
  {
    image: photo("1782806007529-90a2ab4b98d9"),
    side: "Texture",
    title: "Grain",
    subtitle: "Surface tells you what it has been through",
    text: "Look closely at the material before deciding what to do with it. Wear, scratches and uneven edges carry more detail than any clean finish. Work with them instead of covering them up.",
  },
  {
    image: photo("1779877716206-f441d5d384d4"),
    side: "Balance",
    title: "Contrast",
    subtitle: "One loud thing needs one quiet thing",
    text: "Put a heavy shape beside an empty space and let the eye choose where to rest. Contrast is not conflict. It is how a frame gets a focal point without shouting.",
  },
  {
    image: photo("1779862946918-a129ac57c60e"),
    side: "Tempo",
    title: "Rhythm",
    subtitle: "Repeat it until it becomes a pattern",
    text: "A steady interval is the cheapest structure available. Set a beat, hold it for a while, then break it once so the break means something.",
  },
  {
    image: photo("1780580940878-248a6ad4b626"),
    side: "Perspective",
    title: "Distance",
    subtitle: "Step back until the detail drops away",
    text: "Stand far enough from the work to lose the small stuff. What still reads from across the room is the part worth keeping. The rest can be fixed later or left alone.",
  },
  {
    image: photo("1781513747645-757fb2619e57"),
    side: "Space",
    title: "Margin",
    subtitle: "Empty space is part of the layout",
    text: "Room around an object tells the viewer how much weight to give it. Crowding everything feels safe but flattens the page. Leave the gap and trust it.",
  },
  {
    image: photo("1780163930838-1502715c3bc1"),
    side: "Calm",
    title: "Stillness",
    subtitle: "Not every frame needs movement",
    text: "A held pause lets the viewer catch up. Fill it and the effect is gone. One quiet moment between two busy ones does more work than either of them.",
  },
  {
    image: photo("1780269579991-79bc18ee6f56"),
    side: "Repeat",
    title: "Pattern",
    subtitle: "Small variations keep it alive",
    text: "Repeating a shape builds familiarity, and a slight change in each copy keeps it from going stale. Notice the one that is different and ask why it works.",
  },
  {
    image: photo("1611419010196-a360856fc42f"),
    side: "Edges",
    title: "Threshold",
    subtitle: "Something changes at the boundary",
    text: "Attention collects where one material meets another. Spend your effort on the line between two areas and let the middle take care of itself.",
  },
  {
    image: photo("1777902609361-a8b8b7a697fb"),
    side: "Subtract",
    title: "Residue",
    subtitle: "What is left after the extras are gone",
    text: "Remove everything that was only there for reassurance. If the idea still holds together it is the real one, and it is usually smaller than the version you started with.",
  },
  {
    image: photo("1777947085284-d454d1aa2f40"),
    side: "Time",
    title: "Patience",
    subtitle: "Some things only show up if you wait",
    text: "Leave the shutter open and let motion build up on its own. Accept the blur and read it as a record of time, not a mistake in sharpness.",
  },
];

const DEFAULT_CHARS = "$%#&=*abcdefghijklmnopqrstuvwxyz.:,^".split("");

const FRAME =
  "mx-auto w-full max-w-[max(10rem,calc((var(--h)_-_20rem)*var(--ar)))]";

const NAV =
  "absolute z-[1000] m-0 flex h-12 w-12 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--nav-fg)_25%,transparent)] bg-[color-mix(in_srgb,var(--nav-bg)_72%,transparent)] p-0 text-[color:var(--nav-fg)] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-700 ease-[cubic-bezier(0.7,0,0.3,1)] hover:bg-[color:var(--nav-fg)] hover:text-[color:var(--nav-bg)] motion-reduce:transition-none group-data-[preview=open]/stage:opacity-0 group-data-[preview=open]/stage:duration-[400ms]";

const pad = (n) => String(n).padStart(2, "0");

export default function DiagonalSlideshow({
  slides = DEFAULT_SLIDES,
  bgColor = "#0c0c0c",
  textColor = "#f1f1f1",
  decoColor = "#141414",
  sideColor = "#8a8a8a",
  navBgColor = "#0c0c0c",
  navColor = "#f1f1f1",
  fontFamily = "Outfit",
  height = "100vh",
  columnWidth = 30,
  mobileColumnWidth = 72,
  imageAspect = 1,
  mobilePeek = 0.14,
  slidePaddingBottom = 7,
  offsetDivisor = 3,
  exitRotation = 30,
  showNav = true,
  showNumbers = true,
  showSideLabel = true,
  enableTilt = true,
  tiltTranslate = 20,
  tiltRotate = 15,
  tiltCounterTexts = true,
  hoverScale = 1.1,
  hoverScaleDuration = 0.8,
  tiltDuration = 1.5,
  tiltResetDuration = 1.8,
  navDuration = 0.8,
  navStagger = 0.07,
  navEase = "power4.inOut",
  decoBounce = 40,
  decoOffsetX = -20,
  decoOffsetY = 20,
  enableContent = true,
  contentWidth = 50.5,
  contentRight = 7.5,
  contentColumns = 2,
  contentTitleSize = "7vw",
  slideTitleSize = "3rem",
  slideTitleSizeMobile = "2rem",
  scrambleChars = DEFAULT_CHARS,
  scrambleMinDelay = 50,
  scrambleMaxDelay = 500,
  disassembleStep = 30,
  loop = true,
  initialSlide = 0,
  prevLabel = "Previous slide",
  nextLabel = "Next slide",
  closeLabel = "Close details",
  className = "",
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || slides.length < 4) return;

    let disposed = false;
    const timeouts = new Set();
    const cleanups = [];
    const frames = new Set();

    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timeouts.delete(id);
        if (!disposed) fn();
      }, ms);
      timeouts.add(id);
      return id;
    };

    const raf = (fn) => {
      const id = requestAnimationFrame(() => {
        frames.delete(id);
        fn();
      });
      frames.add(id);
    };

    let gsapRef = null;

    import("gsap")
      .then((mod) => {
        if (disposed) return;
        const gsap = mod.gsap || mod.default;
        if (!gsap) return;
        gsapRef = gsap;

        const charsTotal = scrambleChars.length;
        const randInt = (min, max) =>
          Math.floor(Math.random() * (max - min + 1)) + min;
        const lineEq = (y2, y1, x2, x1, v) => {
          const m = (y2 - y1) / (x2 - x1);
          return m * v + (y1 - m * x1);
        };

        const winsize = { width: 0, height: 0 };
        const calcWinsize = () => {
          winsize.width = window.innerWidth;
          winsize.height = window.innerHeight;
        };
        calcWinsize();

        let allowTilt = enableTilt;

        const splitLetters = (el) => {
          if (!el) return [];
          if (el.dataset.rawText === undefined) {
            el.dataset.rawText = el.textContent;
          }
          const raw = el.dataset.rawText;
          el.textContent = "";
          const out = [];
          for (const ch of raw) {
            const span = document.createElement("span");
            span.className = "inline-block opacity-0";
            span.textContent = ch === " " ? "\u00A0" : ch;
            span.dataset.initial = span.textContent;
            el.appendChild(span);
            if (ch !== " ") out.push(span);
          }
          return out.sort(() => 0.5 - Math.random());
        };

        const randomizeLetters = (letters) =>
          new Promise((resolve) => {
            const total = letters.length;
            if (!total) return resolve();
            let cnt = 0;
            letters.forEach((letter, pos) => {
              let loopId;
              const spin = () => {
                letter.textContent = scrambleChars[randInt(0, charsTotal - 1)];
                loopId = later(
                  spin,
                  randInt(scrambleMinDelay, scrambleMaxDelay),
                );
              };
              spin();
              later(
                () => {
                  clearTimeout(loopId);
                  letter.style.opacity = 1;
                  letter.textContent = letter.dataset.initial;
                  if (++cnt === total) resolve();
                },
                pos * lineEq(40, 0, 8, 200, total),
              );
            });
          });

        const disassembleLetters = (letters) =>
          new Promise((resolve) => {
            const total = letters.length;
            if (!total) return resolve();
            let cnt = 0;
            letters.forEach((letter, pos) => {
              later(() => {
                letter.style.opacity = 0;
                if (++cnt === total) resolve();
              }, pos * disassembleStep);
            });
          });

        class Slide {
          constructor(el) {
            this.el = el;
            this.imgWrap = el.querySelector("[data-ds='img-wrap']");
            this.img = el.querySelector("[data-ds='img']");
            this.textsWrap = el.querySelector("[data-ds='title-wrap']");
            this.number = el.querySelector("[data-ds='number']");
            this.side = el.querySelector("[data-ds='side']");
            this.titleEl = el.querySelector("[data-ds='title']");
            this.titleLetters = splitLetters(this.titleEl);
            this.sideLetters = splitLetters(this.side);
            this.isCurrent = this.isLeft = this.isRight = false;
            this.calcSizes();
            this.calcTransforms();
            this.initEvents();
          }
          calcSizes() {
            this.width = this.imgWrap.offsetWidth;
            this.height = this.imgWrap.offsetHeight;
          }
          calcTransforms() {
            const d = offsetDivisor;
            const w = this.width;
            const h = this.height;
            const mobile = winsize.width < 768;
            const peekX = winsize.width / 2 + w / 2 - w * mobilePeek;
            const peekY = h * 0.3;
            this.transforms = [
              {
                x: -1 * (winsize.width / 2 + w),
                y: -1 * (winsize.height / 2 + h),
                rotation: -exitRotation,
              },
              mobile
                ? { x: -peekX, y: -peekY, rotation: 0 }
                : {
                  x: -1 * (winsize.width / 2 - w / d),
                  y: -1 * (winsize.height / 2 - h / d),
                  rotation: 0,
                },
              { x: 0, y: 0, rotation: 0 },
              mobile
                ? { x: peekX, y: peekY, rotation: 0 }
                : {
                  x: winsize.width / 2 - w / d,
                  y: winsize.height / 2 - h / d,
                  rotation: 0,
                },
              {
                x: winsize.width / 2 + w,
                y: winsize.height / 2 + h,
                rotation: exitRotation,
              },
              mobile
                ? {
                  x: 0,
                  y: -1 * (winsize.height / 2 - h / 2 - 64),
                  rotation: 0,
                }
                : {
                  x:
                    -1 *
                    (winsize.width / 2 - w / 2 - winsize.width * 0.075),
                  y: 0,
                  rotation: 0,
                },
            ];
          }
          initEvents() {
            this.onEnter = () => {
              if (!this.isCurrent || !allowTilt) return;
              clearTimeout(this.mousetime);
              this.mousetime = later(() => {
                gsap.to(this.img, {
                  duration: hoverScaleDuration,
                  ease: "power3.out",
                  scale: hoverScale,
                });
              }, 40);
            };
            this.onMove = (ev) =>
              raf(() => {
                if (disposed || !allowTilt || !this.isCurrent) return;
                this.tilt(ev);
              });
            this.onLeave = () =>
              raf(() => {
                if (disposed || !allowTilt || !this.isCurrent) return;
                clearTimeout(this.mousetime);
                gsap.to([this.imgWrap, this.textsWrap], {
                  duration: tiltResetDuration,
                  ease: "power4.out",
                  x: 0,
                  y: 0,
                  rotationX: 0,
                  rotationY: 0,
                });
                gsap.to(this.img, {
                  duration: tiltResetDuration,
                  ease: "power4.out",
                  scale: 1,
                });
              });
            this.imgWrap.addEventListener("mouseenter", this.onEnter);
            this.imgWrap.addEventListener("mousemove", this.onMove);
            this.imgWrap.addEventListener("mouseleave", this.onLeave);
            cleanups.push(() => {
              this.imgWrap.removeEventListener("mouseenter", this.onEnter);
              this.imgWrap.removeEventListener("mousemove", this.onMove);
              this.imgWrap.removeEventListener("mouseleave", this.onLeave);
            });
          }
          tilt(ev) {
            const bounds = this.imgWrap.getBoundingClientRect();
            const rel = {
              x: ev.clientX - bounds.left,
              y: ev.clientY - bounds.top,
            };
            const t = tiltTranslate;
            const r = tiltRotate;
            const tx = ((t * 2) / bounds.width) * rel.x - t;
            const ty = ((t * 2) / bounds.height) * rel.y - t;
            const rx = ((r * 2) / bounds.height) * rel.y - r;
            const ry = ((r * 2) / bounds.width) * rel.x - r;

            gsap.to(this.imgWrap, {
              duration: tiltDuration,
              ease: "power1.out",
              x: tx,
              y: ty,
              rotationX: rx,
              rotationY: ry,
            });
            if (tiltCounterTexts) {
              gsap.to(this.textsWrap, {
                duration: tiltDuration,
                ease: "power1.out",
                x: -tx,
                y: -ty,
              });
            }
          }
          position(pos) {
            gsap.set(this.imgWrap, {
              x: this.transforms[pos].x,
              y: this.transforms[pos].y,
              rotationX: 0,
              rotationY: 0,
              rotationZ: this.transforms[pos].rotation,
              opacity: 1,
            });
          }
          setCurrent(isContentOpen) {
            this.isCurrent = true;
            this.el.dataset.state = "current";
            this.position(isContentOpen ? 5 : 2);
          }
          setLeft(isContentOpen) {
            this.isRight = this.isCurrent = false;
            this.isLeft = true;
            this.el.dataset.state = "visible";
            this.position(isContentOpen ? 0 : 1);
          }
          setRight(isContentOpen) {
            this.isLeft = this.isCurrent = false;
            this.isRight = true;
            this.el.dataset.state = "visible";
            this.position(isContentOpen ? 4 : 3);
          }
          reset() {
            this.isRight = this.isLeft = this.isCurrent = false;
            this.el.dataset.state = "idle";
          }
          hide() {
            gsap.set(this.imgWrap, {
              x: 0,
              y: 0,
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              opacity: 0,
            });
          }
          moveToPosition(settings) {
            return new Promise((resolve) => {
              gsap.to(this.imgWrap, {
                duration: navDuration,
                ease: navEase,
                overwrite: "auto",
                delay: settings.delay || 0,
                startAt:
                  settings.from !== undefined
                    ? {
                      x: this.transforms[settings.from + 2].x,
                      y: this.transforms[settings.from + 2].y,
                      rotationX: 0,
                      rotationY: 0,
                      rotationZ: this.transforms[settings.from + 2].rotation,
                    }
                    : {},
                x: this.transforms[settings.position + 2].x,
                y: this.transforms[settings.position + 2].y,
                rotationX: 0,
                rotationY: 0,
                rotationZ: this.transforms[settings.position + 2].rotation,
                onStart:
                  settings.from !== undefined
                    ? () => gsap.set(this.imgWrap, { opacity: 1 })
                    : null,
                onComplete: resolve,
              });
              if (settings.resetImageScale) {
                gsap.to(this.img, {
                  duration: navDuration,
                  ease: navEase,
                  scale: 1,
                });
              }
            });
          }
          hideTexts(animation = false) {
            if (animation) {
              disassembleLetters(this.titleLetters).then(() =>
                gsap.set(this.textsWrap, { opacity: 0 }),
              );
              disassembleLetters(this.sideLetters).then(() =>
                gsap.set(this.side, { opacity: 0 }),
              );
            } else {
              gsap.set([this.textsWrap, this.side], { opacity: 0 });
            }
          }
          showTexts(animation = true) {
            gsap.set([this.textsWrap, this.side], { opacity: 1 });
            if (!animation) {
              [...this.titleLetters, ...this.sideLetters].forEach((l) => {
                l.style.opacity = 1;
              });
              return;
            }
            randomizeLetters(this.titleLetters);
            randomizeLetters(this.sideLetters);
            if (this.number) {
              gsap.to(this.number, {
                duration: 0.6,
                ease: "elastic.out(1, 0.5)",
                startAt: { x: "-10%", opacity: 0 },
                x: "0%",
                opacity: 1,
              });
            }
          }
        }

        class Content {
          constructor(el, closeBtn, onClose) {
            this.el = el;
            this.closeBtn = closeBtn;
            this.items = [
              closeBtn,
              el.querySelector("[data-ds='c-number']"),
              el.querySelector("[data-ds='c-title']"),
              el.querySelector("[data-ds='c-subtitle']"),
              el.querySelector("[data-ds='c-text']"),
            ].filter(Boolean);
            this.onClose = onClose;
          }
          show() {
            this.el.dataset.state = "current";
            gsap.to(this.items, {
              duration: 0.8,
              ease: "power4.out",
              delay: 0.4,
              opacity: 1,
              startAt: { y: 40 },
              y: 0,
              stagger: 0.05,
            });
          }
          hide() {
            this.el.dataset.state = "idle";
            gsap.to([...this.items].reverse(), {
              duration: 0.3,
              ease: "power3.in",
              opacity: 0,
              y: 10,
              stagger: 0.01,
            });
          }
        }

        const deco = root.querySelector("[data-ds='deco']");
        const stage = root.querySelector("[data-ds='stage']");
        const closeBtn = root.querySelector("[data-ds='close']");
        const slideEls = Array.from(root.querySelectorAll("[data-ds='slide']"));
        const slideObjs = slideEls.map((el) => new Slide(el));
        const total = slideObjs.length;

        const show = {
          current: Math.min(Math.max(initialSlide, 0), total - 1),
          isAnimating: false,
          isContentOpen: false,
        };

        const contentEls = Array.from(
          root.querySelectorAll("[data-ds='content-item']"),
        );
        const contents = contentEls.map(
          (el) => new Content(el, closeBtn, hideContent),
        );

        let currentSlide;
        let nextSlide;
        let prevSlide;

        function render() {
          currentSlide = slideObjs[show.current];
          nextSlide =
            slideObjs[show.current + 1 <= total - 1 ? show.current + 1 : 0];
          prevSlide =
            slideObjs[show.current - 1 >= 0 ? show.current - 1 : total - 1];
          currentSlide.setCurrent();
          nextSlide.setRight();
          prevSlide.setLeft();
        }

        slideObjs.forEach((s) => s.hideTexts(false));
        render();
        currentSlide.showTexts(false);

        function bounceDeco(direction, delay) {
          gsap.to(deco, {
            duration: 0.4,
            ease: "power2.in",
            delay: delay + delay * 0.2,
            x: direction === "next" ? -decoBounce : decoBounce,
            y: direction === "next" ? -decoBounce : decoBounce,
            onComplete: () => {
              gsap.to(deco, {
                duration: 0.6,
                ease: "power2.out",
                x: 0,
                y: 0,
              });
            },
          });
        }

        function showContent() {
          if (!enableContent || show.isContentOpen || show.isAnimating) return;
          allowTilt = false;
          show.isContentOpen = true;
          stage.dataset.preview = "open";
          clearTimeout(currentSlide.mousetime);
          gsap.killTweensOf([currentSlide.imgWrap, currentSlide.textsWrap]);
          gsap.set(currentSlide.imgWrap, { rotationX: 0, rotationY: 0 });
          gsap.set(currentSlide.textsWrap, { x: 0, y: 0 });
          gsap.to(deco, {
            duration: navDuration,
            ease: navEase,
            scaleX: winsize.width / deco.offsetWidth,
            scaleY: winsize.height / deco.offsetHeight,
            x: decoOffsetX,
            y: decoOffsetY,
          });
          prevSlide.moveToPosition({ position: -2 });
          nextSlide.moveToPosition({ position: 2 });
          currentSlide.moveToPosition({ position: 3, resetImageScale: true });
          contents[show.current].show();
          currentSlide.hideTexts(true);
        }

        function hideContent() {
          if (!show.isContentOpen || show.isAnimating) return;
          stage.dataset.preview = "closed";
          contents[show.current].hide();
          gsap.to(deco, {
            duration: navDuration,
            ease: navEase,
            scaleX: 1,
            scaleY: 1,
            x: 0,
            y: 0,
          });
          prevSlide.moveToPosition({ position: -1 });
          nextSlide.moveToPosition({ position: 1 });
          currentSlide.moveToPosition({ position: 0 }).then(() => {
            allowTilt = enableTilt;
            show.isContentOpen = false;
          });
          currentSlide.showTexts();
        }

        function navigate(direction) {
          if (show.isAnimating || show.isContentOpen) return;
          if (!loop) {
            if (direction === "next" && show.current === total - 1) return;
            if (direction === "prev" && show.current === 0) return;
          }
          show.isAnimating = true;
          allowTilt = false;

          const upcomingPos =
            direction === "next"
              ? show.current < total - 2
                ? show.current + 2
                : Math.abs(total - 2 - show.current)
              : show.current >= 2
                ? show.current - 2
                : Math.abs(total - 2 + show.current);

          const upcomingSlide = slideObjs[upcomingPos];

          show.current =
            direction === "next"
              ? show.current < total - 1
                ? show.current + 1
                : 0
              : show.current > 0
                ? show.current - 1
                : total - 1;

          const movingPrev = prevSlide;
          const movingNext = nextSlide;
          const movingCurrent = currentSlide;

          movingPrev
            .moveToPosition({
              position: direction === "next" ? -2 : 0,
              delay: direction === "next" ? 0 : navStagger * 2,
            })
            .then(() => {
              if (direction === "next") movingPrev.hide();
            });

          movingCurrent.moveToPosition({
            position: direction === "next" ? -1 : 1,
            delay: navStagger,
          });
          movingCurrent.hideTexts();

          bounceDeco(direction, navStagger);

          movingNext
            .moveToPosition({
              position: direction === "next" ? 0 : 2,
              delay: direction === "next" ? navStagger * 2 : 0,
            })
            .then(() => {
              if (direction === "prev") movingNext.hide();
            });

          if (direction === "next") movingNext.showTexts();
          else movingPrev.showTexts();

          upcomingSlide
            .moveToPosition({
              position: direction === "next" ? 1 : -1,
              from: direction === "next" ? 2 : -2,
              delay: navStagger * 3,
            })
            .then(() => {
              [movingNext, movingCurrent, movingPrev].forEach((s) => s.reset());
              render();
              allowTilt = enableTilt;
              show.isAnimating = false;
            });
        }

        slideObjs.forEach((slide) => {
          const onClick = () => {
            if (slide.isRight) navigate("next");
            else if (slide.isLeft) navigate("prev");
            else showContent();
          };
          slide.imgWrap.addEventListener("click", onClick);
          cleanups.push(() =>
            slide.imgWrap.removeEventListener("click", onClick),
          );
        });

        if (closeBtn) {
          const onClose = () => hideContent();
          closeBtn.addEventListener("click", onClose);
          cleanups.push(() => closeBtn.removeEventListener("click", onClose));
        }

        root.querySelectorAll("[data-ds='nav']").forEach((btn) => {
          const dir = btn.dataset.dir;
          const onNav = () => navigate(dir);
          btn.addEventListener("click", onNav);
          cleanups.push(() => btn.removeEventListener("click", onNav));
        });

        const onResize = () => {
          calcWinsize();
          slideObjs.forEach((s) => {
            s.calcSizes();
            s.calcTransforms();
          });
          nextSlide.setRight(show.isContentOpen);
          prevSlide.setLeft(show.isContentOpen);
          currentSlide.setCurrent(show.isContentOpen);
          if (show.isContentOpen) {
            gsap.set(deco, {
              scaleX: winsize.width / deco.offsetWidth,
              scaleY: winsize.height / deco.offsetHeight,
              x: decoOffsetX,
              y: decoOffsetY,
            });
          }
        };
        window.addEventListener("resize", onResize);
        cleanups.push(() => window.removeEventListener("resize", onResize));

        const onKey = (ev) => {
          if (ev.key === "ArrowRight" || ev.key === "ArrowDown")
            navigate("next");
          else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp")
            navigate("prev");
          else if (ev.key === "Escape") hideContent();
        };
        window.addEventListener("keydown", onKey);
        cleanups.push(() => window.removeEventListener("keydown", onKey));

        gsap.set(root, { autoAlpha: 1 });
      })
      .catch(() => { });

    return () => {
      disposed = true;
      timeouts.forEach((id) => clearTimeout(id));
      timeouts.clear();
      frames.forEach((id) => cancelAnimationFrame(id));
      frames.clear();
      cleanups.forEach((fn) => fn());
      if (gsapRef && root) gsapRef.killTweensOf(root.querySelectorAll("*"));
      root.querySelectorAll("[data-raw-text]").forEach((el) => {
        el.textContent = el.dataset.rawText;
      });
    };
  }, [
    slides,
    enableTilt,
    enableContent,
    offsetDivisor,
    exitRotation,
    tiltTranslate,
    tiltRotate,
    tiltCounterTexts,
    hoverScale,
    hoverScaleDuration,
    tiltDuration,
    tiltResetDuration,
    navDuration,
    navStagger,
    navEase,
    decoBounce,
    decoOffsetX,
    decoOffsetY,
    scrambleChars,
    scrambleMinDelay,
    scrambleMaxDelay,
    disassembleStep,
    loop,
    initialSlide,
    imageAspect,
    columnWidth,
    mobileColumnWidth,
    mobilePeek,
  ]);

  const total = slides.length;

  const rootStyle = {
    height,
    color: textColor,
    backgroundColor: bgColor,
    fontFamily: `"${fontFamily}", sans-serif`,
    "--h": height,
    "--ar": imageAspect,
    "--col-d": `${columnWidth}%`,
    "--col-m": `${mobileColumnWidth}%`,
    "--pb": `${slidePaddingBottom}vh`,
    "--c-w": `${contentWidth}%`,
    "--c-r": `${contentRight}%`,
    "--c-cols": contentColumns,
    "--c-ts": contentTitleSize,
    "--c-pt": `calc(4rem + ${mobileColumnWidth}vw / ${imageAspect} + 1.5rem)`,
    "--close-l": `${100 - contentWidth - contentRight - 0.5}%`,
    "--st": slideTitleSize,
    "--st-m": slideTitleSizeMobile,
    "--side": sideColor,
    "--nav-bg": navBgColor,
    "--nav-fg": navColor,
  };

  const navArrow = (
    <svg viewBox="0 0 408 408" className="block h-5 w-5 fill-current">
      <polygon points="204 0 168.3 35.7 311.1 178.5 0 178.5 0 229.5 311.1 229.5 168.3 372.3 204 408 408 204" />
    </svg>
  );

  return (
    <div
      ref={rootRef}
      className={`relative w-full overflow-hidden ${className}`}
      style={rootStyle}
    >
      <link
        rel="stylesheet"
        href={`https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, "+")}:wght@400;500;700&display=swap`}
      />

      <div
        data-ds="stage"
        data-preview="closed"
        className="group/stage relative grid h-full w-full grid-cols-[1fr_var(--col)_1fr] grid-rows-[100%] overflow-hidden [--col:var(--col-m)] md:[--col:var(--col-d)]"
      >
        <div
          data-ds="deco"
          className={`relative -right-5 col-start-2 row-start-1 -mt-10 self-center [aspect-ratio:var(--ar)] ${FRAME}`}
          style={{ backgroundColor: decoColor }}
        />

        {slides.map((slide, i) => (
          <div
            key={i}
            data-ds="slide"
            data-state="idle"
            className="group/slide pointer-events-none relative col-start-2 row-start-1 flex h-full w-full cursor-pointer items-center justify-center group-data-[preview=open]/stage:cursor-default"
          >
            <div className={`relative ${FRAME}`}>
              <div
                data-ds="img-wrap"
                className="pointer-events-none relative z-[100] w-full overflow-hidden opacity-0 [aspect-ratio:var(--ar)] group-data-[state=current]/slide:pointer-events-auto group-data-[state=visible]/slide:pointer-events-auto"
              >
                <div
                  data-ds="img"
                  className="pointer-events-none absolute left-0 top-0 h-full w-full scale-[1.01] bg-cover bg-center"
                  style={{ backgroundImage: `url(${slide.image})` }}
                  role="img"
                  aria-label={slide.title}
                />
              </div>

              <div className="pointer-events-none absolute left-0 top-full z-[1000] w-full pt-4 md:pt-6">
                <div
                  data-ds="side"
                  className={`text-[0.7rem] font-medium uppercase tracking-[0.22em] text-[color:var(--side)] opacity-0 ${showSideLabel ? "block" : "hidden"}`}
                >
                  {slide.side}
                </div>

                <div data-ds="title-wrap" className="relative mt-2 opacity-0">
                  {showNumbers && (
                    <span
                      data-ds="number"
                      className="absolute right-0 top-1 text-xs tabular-nums tracking-[0.18em] text-[color:var(--side)]"
                    >
                      {pad(i + 1)} / {pad(total)}
                    </span>
                  )}
                  <h3
                    data-ds="title"
                    className="m-0 pr-16 text-[length:var(--st-m)] font-medium leading-none md:text-[length:var(--st)]"
                  >
                    {slide.title}
                  </h3>
                  <h4 className="m-0 mt-2 text-sm font-normal leading-snug opacity-70 md:text-base">
                    {slide.subtitle}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        ))}

        {showNav && (
          <>
            <button
              type="button"
              data-ds="nav"
              data-dir="prev"
              aria-label={prevLabel}
              className={`${NAV} left-4 top-4 md:left-8 md:top-8 group-data-[preview=open]/stage:-translate-x-full group-data-[preview=open]/stage:-translate-y-full`}
            >
              <span className="block -rotate-[135deg]">{navArrow}</span>
            </button>
            <button
              type="button"
              data-ds="nav"
              data-dir="next"
              aria-label={nextLabel}
              className={`${NAV} bottom-4 right-4 md:bottom-8 md:right-8 group-data-[preview=open]/stage:translate-x-full group-data-[preview=open]/stage:translate-y-full`}
            >
              <span className="block rotate-45">{navArrow}</span>
            </button>
          </>
        )}
      </div>

      {enableContent && (
        <div className="pointer-events-none absolute left-0 top-0 z-[100] h-full w-full">
          {slides.map((slide, i) => (
            <div
              key={i}
              data-ds="content-item"
              data-state="idle"
              className="peer pointer-events-none absolute right-0 top-0 h-full w-full overflow-auto px-[5vw] pb-[10vh] pt-[var(--c-pt)] data-[state=current]:pointer-events-auto md:right-[var(--c-r)] md:w-[var(--c-w)] md:overflow-visible md:px-0 md:pb-[var(--pb)] md:pt-[calc(10vh_+_5rem)]"
            >
              <span
                data-ds="c-number"
                className="mb-2 block text-sm font-medium tabular-nums tracking-[0.18em] text-[color:var(--side)] opacity-0 md:absolute md:bottom-[var(--pb)] md:right-0 md:mb-0 md:text-[2rem]"
              >
                {pad(i + 1)} / {pad(total)}
              </span>
              <h3
                data-ds="c-title"
                className="my-2 break-words text-3xl font-medium leading-none opacity-0 md:text-[length:var(--c-ts)]"
              >
                {slide.title}
              </h3>
              <h4
                data-ds="c-subtitle"
                className="mb-4 text-base font-normal text-[color:var(--side)] opacity-0 md:mb-[7.5vh] md:text-lg"
              >
                {slide.subtitle}
              </h4>
              <div
                data-ds="c-text"
                className="text-sm leading-relaxed opacity-0 md:max-w-[600px] md:gap-x-8 md:text-left md:[column-count:var(--c-cols)]"
              >
                {slide.text}
              </div>
            </div>
          ))}
          <button
            type="button"
            data-ds="close"
            aria-label={closeLabel}
            className="pointer-events-none absolute left-4 top-4 m-0 border-0 bg-transparent p-0 text-current opacity-0 outline-none peer-data-[state=current]:pointer-events-auto md:left-[var(--close-l)] md:top-[calc(10vh_+_1rem)]"
          >
            <svg viewBox="0 0 54 24" className="block w-8 fill-current">
              <path d="M.42 11.158L12.38.256c.333-.27.696-.322 1.09-.155.395.166.593.467.593.903v6.977h38.87c.29 0 .53.093.716.28.187.187.28.426.28.716v5.98c0 .29-.093.53-.28.716a.971.971 0 0 1-.716.28h-38.87v6.977c0 .416-.199.717-.592.903-.395.167-.759.104-1.09-.186L.42 12.62a1.018 1.018 0 0 1 0-1.462z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}