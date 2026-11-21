"use client";

import { useRef, useState, useCallback, useEffect } from "react";

const DEFAULT_ITEMS = [
  { icon: "home", label: "Home" },
  { icon: "search", label: "Search" },
  { icon: "add_circle", label: "Create" },
  { icon: "notifications", label: "Alerts" },
  { icon: "chat_bubble", label: "Messages" },
  { icon: "settings", label: "Settings" },
];

const SPRING =
  "linear(0,0.0018,0.0069 1.15%,0.026 2.3%,0.0637,0.1135 5.18%,0.2229 7.78%,0.5977 15.84%,0.7014,0.7904,0.8641,0.9228,0.9676 28.8%,1.0032 31.68%,1.0225,1.0352 36.29%,1.0431 38.88%,1.046 42.05%,1.0448 44.35%,1.0407 47.23%,1.0118 61.63%,1.0025 69.41%,0.9981 80.35%,0.9992 99.94%)";

export default function ActionBar({
  items = DEFAULT_ITEMS,
  initialIndex = 0,
  tooltipDelay = 300,
  tooltipQuick = 100,
  dockOffset = "1.5rem",
  lensOverhang = 8,
  barBgColor = "rgba(42,47,74,0.82)",
  barBorderColor = "rgba(180,186,217,0.22)",
  iconColor = "#b4bad9",
  hoverIconColor = "#ffffff",
  selectedBgColor = "#ffb454",
  selectedIconColor = "#1b1f33",
  lensTint = "rgba(255,255,255,0.14)",
  lensBorderColor = "rgba(255,255,255,0.45)",
  tooltipBgColor = "#ffb454",
  tooltipTextColor = "#1b1f33",
  className = "",
}) {
  const [selectedIdx, setSelectedIdx] = useState(initialIndex);
  const [activeIdx, setActiveIdx] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [pointerPos, setPointerPos] = useState(null);

  const barRef = useRef(null);
  const btnRefs = useRef([]);
  const tooltipRef = useRef(null);
  const hasTooltip = tooltip !== null;

  const measureBtn = useCallback((idx) => {
    const btn = btnRefs.current[idx];
    const bar = barRef.current;
    if (!btn || !bar) return null;
    const bRect = btn.getBoundingClientRect();
    const pRect = bar.getBoundingClientRect();
    return {
      left: bRect.left - pRect.left,
      top: bRect.top - pRect.top,
      width: bRect.width,
      height: bRect.height,
    };
  }, []);

  const movePointer = useCallback(
    (idx) => {
      const pos = measureBtn(idx);
      if (pos) setPointerPos(pos);
    },
    [measureBtn],
  );

  useEffect(() => {
    movePointer(selectedIdx);
    const ro = new ResizeObserver(() => {
      const target = activeIdx !== null ? activeIdx : selectedIdx;
      movePointer(target);
    });
    if (barRef.current) ro.observe(barRef.current);
    return () => ro.disconnect();
  }, [selectedIdx, activeIdx, movePointer]);

  const showTooltip = useCallback(
    (idx) => {
      clearTimeout(tooltipRef.current);
      const delay = hasTooltip ? tooltipQuick : tooltipDelay;
      tooltipRef.current = setTimeout(() => setTooltip(idx), delay);
    },
    [hasTooltip, tooltipDelay, tooltipQuick],
  );

  const hideTooltip = useCallback(() => {
    clearTimeout(tooltipRef.current);
    setTooltip(null);
  }, []);

  useEffect(() => () => clearTimeout(tooltipRef.current), []);

  const handleClick = (idx) => {
    setSelectedIdx(idx);
    setActiveIdx(null);
    movePointer(idx);
    hideTooltip();
  };

  const handleEnter = (idx) => {
    setActiveIdx(idx);
    movePointer(idx);
    showTooltip(idx);
  };

  const handleLeave = () => {
    setActiveIdx(null);
    movePointer(selectedIdx);
    hideTooltip();
  };

  const getButtonStyle = (isSel, isHovered) => {
    if (isSel) return { backgroundColor: selectedBgColor, color: selectedIconColor };
    if (isHovered) return { backgroundColor: "transparent", color: hoverIconColor };
    return { backgroundColor: "transparent", color: iconColor };
  };

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-50 ${className}`}
      style={{ bottom: dockOffset }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0"
      />

      <div className="relative inline-block">
        {pointerPos ? (
          <div
            className="absolute rounded-full pointer-events-none z-30 border"
            style={{
              top: pointerPos.top - lensOverhang / 2,
              left: pointerPos.left - lensOverhang / 2,
              width: pointerPos.width + lensOverhang,
              height: pointerPos.height + lensOverhang,
              borderColor: lensBorderColor,
              background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 38%), linear-gradient(160deg, ${lensTint}, rgba(255,255,255,0.02) 70%)`,
              WebkitBackdropFilter: "blur(1.5px) saturate(1.8) brightness(1.12)",
              boxShadow:
                "inset 0 1px 1px rgba(255,255,255,0.7), inset 0 -6px 10px rgba(255,255,255,0.1), inset 0 0 0 1px rgba(255,255,255,0.06), 0 10px 22px rgba(0,0,0,0.45)",
              transitionProperty: "top, left, width, height",
              transitionDuration: "0.9s",
              transitionTimingFunction: SPRING,
            }}
          />
        ) : null}

        <div
          ref={barRef}
          className="relative flex items-center gap-1 rounded-full border p-2 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]"
          style={{ backgroundColor: barBgColor, borderColor: barBorderColor }}
        >
          {items.map((item, idx) => {
            const isSel = idx === selectedIdx;
            const isHovered = idx === activeIdx;

            return (
              <div key={idx} className="relative">
                {tooltip === idx && (
                  <div
                    className="absolute bottom-[calc(100%+1.1rem)] left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-medium tracking-wide whitespace-nowrap z-40 pointer-events-none shadow-[0_6px_16px_rgba(0,0,0,0.4)] animate-[tooltipIn_0.12s_ease-out]"
                    style={{ backgroundColor: tooltipBgColor, color: tooltipTextColor }}
                  >
                    {item.label}
                  </div>
                )}

                <button
                  ref={(el) => (btnRefs.current[idx] = el)}
                  onClick={() => handleClick(idx)}
                  onMouseEnter={() => handleEnter(idx)}
                  onMouseLeave={handleLeave}
                  onFocus={() => handleEnter(idx)}
                  onBlur={handleLeave}
                  aria-label={item.label}
                  aria-pressed={isSel}
                  style={getButtonStyle(isSel, isHovered)}
                  className="relative flex h-12 w-12 items-center justify-center rounded-full border-none cursor-pointer transition-colors duration-300 outline-none select-none z-20"
                >
                  <span
                    className="material-symbols-outlined text-[24px] transition-all duration-100"
                    style={{
                      fontVariationSettings: isSel
                        ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24"
                        : "'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 24",
                    }}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes tooltipIn {
          from { opacity: 0; transform: translate(-50%, 4px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </div>
  );
}