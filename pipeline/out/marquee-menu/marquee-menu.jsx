"use client";

import { Outfit } from "next/font/google";

const font = Outfit({ subsets: ["latin"], weight: ["400", "900"] });

const DEFAULT_ITEMS = [
  {
    label: "Showreel",
    marquee: "Showreel",
    image:
      "https://images.unsplash.com/photo-1752150127767-77bccbed07e2?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Case Studies",
    marquee: "Case Studies",
    image:
      "https://images.unsplash.com/photo-1781935307999-e8bb5e62ebb1?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Experiments",
    marquee: "Experiments",
    image:
      "https://images.unsplash.com/photo-1595598034023-ca08624ce05d?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Our Crew",
    marquee: "The Crew",
    image:
      "https://images.unsplash.com/photo-1781798715946-2e198afc29a7?auto=format&fit=crop&w=720&q=80",
  },
  {
    label: "Contact",
    marquee: "Contact",
    image:
      "https://images.unsplash.com/photo-1725161834547-ba8a90bf5a15?auto=format&fit=crop&w=720&q=80",
  },
];

const GRAIN_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="220" height="220" filter="url(#n)" opacity="0.55"/></svg>`,
  );

const KEYFRAMES = `
@keyframes mm-grain {
  0%, 100% { transform: translate(0, 0); }
  10% { transform: translate(-5%, -10%); }
  20% { transform: translate(-15%, 5%); }
  30% { transform: translate(7%, -25%); }
  40% { transform: translate(-5%, 25%); }
  50% { transform: translate(-15%, 10%); }
  60% { transform: translate(15%, 0%); }
  70% { transform: translate(0%, 15%); }
  80% { transform: translate(3%, 35%); }
  90% { transform: translate(-10%, 10%); }
}
@keyframes mm-marquee {
  0% { transform: translate3d(var(--mm-mi), 0, 0); }
  100% { transform: translate3d(var(--mm-mf), 0, 0); }
}
`;

export default function MarqueeMenu({
  items = DEFAULT_ITEMS,
  bgColor = "#000",
  textColor = "#fff",
  strokeColor = "#fff",
  strokeWidth = 1.5,
  itemFontSize = "clamp(2.25rem, 10vw, 9rem)",
  itemFontWeight = 900,
  menuPaddingTop = "4rem",
  menuPaddingBottom = "4rem",
  itemPaddingX = "5vw",
  marqueeWidth = "100%",
  marqueeOffset = "20vw",
  marqueeDuration = 5,
  marqueeRepeat = 4,
  marqueeItalic = true,
  marqueeBlendMode = "normal",
  linkFadeDuration = 0.1,
  linkResetDuration = 0.4,
  imageHeight = "50vh",
  imageMaxHeight = "400px",
  imageOffsetX = "6vw",
  imageRotation = 4,
  imageTransition = 0.4,
  showCounter = true,
  counterFontSize = "1rem",
  showGrain = true,
  grainOpacity = 0.1,
  grainDuration = 8,
  className = "",
}) {
  const vars = {
    backgroundColor: bgColor,
    color: textColor,
    "--mm-text": textColor,
    "--mm-stroke": strokeColor,
    "--mm-sw": `${strokeWidth}px`,
    "--mm-fs": itemFontSize,
    "--mm-fw": itemFontWeight,
    "--mm-pt": menuPaddingTop,
    "--mm-pb": menuPaddingBottom,
    "--mm-px": itemPaddingX,
    "--mm-mw": marqueeWidth,
    "--mm-offset": marqueeOffset,
    "--mm-mi": `calc(-25% + ${marqueeOffset})`,
    "--mm-mf": `calc(-50% + ${marqueeOffset})`,
    "--mm-dur": `${marqueeDuration}s`,
    "--mm-fade": `${linkFadeDuration}s`,
    "--mm-reset": `${linkResetDuration}s`,
    "--mm-ih": imageHeight,
    "--mm-imh": imageMaxHeight,
    "--mm-ix": imageOffsetX,
    "--mm-ir": `${imageRotation}deg`,
    "--mm-it": `${imageTransition}s`,
    "--mm-cfs": counterFontSize,
    "--mm-gop": grainOpacity,
    "--mm-gd": `${grainDuration}s`,
  };

  return (
    <div
      className={`relative flex min-h-screen w-full items-center justify-center overflow-hidden antialiased ${font.className} ${className}`}
      style={vars}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {showGrain ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-1/2 -top-full h-[300%] w-[300%] [animation:mm-grain_var(--mm-gd)_steps(10)_infinite] [opacity:var(--mm-gop)] motion-reduce:[animation:none]"
          style={{ backgroundImage: `url("${GRAIN_URI}")` }}
        />
      ) : null}

      <nav className="relative z-10 w-full select-none pb-[var(--mm-pb)] pt-[var(--mm-pt)] [-webkit-touch-callout:none]">
        {items.map((item, i) => (
          <div
            className="relative px-[var(--mm-px)]"
            key={`${item.label}-${i}`}
          >
            <a
              href={item.href || undefined}
              tabIndex={item.href ? undefined : 0}
              className="peer/link relative inline-block cursor-pointer whitespace-nowrap px-[1vw] text-left leading-[1.15] text-transparent outline-none [font-size:var(--mm-fs)] [font-weight:var(--mm-fw)] [-webkit-text-fill-color:transparent] [-webkit-text-stroke:var(--mm-sw)_var(--mm-stroke)] [transition:opacity_var(--mm-reset)] hover:opacity-0 hover:[transition:opacity_var(--mm-fade)] focus-visible:opacity-0 focus-visible:[transition:opacity_var(--mm-fade)]"
            >
              {showCounter ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[60%] left-0 font-normal not-italic leading-normal tracking-normal [font-size:var(--mm-cfs)] [-webkit-text-fill-color:var(--mm-text)] [-webkit-text-stroke:0]"
                >
                  {i + 1}
                </span>
              ) : null}
              {item.label}
            </a>

            {item.image ? (
              <img
                src={item.image}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-full top-1/2 h-[min(var(--mm-ih),22vh)] max-h-[var(--mm-imh)] w-auto max-w-[45vw] sm:h-[var(--mm-ih)] sm:max-w-[40vw] object-cover opacity-0 [transform:translate3d(calc(-100%_-_var(--mm-ix)),-30%,0)_translate3d(0,20px,0)] peer-hover/link:opacity-100 peer-hover/link:[transform:translate3d(calc(-100%_-_var(--mm-ix)),-30%,0)_rotate3d(0,0,1,var(--mm-ir))] peer-hover/link:[transition:all_var(--mm-it)] peer-focus-visible/link:opacity-100 peer-focus-visible/link:[transform:translate3d(calc(-100%_-_var(--mm-ix)),-30%,0)_rotate3d(0,0,1,var(--mm-ir))] peer-focus-visible/link:[transition:all_var(--mm-it)]"
              />
            ) : null}

            <div
              className="pointer-events-none absolute left-0 top-0 w-[var(--mm-mw)] overflow-hidden peer-hover/link:[&>div]:opacity-100 peer-hover/link:[&>div]:[animation-play-state:running] peer-hover/link:[&>div]:[transition:opacity_var(--mm-it)] peer-focus-visible/link:[&>div]:opacity-100 peer-focus-visible/link:[&>div]:[animation-play-state:running] peer-focus-visible/link:[&>div]:[transition:opacity_var(--mm-it)]"
              style={{ mixBlendMode: marqueeBlendMode }}
            >
              <div
                aria-hidden="true"
                className="relative flex w-fit opacity-0 [animation-duration:var(--mm-dur)] [animation-iteration-count:infinite] [animation-name:mm-marquee] [animation-play-state:paused] [animation-timing-function:linear] [transform:translate3d(var(--mm-mi),0,0)] [transition:opacity_var(--mm-fade)] motion-reduce:[animation:none]"
              >
                {Array.from({ length: marqueeRepeat }).map((_, k) => (
                  <span
                    key={k}
                    className={`whitespace-nowrap px-[1vw] text-center leading-[1.15] [font-size:var(--mm-fs)] [font-weight:var(--mm-fw)] ${marqueeItalic ? "italic" : "not-italic"}`}
                  >
                    {item.marquee || item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}