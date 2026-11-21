"use client";

import { useEffect, useRef, useState } from "react";

function hexToRgbStr(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

const FRONT_BG = [
  "radial-gradient(circle at 50% 50%, transparent 50%, rgba(var(--c-side-rgb), 0.4) 54%, var(--c-m) 54%)",
  "linear-gradient(210deg, var(--c-d) 32%, transparent 32%)",
  "linear-gradient(150deg, var(--c-d) 32%, transparent 32%)",
  "linear-gradient(to right, var(--c-d) 22%, transparent 22%, transparent 78%, var(--c-d) 78%)",
  "linear-gradient(to bottom, var(--c-l) 44%, transparent 44%, transparent 65%, var(--c-l) 65%, var(--c-l) 71%, var(--c-d) 71%)",
  "linear-gradient(to right, transparent 28%, var(--c-l) 28%, var(--c-l) 34%, var(--c-d) 34%, var(--c-d) 40%, var(--c-l) 40%, var(--c-l) 47%, var(--c-d) 47%, var(--c-d) 53%, var(--c-l) 53%, var(--c-l) 60%, var(--c-d) 60%, var(--c-d) 66%, var(--c-l) 66%, var(--c-l) 72%, transparent 72%)",
].join(", ");

const BACK_BG = [
  "radial-gradient(circle at 50% 50%, transparent 50%, rgba(var(--c-side-rgb), 0.4) 54%, var(--c-m) 54%)",
  "radial-gradient(circle at 50% 40%, var(--c-l) 23%, transparent 23%)",
  "radial-gradient(circle at 50% 100%, var(--c-l) 35%, transparent 35%)",
].join(", ");

const SHINE_BG = [
  "radial-gradient(circle at 25% 65%, transparent 50%, rgba(255, 255, 255, 0.9) 90%)",
  "linear-gradient(55deg, transparent calc(var(--shine-bg-multiplier, 50%) + 0%), var(--shine) calc(var(--shine-bg-multiplier, 50%) + 0%), transparent calc(var(--shine-bg-multiplier, 50%) + 50%))",
].join(", ");

const SPLASH_BG = [
  "radial-gradient(circle at 35% 97%, rgba(var(--bg-button-rgb), 0.4) 0.04rem, transparent 0.04rem)",
  "radial-gradient(circle at 45% 92%, rgba(var(--bg-button-rgb), 0.4) 0.04rem, transparent 0.02rem)",
  "radial-gradient(circle at 55% 98%, rgba(var(--bg-button-rgb), 0.4) 0.04rem, transparent 0.04rem)",
  "radial-gradient(circle at 65% 96%, rgba(var(--bg-button-rgb), 0.4) 0.06rem, transparent 0.06rem)",
].join(", ");

const faceClass = "absolute left-0 top-0 z-[3] h-full w-full rounded-full";

export default function TipCoinButton({
  className = "",
  bgButton = "#031032",
  fontColor = "#ffffff",
  buttonText = "Send me a tip",
  thankYouText = "Thank you!",
  thankYouColor = "#ffffff",
  coinSizeRem = 3.5,
  colorLight = "#fcfaf9",
  colorMid = "#c2cadf",
  colorDark = "#8590b3",
  colorSide = "#737c99",
  colorShine = "#e9f4ff",
  maxMoveLoopCount = 150,
  coinLandScale = 0.7,
  buttonWidth = "9.5rem",
  buttonHeight = "2.6rem",
  fontFamily = "'Quicksand', sans-serif",
  fontUrl = "https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600&display=swap",
}) {
  const buttonRef = useRef(null);
  const coinRef = useRef(null);
  const lockRef = useRef(false);
  const frameRef = useRef(null);
  const timersRef = useRef(new Set());

  const [active, setActive] = useState(false);
  const [shrink, setShrink] = useState(false);
  const [landed, setLanded] = useState(false);

  const coinSizeStr = `${coinSizeRem}rem`;
  const coinThicknessStr = `${coinSizeRem / 11}rem`;

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const resetCoin = () => {
    const coin = coinRef.current;
    if (!coin) return;
    coin.style.setProperty("--coin-x-multiplier", 0);
    coin.style.setProperty("--coin-scale-multiplier", 0);
    coin.style.setProperty("--coin-rotation-multiplier", 0);
    coin.style.setProperty("--shine-opacity-multiplier", 0.4);
    coin.style.setProperty("--shine-bg-multiplier", "50%");
    coin.style.setProperty("--front-scale-multiplier", 1);
    coin.style.setProperty("--front-y-multiplier", 0);
    coin.style.setProperty("opacity", 1);
    later(() => {
      lockRef.current = false;
    }, 300);
  };

  const flipCoin = (sideRotationCount, maxFlipAngle) => {
    const coin = coinRef.current;
    if (!coin) return;
    let count = 0;

    const step = () => {
      count++;
      const p = count / maxMoveLoopCount;
      const angle = -maxFlipAngle * Math.pow(p - 1, 2) + maxFlipAngle;

      coin.style.setProperty(
        "--coin-y-multiplier",
        -11 * Math.pow(p * 2 - 1, 4) + 11,
      );
      coin.style.setProperty("--coin-x-multiplier", p);
      coin.style.setProperty(
        "--coin-scale-multiplier",
        p * (coinLandScale - 0.4),
      );
      coin.style.setProperty(
        "--coin-rotation-multiplier",
        p * sideRotationCount,
      );

      coin.style.setProperty(
        "--front-scale-multiplier",
        Math.max(Math.cos(angle), 0),
      );
      coin.style.setProperty("--front-y-multiplier", Math.sin(angle));

      coin.style.setProperty(
        "--middle-scale-multiplier",
        Math.abs(Math.cos(angle)),
      );
      coin.style.setProperty(
        "--middle-y-multiplier",
        Math.cos((angle + Math.PI / 2) % Math.PI),
      );

      coin.style.setProperty(
        "--back-scale-multiplier",
        Math.max(Math.cos(angle - Math.PI), 0),
      );
      coin.style.setProperty(
        "--back-y-multiplier",
        Math.sin(angle - Math.PI),
      );

      coin.style.setProperty(
        "--shine-opacity-multiplier",
        4 * Math.sin((angle + Math.PI / 2) % Math.PI) - 3.2,
      );
      coin.style.setProperty(
        "--shine-bg-multiplier",
        -40 * (Math.cos((angle + Math.PI / 2) % Math.PI) - 0.5) + "%",
      );

      if (count < maxMoveLoopCount) {
        if (count === maxMoveLoopCount - 6) setShrink(true);
        frameRef.current = requestAnimationFrame(step);
      } else {
        setLanded(true);
        coin.style.setProperty("opacity", 0);
        later(() => {
          setActive(false);
          setShrink(false);
          setLanded(false);
          later(resetCoin, 300);
        }, 1500);
      }
    };

    step();
  };

  const handleClick = () => {
    if (lockRef.current || active) return;
    setActive(true);

    buttonRef.current?.animate(
      [
        { transform: "rotate(4deg)" },
        { transform: "rotate(-4deg)", offset: 0.66 },
        { transform: "rotate(0deg)" },
      ],
      { duration: 150, easing: "ease-in-out" },
    );

    later(() => {
      lockRef.current = true;
      flipCoin(
        Math.floor(Math.random() * 5) * 90,
        (Math.floor(Math.random() * 4) + 3) * Math.PI,
      );
    }, 50);
  };

  return (
    <div
      className={`flex h-screen w-full items-center justify-center antialiased ${className}`}
    >
      <link rel="stylesheet" href={fontUrl} />

      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        className={`relative top-0 -mb-16 origin-bottom-left cursor-pointer rounded-t-[0.25rem] border-0 bg-transparent text-[0.75rem] font-semibold outline-none [-webkit-tap-highlight-color:transparent] [transition:transform_50ms_ease-in-out] active:[transform:rotate(4deg)] ${active ? "pointer-events-none" : ""
          }`}
        style={{
          "--bg-button": bgButton,
          "--bg-button-rgb": hexToRgbStr(bgButton),
          "--c-l": colorLight,
          "--c-m": colorMid,
          "--c-d": colorDark,
          "--c-side": colorSide,
          "--c-side-rgb": hexToRgbStr(colorSide),
          "--shine": colorShine,
          "--coin-thickness": coinThicknessStr,
          fontFamily,
          height: buttonHeight,
          width: buttonWidth,
        }}
      >
        <span
          aria-hidden="true"
          className={`absolute bottom-0 left-1/2 z-[2] block rounded bg-[color:var(--bg-button)] [transform:translateX(-50%)] ${shrink
              ? "h-2 w-0 [transition:height_250ms_ease-in-out_400ms,width_200ms_ease-in]"
              : active
                ? "h-2 w-[60%] [transition:height_250ms_ease-in-out_400ms,width_250ms_ease-in-out_300ms]"
                : "h-full w-full [transition:height_250ms_ease-in-out_400ms,width_250ms_ease-in-out_300ms]"
            }`}
        />

        <span
          className={`relative z-[3] transition-opacity duration-100 ${active ? "opacity-0 delay-200 ease-linear" : "opacity-100 delay-500"
            }`}
          style={{ color: fontColor, marginRight: "1.8rem" }}
        >
          {buttonText}
        </span>

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 z-[3] w-full origin-bottom [clip-path:inset(-30rem_-12rem_-1rem_-12rem)] [transition:opacity_200ms_linear_100ms,transform_300ms_ease-out] ${landed
              ? "-bottom-4 opacity-0 [transform:scale(2)_translateY(-10px)]"
              : "bottom-0 opacity-100 [transform:none]"
            }`}
          style={{
            height: `calc(11rem + 2 * ${coinSizeStr})`,
            ...(landed
              ? {
                backgroundImage: SPLASH_BG,
                backgroundPosition: "center bottom",
                backgroundSize: "100%",
              }
              : {}),
          }}
        >
          <div
            ref={coinRef}
            className="absolute z-[3]"
            style={{
              width: coinSizeStr,
              height: coinSizeStr,
              bottom: `calc(var(--coin-y-multiplier, 0) * 1rem - ${coinSizeStr})`,
              right: "calc(var(--coin-x-multiplier, 0) * 34% + 16%)",
              transform:
                "translateX(50%) scale(calc(0.4 + var(--coin-scale-multiplier, 0))) rotate(calc(var(--coin-rotation-multiplier, 0) * -1deg))",
              marginBottom: "3.05rem",
              transition: "opacity 100ms linear 200ms",
            }}
          >
            <div
              className="absolute left-0 top-0 z-10 h-full w-full rounded-full"
              style={{
                backgroundImage: SHINE_BG,
                opacity: "var(--shine-opacity-multiplier, 0.4)",
                transform:
                  "translateY(calc(var(--middle-y-multiplier, 0) * var(--coin-thickness) / -2)) scaleY(var(--middle-scale-multiplier, 0)) rotate(calc(var(--coin-rotation-multiplier, 0) * 1deg))",
              }}
            />

            <div
              className={`${faceClass} bg-[color:var(--c-side)]`}
              style={{
                transform:
                  "translateY(calc(var(--middle-y-multiplier, 0) * var(--coin-thickness) / 2)) scaleY(var(--middle-scale-multiplier, 0))",
              }}
            />

            <div
              className={`${faceClass} bg-[color:var(--c-d)]`}
              style={{
                backgroundImage: BACK_BG,
                backgroundSize: "100% 100%",
                transform:
                  "translateY(calc(var(--back-y-multiplier, 0) * var(--coin-thickness) / 2)) scaleY(var(--back-scale-multiplier, 0))",
              }}
            >
              <div
                className="absolute left-0 top-0 z-[3] h-full w-full rounded-full bg-black/20"
                style={{ opacity: "var(--back-y-multiplier, 0)" }}
              />
            </div>

            <div
              className={`${faceClass} bg-[color:var(--c-d)]`}
              style={{
                backgroundImage: FRONT_BG,
                backgroundSize: "100% 100%",
                transform:
                  "translateY(calc(var(--front-y-multiplier, 0) * var(--coin-thickness) / 2)) scaleY(var(--front-scale-multiplier, 1))",
              }}
            >
              <div
                className="absolute left-0 top-0 z-[3] h-full w-full rounded-full bg-black/20"
                style={{ opacity: "var(--front-y-multiplier, 0)" }}
              />
            </div>

            <div
              className="absolute left-0 top-1/2 z-[2] w-full bg-[color:var(--c-side)] [transform:translateY(-50%)]"
              style={{ height: "var(--coin-thickness)" }}
            />
          </div>
        </div>

        <span
          className={`pointer-events-none absolute -bottom-4 left-0 z-[1] h-[110%] w-full text-center text-[0.75rem] font-semibold [transition:transform_200ms_cubic-bezier(0,0,0.35,1.43)] ${landed
              ? "origin-bottom opacity-100 [transform:scale(1)]"
              : "origin-[50%_20%] opacity-0 [transform:scale(0)]"
            }`}
          style={{ color: thankYouColor }}
        >
          {thankYouText}
        </span>
      </button>
    </div>
  );
}