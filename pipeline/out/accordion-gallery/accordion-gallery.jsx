"use client";

import { useEffect, useState } from "react";

const UNSPLASH_IDS = [
  "1506744038136-46273834b3fb",
  "1469474968028-56623f02e42e",
  "1441974231531-c6227db76b6e",
  "1470071459604-3b5ec3a7fe05",
  "1501785888041-af3ef285b470",
  "1472214103451-9374bd1c798e",
  "1507525428034-b723cf961d3e",
  "1518837695005-2083093ee35b",
  "1465146344425-f00d5f5c8f07",
  "1426604966848-d7adac402bff",
];

const DEFAULT_ITEMS = UNSPLASH_IDS.map((id) => ({
  id,
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&h=800&q=80`,
  alt: "Gallery image",
}));

export default function AccordionGallery({
  items = DEFAULT_ITEMS,
  gridBgColor = "#f0f0f0",
  cardBgColor = "#ffffff",
  maxContainerWidth = "1440px",
  containerPadding = "0 3rem",
  cardMinPercent = 1,
  cardActivePercent = 30,
  cardHeightMobile = 400,
  cardHeightDesktop = 600,
  cardCollapsedHeight = 60,
  verticalBreakpoint = 480,
  transitionSpeed = 600,
  initialOpacity = 0.2,
  className = "",
}) {

  const [activeIndex, setActiveIndex] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isVertical, setIsVertical] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const updateLayout = () => setIsVertical(window.innerWidth < verticalBreakpoint);
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, [verticalBreakpoint]);

  const getMarginTopClass = (index) => {
    const position = index + 1;

    const mapZero = [2, 5, 9];
    const mapTwoHalf = [2, 4, 6, 8, 10];
    const mapFive = [3, 7];

    if (mapZero.includes(position) && mapTwoHalf.includes(position)) {

      return "mt-[2.5%]";
    }
    if (mapZero.includes(position)) return "mt-0";
    if (mapTwoHalf.includes(position)) return "mt-[2.5%]";
    if (mapFive.includes(position)) return "mt-[5%]";

    return "mt-0";
  };

  if (!isMounted) {
    return null;
  }

  return (
    <div
      className={`w-full min-h-screen flex items-center justify-center m-0 font-sans select-none antialiased ${className}`}
      style={{ backgroundColor: gridBgColor }}
    >
      <div
        className={`w-full flex justify-center overflow-auto my-0 mx-auto ${isVertical ? "flex-col items-stretch" : "items-start"}`}
        style={{
          maxWidth: maxContainerWidth,
          padding: containerPadding,
        }}
        onMouseLeave={() => setActiveIndex(null)}
      >
        {items.map((item, index) => {

          const isCurrentActive = activeIndex === index;
          const isGlobalDefault = activeIndex === null;
          const showFullOpacity = isCurrentActive || isGlobalDefault;

          return (
            <div
              key={item.id || index}
              className={`relative flex-grow flex-shrink group transition-all ease-[cubic-bezier(0.25,1,0.5,1)] ${isVertical ? "mt-0" : getMarginTopClass(index)}`}
              style={{

                flexBasis: isVertical
                  ? "auto"
                  : isCurrentActive
                    ? `${cardActivePercent}%`
                    : `${cardMinPercent}%`,
                opacity: showFullOpacity ? 1 : initialOpacity,
                transitionDuration: `${transitionSpeed}ms`,
              }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <div
                className="m-1 rounded-md flex justify-center items-center overflow-hidden shadow-sm"
                style={{ backgroundColor: cardBgColor }}
              >
                <picture
                  className="w-full h-0 relative overflow-hidden block"
                  style={{

                    paddingBottom: isVertical
                      ? `${isCurrentActive ? cardHeightMobile : cardCollapsedHeight}px`
                      : typeof window !== "undefined" && window.innerWidth < 768
                        ? `${cardHeightMobile}px`
                        : `${cardHeightDesktop}px`,
                    transition: `padding-bottom ${transitionSpeed}ms cubic-bezier(0.25, 1, 0.5, 1)`,
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.alt || ""}
                    className="absolute top-0 left-0 w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </picture>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}