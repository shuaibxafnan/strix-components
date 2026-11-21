"use client";

import { useEffect, useRef, useState } from "react";

const SERIF = "font-['Cormorant_Garamond',Georgia,serif]";
const SANS = "font-['DM_Sans',system-ui,sans-serif]";

const MODERN_CARDS = [
  {
    id: "vapor-01",
    tag: "Archived Collection",
    title: "Liquid Cyber",
    subtitle: "Edition 001 / Chronos",
    image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "vapor-02",
    tag: "Premium Drop",
    title: "Neo Obsidian",
    subtitle: "Edition 042 / Core",
    image:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "vapor-03",
    tag: "Studio Lab",
    title: "Solar Flared",
    subtitle: "Edition 109 / Plasma",
    image:
      "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "vapor-04",
    tag: "Curated Craft",
    title: "Prismatic Wave",
    subtitle: "Edition 088 / Flow",
    image:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80",
  },
];

export default function HorizontalCardStack({
  width = "min(22rem, 82vw)",
  height = "min(30rem, 58dvh)",
  perspective = "1000px",
  zOffset = 16,
  yOffset = 14,
  maxZIndex = 100,
  swapDuration = 400,
  threshold = 60,
  cardsData = MODERN_CARDS,
  hintLabel = "Drag to browse",
  className = "",
}) {
  const [cards, setCards] = useState([]);
  const [swipeState, setSwipeState] = useState({
    isSwiping: false,
    startX: 0,
    currentX: 0,
    deltaX: 0,
    isAnimating: false,
    flipRotation: false,
  });

  const stateRef = useRef(swipeState);
  stateRef.current = swipeState;

  const timersRef = useRef([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  useEffect(() => {
    setCards(cardsData.map((card, index) => ({ ...card, renderIndex: index })));
  }, [cardsData]);

  useEffect(() => {
    const handlePointerUp = () => {
      if (stateRef.current.isSwiping) {
        processSwipeEnd();
      }
    };
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [cards]);

  const handlePointerDown = (e) => {
    if (swipeState.isAnimating) return;
    setSwipeState((prev) => ({
      ...prev,
      isSwiping: true,
      startX: e.clientX,
      currentX: e.clientX,
      deltaX: 0,
    }));
  };

  const handlePointerMove = (e) => {
    if (!swipeState.isSwiping) return;
    const currentX = e.clientX;
    const deltaX = currentX - swipeState.startX;

    setSwipeState((prev) => ({
      ...prev,
      currentX,
      deltaX,
    }));
  };

  const processSwipeEnd = () => {
    const { deltaX, isAnimating } = stateRef.current;
    if (isAnimating) return;

    if (Math.abs(deltaX) > threshold) {
      setSwipeState((prev) => ({
        ...prev,
        isAnimating: true,
        isSwiping: false,
      }));

      timersRef.current.push(
        setTimeout(() => {
          setSwipeState((prev) => ({ ...prev, flipRotation: true }));
        }, swapDuration * 0.5),
      );

      timersRef.current.push(
        setTimeout(() => {
          setCards((prevCards) => {
            if (prevCards.length === 0) return prevCards;
            const [first, ...rest] = prevCards;
            return [...rest, first];
          });
          setSwipeState({
            isSwiping: false,
            startX: 0,
            currentX: 0,
            deltaX: 0,
            isAnimating: false,
            flipRotation: false,
          });
        }, swapDuration),
      );
    } else {
      setSwipeState({
        isSwiping: false,
        startX: 0,
        currentX: 0,
        deltaX: 0,
        isAnimating: false,
        flipRotation: false,
      });
    }
  };

  const activeIndex = cards[0]?.renderIndex ?? 0;

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=DM+Sans:wght@300;400&display=swap');`}</style>

      <div
        className={`flex h-dvh w-full flex-col items-center justify-center gap-10 overflow-hidden bg-black px-4 selection:bg-transparent sm:gap-14 ${className}`}
      >
        <div
          className="relative grid select-none touch-none grid-flow-col place-content-center"
          style={{
            width,
            height,
            transformStyle: "preserve-3d",
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
        >
          {cards.map((card, i) => {
            const isTopCard = card.renderIndex === cards[0]?.renderIndex;

            let transformX = 0;
            let rotateY = 0;
            let opacity = 1;
            let zIndex = maxZIndex - i;

            if (isTopCard) {
              if (swipeState.isSwiping) {
                transformX = swipeState.deltaX;
                rotateY = swipeState.deltaX * 0.15;
                opacity =
                  1 - Math.min(Math.abs(swipeState.deltaX) / 120, 1) * 0.4;
              } else if (swipeState.isAnimating) {
                const direction = Math.sign(swipeState.deltaX) || 1;

                if (!swipeState.flipRotation) {
                  transformX = direction * 340;
                  rotateY = direction * 25;
                  opacity = 0.15;
                } else {
                  transformX = 0;
                  rotateY = -direction * 15;
                  opacity = 1;
                  zIndex = maxZIndex - cards.length;
                }
              }
            }

            const effectiveIndex =
              isTopCard && swipeState.flipRotation ? cards.length - 1 : i;

            const cardStyle = {
              width: "calc(100% - 1.5rem)",
              height: "calc(100% - 1.5rem)",
              zIndex,
              transform: `perspective(${perspective}) translateZ(${-1 * zOffset * effectiveIndex}px) translateY(${yOffset * effectiveIndex}px) translateX(${transformX}px) rotateY(${rotateY}deg)`,
              transition:
                swipeState.isSwiping && isTopCard
                  ? "none"
                  : `transform ${swapDuration}ms cubic-bezier(0.25, 1, 0.5, 1), opacity ${swapDuration}ms ease`,
              opacity: isTopCard ? opacity : 1,
            };

            const dim = Math.min(effectiveIndex * 0.28, 0.85);

            return (
              <article
                key={card.id}
                style={cardStyle}
                className={`group absolute flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/60 bg-black p-4 will-change-transform sm:p-5 ${isTopCard
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-default"
                  }`}
              >
                <div
                  className="pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-500"
                  style={{ opacity: dim }}
                />

                <div className="pointer-events-none flex items-center justify-between px-1">
                  <span
                    className={`${SANS} rounded-full border border-white/15 px-3 py-1 text-[0.6rem] font-normal uppercase tracking-[0.2em] text-white/70`}
                  >
                    {card.tag}
                  </span>
                  <span
                    className={`${SANS} text-[0.65rem] font-light tabular-nums tracking-[0.2em] text-white/40`}
                  >
                    {String(card.renderIndex + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="pointer-events-none relative my-4 min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <img
                    src={card.image}
                    alt={card.title}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                </div>

                <div className="pointer-events-none flex flex-col gap-1.5 px-1 pb-1">
                  <h3
                    className={`${SERIF} m-0 text-3xl font-light leading-none tracking-tight text-white sm:text-[2rem]`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`${SANS} m-0 text-[0.65rem] font-light uppercase tracking-[0.22em] text-white/45`}
                  >
                    {card.subtitle}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-5">
          <div className="flex items-center gap-1.5">
            {cardsData.map((card, i) => (
              <span
                key={card.id}
                className={`h-px transition-all duration-500 ${i === activeIndex ? "w-8 bg-white" : "w-3 bg-white/25"
                  }`}
              />
            ))}
          </div>
          <p
            className={`${SANS} m-0 flex items-center gap-3 text-[0.6rem] font-light uppercase tracking-[0.3em] text-white/35`}
          >
            <svg
              width="14"
              height="8"
              viewBox="0 0 14 8"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M13 4H1M4 1L1 4l3 3"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {hintLabel}
            <svg
              width="14"
              height="8"
              viewBox="0 0 14 8"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 4h12M10 1l3 3-3 3"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </p>
        </div>
      </div>
    </>
  );
}