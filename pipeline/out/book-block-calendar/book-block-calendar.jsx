"use client";

import { useEffect, useMemo, useRef } from "react";

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1749330513873-09ffa91b0aae?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1627896157734-4d7d4388f28b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1778789172736-e8ba37c71124?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1778961938903-96617183f739?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1678112553355-a9dab855ebf3?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1743309411498-a0f4f4b96b65?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1490682143684-14369e18dce8?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1634325232058-e7b8f80cc20b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1759458856846-097935f54111?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1533387520709-752d83de3630?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1752150127767-77bccbed07e2?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1781935307999-e8bb5e62ebb1?auto=format&fit=crop&w=1000&q=80",
];

const DEFAULT_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DEFAULT_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const HIDE_BACK = "[backface-visibility:hidden]";
const KEEP_3D = "[transform-style:preserve-3d]";

const C = {
  page: `bb-page absolute top-1/2 h-1/2 w-full origin-top transition-transform ${KEEP_3D} motion-reduce:![transition-duration:1ms]`,
  front: `bb-front absolute inset-0 ${HIDE_BACK} ${KEEP_3D}`,
  back: `bb-back absolute inset-0 ${HIDE_BACK} ${KEEP_3D} [transform:rotateX(-180deg)]`,
  backFlipped: `bb-back absolute inset-0 ${HIDE_BACK} ${KEEP_3D} [transform:rotateX(180deg)]`,
  outer: `bb-outer absolute inset-0 z-[999] overflow-hidden ${HIDE_BACK}`,
  content: `bb-content absolute left-0 h-[200%] w-full ${HIDE_BACK}`,
  inner: `bb-inner absolute inset-0 ${HIDE_BACK}`,
  overlay: "bb-overlay absolute inset-0 bg-black/40 opacity-0",
  flipOverlay: "bb-flipoverlay absolute inset-0 bg-black/15 opacity-0",
};

const FLIP = {
  initial: "[transform:rotateX(180deg)]",
  next: "[transform:rotateX(180deg)]",
  prev: "[transform:rotateX(0deg)]",
  nextEnd: "[transform:rotateX(15deg)]",
  prevEnd: "[transform:rotateX(165deg)]",
};

function createBookBlock(el, options) {
  const opts = {
    direction: "ltr",
    speed: 1000,
    easing: "ease-in-out",
    shadows: true,
    shadowSides: 0.2,
    shadowFlip: 0.1,
    circular: false,
    onEndFlip: () => { },
    onBeforeFlip: () => { },
    ...options,
  };

  const items = Array.from(el.children).filter((n) =>
    n.classList.contains("bb-item"),
  );
  const itemsCount = items.length;

  const s = {
    currentIdx: 0,
    previous: -1,
    isAnimating: false,
    end: false,
    elWidth: el.offsetWidth,
    current: items[0],
    nextItem: items[0],
  };
  if (s.current) s.current.style.display = "block";

  let resizeTimer = null;
  const onResize = () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      s.elWidth = el.offsetWidth;
      resizeTimer = null;
    }, 50);
  };
  window.addEventListener("resize", onResize);

  function addSide(side, dir) {
    const page = document.createElement("div");
    page.className =
      side === "left" ? `${C.page} ${FLIP.next}` : C.page;
    const cur = s.current.innerHTML;
    const nxt = s.nextItem.innerHTML;

    if (side === "left") {
      const inner = dir === "next" ? cur : nxt;
      page.innerHTML =
        `<div class="${C.backFlipped}"><div class="${C.outer}"><div class="${C.content} top-0">` +
        `<div class="${C.inner}">${inner}</div></div><div class="${C.overlay}"></div></div></div>`;
    } else if (side === "middle") {
      const front = dir === "next" ? cur : nxt;
      const back = dir === "next" ? nxt : cur;
      page.innerHTML =
        `<div class="${C.front}"><div class="${C.outer}"><div class="${C.content} -top-full">` +
        `<div class="${C.inner}">${front}</div></div><div class="${C.flipOverlay}"></div></div></div>` +
        `<div class="${C.back}"><div class="${C.outer}"><div class="${C.content} top-0" style="width:${s.elWidth}px">` +
        `<div class="${C.inner}">${back}</div></div><div class="${C.flipOverlay}"></div></div></div>`;
    } else {
      const inner = dir === "next" ? nxt : cur;
      page.innerHTML =
        `<div class="${C.front}"><div class="${C.outer}"><div class="${C.content} -top-full">` +
        `<div class="${C.inner}">${inner}</div></div><div class="${C.overlay}"></div></div></div>`;
    }
    return page;
  }

  function layout(dir) {
    const left = addSide("left", dir);
    const middle = addSide("middle", dir);
    const right = addSide("right", dir);

    const oLeft = left.querySelector("div.bb-overlay");
    const oMidFront = middle
      .querySelector("div.bb-front")
      ?.querySelector("div.bb-flipoverlay");
    const oMidBack = middle
      .querySelector("div.bb-back")
      ?.querySelector("div.bb-flipoverlay");
    const oRight = right.querySelector("div.bb-overlay");

    const speed = s.end ? 400 : opts.speed;
    const half = opts.speed / 2;

    const first = items[0];
    el.insertBefore(left, first);
    el.insertBefore(middle, first);
    el.insertBefore(right, first);
    left.style.zIndex = "102";
    middle.style.zIndex = "103";
    right.style.zIndex = "101";

    middle.style.transitionDuration = `${speed}ms`;
    middle.style.transitionTimingFunction = opts.easing;

    middle.addEventListener("transitionend", function onEnd(event) {
      if (!event.target.classList.contains("bb-page")) return;
      middle.removeEventListener("transitionend", onEnd);
      Array.from(el.querySelectorAll(".bb-page")).forEach((p) =>
        p.parentNode === el ? el.removeChild(p) : null,
      );
      s.nextItem.style.display = "block";
      s.end = false;
      s.isAnimating = false;
      const isLimit =
        (dir === "next" && s.currentIdx === itemsCount - 1) ||
        (dir === "prev" && s.currentIdx === 0);
      opts.onEndFlip(s.previous, s.currentIdx, isLimit);
    });

    if (dir === "prev") middle.classList.add(FLIP.initial);

    if (opts.shadows && !s.end) {
      if (dir === "next") {
        if (oMidFront) oMidFront.style.transition = `opacity ${half}ms linear`;
        if (oMidBack) {
          oMidBack.style.transition = `opacity ${half}ms linear ${half}ms`;
          oMidBack.style.opacity = `${opts.shadowFlip}`;
        }
        if (oLeft)
          oLeft.style.transition = `opacity ${half}ms linear ${half}ms`;
        if (oRight) {
          oRight.style.transition = `opacity ${half}ms linear`;
          oRight.style.opacity = `${opts.shadowSides}`;
        }
      } else {
        if (oMidFront) {
          oMidFront.style.transition = `opacity ${half}ms linear ${half}ms`;
          oMidFront.style.opacity = `${opts.shadowFlip}`;
        }
        if (oMidBack) oMidBack.style.transition = `opacity ${half}ms linear`;
        if (oLeft) oLeft.style.transition = `opacity ${half}ms linear`;
        if (oLeft) oLeft.style.opacity = `${opts.shadowSides}`;
        if (oRight)
          oRight.style.transition = `opacity ${half}ms linear ${half}ms`;
      }
    }

    setTimeout(() => {
      if (dir === "prev") middle.classList.remove(FLIP.initial);
      const key = s.end ? (dir === "next" ? "nextEnd" : "prevEnd") : dir;
      middle.classList.add(FLIP[key]);
      if (opts.shadows && !s.end) {
        if (oMidFront)
          oMidFront.style.opacity = dir === "next" ? `${opts.shadowFlip}` : "0";
        if (oMidBack)
          oMidBack.style.opacity = dir === "next" ? "0" : `${opts.shadowFlip}`;
        if (oLeft)
          oLeft.style.opacity = dir === "next" ? `${opts.shadowSides}` : "0";
        if (oRight)
          oRight.style.opacity = dir === "next" ? "0" : `${opts.shadowSides}`;
      }
    }, 25);
  }

  function navigate(dir, page) {
    if (s.isAnimating || itemsCount === 0) return false;
    opts.onBeforeFlip(s.currentIdx);
    s.isAnimating = true;
    s.current = items[s.currentIdx];

    const forward =
      (dir === "next" && opts.direction === "ltr") ||
      (dir === "prev" && opts.direction === "rtl");

    if (page !== undefined) {
      s.previous = s.currentIdx;
      s.currentIdx = page;
    } else if (forward) {
      if (!opts.circular && s.currentIdx === itemsCount - 1) s.end = true;
      else {
        s.previous = s.currentIdx;
        s.currentIdx = s.currentIdx < itemsCount - 1 ? s.currentIdx + 1 : 0;
      }
    } else {
      if (!opts.circular && s.currentIdx === 0) s.end = true;
      else {
        s.previous = s.currentIdx;
        s.currentIdx = s.currentIdx > 0 ? s.currentIdx - 1 : itemsCount - 1;
      }
    }

    s.nextItem = !opts.circular && s.end ? s.current : items[s.currentIdx];
    items.forEach((it) => (it.style.display = "none"));
    layout(dir);
    return true;
  }

  return {
    next: () => navigate(opts.direction === "ltr" ? "next" : "prev"),
    prev: () => navigate(opts.direction === "ltr" ? "prev" : "next"),
    jump: (page) => {
      const target = page - 1;
      if (target === s.currentIdx || target >= itemsCount || target < 0) return;
      const dir =
        opts.direction === "ltr"
          ? target > s.currentIdx
            ? "next"
            : "prev"
          : target > s.currentIdx
            ? "prev"
            : "next";
      navigate(dir, target);
    },
    isActive: () => s.isAnimating,
    destroy: () => {
      window.removeEventListener("resize", onResize);
      if (resizeTimer) clearTimeout(resizeTimer);
      Array.from(el.querySelectorAll(".bb-page")).forEach((p) => p.remove());
      items.forEach((it) => (it.style.display = "none"));
      if (items[0]) items[0].style.display = "block";
    },
  };
}

function buildMonth(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export default function BookBlockCalendar({
  images = DEFAULT_IMAGES,
  year = new Date().getFullYear(),
  monthNames = DEFAULT_MONTHS,
  weekdays = DEFAULT_WEEKDAYS,
  prevLabel = "Previous month",
  nextLabel = "Next month",
  width = 580,
  height = 640,
  calendarHeight = 310,
  speed = 700,
  shadows = true,
  circular = false,
  keyboard = true,
  swipe = true,
  mobileAspect = 0.66,
  mobileCalendarShare = 0.55,
  caption = "",
  pageColor = "#ffffff",
  textColor = "#3f3f46",
  mutedColor = "#a1a1aa",
  lineColor = "#f4f4f5",
  buttonColor = "#ffffff",
  buttonTextColor = "#3f3f46",
  captionColor = "#71717a",
  className = "",
}) {
  const blockRef = useRef(null);
  const apiRef = useRef(null);

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, m) => ({
        label: monthNames[m],
        year: `${year}`,
        rows: buildMonth(year, m),
      })),
    [year, monthNames],
  );

  useEffect(() => {
    if (!blockRef.current) return;
    const api = createBookBlock(blockRef.current, {
      speed,
      shadows,
      circular,
    });
    apiRef.current = api;
    return () => {
      api.destroy();
      apiRef.current = null;
    };
  }, [speed, shadows, circular, year, images]);

  useEffect(() => {
    if (!keyboard) return;
    const onKey = (e) => {
      const key = e.key;
      if (key === "ArrowUp" || key === "ArrowLeft") {
        apiRef.current?.prev();
        e.preventDefault();
      } else if (key === "ArrowDown" || key === "ArrowRight") {
        apiRef.current?.next();
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [keyboard]);

  useEffect(() => {
    const el = blockRef.current;
    if (!el || !swipe) return;
    let x = 0;
    let y = 0;
    const onStart = (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    };
    const onEnd = (e) => {
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) apiRef.current?.next();
      else apiRef.current?.prev();
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
    };
  }, [swipe]);

  const vars = {
    "--w": `${width}px`,
    "--ar": `${width} / ${height}`,
    "--ar-m": mobileAspect,
    "--photo": `${((height - calendarHeight) / height) * 100}%`,
    "--cal": `${(calendarHeight / height) * 100}%`,
    "--photo-m": `${(1 - mobileCalendarShare) * 100}%`,
    "--cal-m": `${mobileCalendarShare * 100}%`,
  };

  return (
    <div
      className={`flex min-h-screen w-full items-center justify-center overflow-x-clip px-4 py-6 font-sans ${className}`}
    >
      <div
        className="relative flex w-full max-w-[var(--w)] flex-col items-center justify-center"
        style={vars}
      >
        <div
          ref={blockRef}
          className="bb-bookblock relative z-30 w-full touch-pan-y shadow-2xl ring-1 ring-black/5 [aspect-ratio:var(--ar-m)] [backface-visibility:hidden] [perspective:900px] sm:[aspect-ratio:var(--ar)] sm:[perspective:1300px]"
          style={{ backgroundColor: pageColor }}
        >
          {months.map((month, i) => (
            <div
              className="bb-item absolute left-0 top-0 hidden h-full w-full overflow-hidden"
              style={{ backgroundColor: pageColor }}
              key={month.label}
            >
              <div className="relative h-[var(--photo-m)] w-full overflow-hidden sm:h-[var(--photo)]">
                <img
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  src={images[i % images.length]}
                  alt={`${month.label} ${month.year}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                <div className="absolute bottom-3 right-3 flex items-baseline gap-2 rounded-xl bg-white/20 px-3 py-1.5 shadow-lg ring-1 ring-white/30 backdrop-blur-md sm:bottom-4 sm:right-5 sm:px-4 sm:py-2">
                  <span className="text-xl font-light sm:text-2xl uppercase tracking-wide text-white drop-shadow-sm">
                    {month.label}
                  </span>
                  <span className="text-sm font-semibold text-white/80">
                    {month.year}
                  </span>
                </div>
              </div>

              <div
                className="relative h-[var(--cal-m)] w-full sm:h-[var(--cal)]"
                style={{ backgroundColor: pageColor }}
              >
                <div className="flex h-full w-full flex-col justify-between p-3 sm:p-4">
                  <div
                    className="grid grid-cols-7 border-b pb-2"
                    style={{ borderColor: lineColor }}
                  >
                    {weekdays.map((d) => (
                      <div
                        key={d}
                        className="text-center text-[10px] font-bold uppercase tracking-wider sm:text-[11px]"
                        style={{ color: mutedColor }}
                      >
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-1 flex-col justify-around pt-2">
                    {month.rows.map((row, r) => (
                      <div className="grid flex-1 grid-cols-7" key={r}>
                        {row.map((day, c) => (
                          <div
                            key={c}
                            className="flex items-center justify-center p-0.5 sm:p-1"
                          >
                            {day ? (
                              <span
                                className="flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-medium transition-colors hover:bg-black/5 sm:h-8 sm:w-8 sm:text-sm"
                                style={{ color: textColor }}
                              >
                                {day}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <nav className="z-10 mt-5 flex sm:mt-6 items-center justify-center gap-3">
          <button
            type="button"
            aria-label={prevLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full shadow-md sm:h-10 sm:w-10 ring-1 ring-black/10 transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: buttonColor, color: buttonTextColor }}
            onClick={(e) => {
              e.preventDefault();
              apiRef.current?.prev();
            }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            type="button"
            aria-label={nextLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full shadow-md sm:h-10 sm:w-10 ring-1 ring-black/10 transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: buttonColor, color: buttonTextColor }}
            onClick={(e) => {
              e.preventDefault();
              apiRef.current?.next();
            }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </nav>

        {caption && (
          <p
            className="mt-3 text-center text-sm font-medium tracking-wide"
            style={{ color: captionColor }}
          >
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}