"use client";

import { useEffect, useState, useRef } from "react";

const DEFAULT_IMAGES = [
  "photo-1533387520709-752d83de3630",
  "photo-1749330513873-09ffa91b0aae",
  "photo-1627896157734-4d7d4388f28b",
  "photo-1778789172736-e8ba37c71124",
  "photo-1778961938903-96617183f739",
  "photo-1678112553355-a9dab855ebf3",
  "photo-1743309411498-a0f4f4b96b65",
  "photo-1781798715946-2e198afc29a7",
  "photo-1725161834547-ba8a90bf5a15",
  "photo-1782806007529-90a2ab4b98d9",
  "photo-1779877716206-f441d5d384d4",
  "photo-1779862946918-a129ac57c60e",
  "photo-1780580940878-248a6ad4b626",
  "photo-1781513747645-757fb2619e57",
  "photo-1780163930838-1502715c3bc1",
  "photo-1780269579991-79bc18ee6f56",
  "photo-1611419010196-a360856fc42f",
  "photo-1777902609361-a8b8b7a697fb",
].map(
  (id) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=80`,
);

export default function CylinderCarousel({
  itemWidth = 50,
  itemHeight = 50,
  itemGap = 5,
  perspective = 250,
  translateZ = -100,
  bgColor = "#f8fafc",
  tipColor = "#64748b",
  tipText = "Use your finger or mouse to swipe up and down :)",
  imageList = DEFAULT_IMAGES,
  imageAlt = "",
  className = "",
}) {
  const [mounted, setMounted] = useState(false);
  const [rotateX, setRotateX] = useState(0);

  const isDragging = useRef(false);
  const startY = useRef(0);
  const startRotateX = useRef(0);

  const itemGapDouble = itemGap * 2;
  const cameraWidth = itemWidth + itemGapDouble;
  const cameraHeight = itemHeight + itemGapDouble;

  const itemCount = imageList.length;
  const itemDeg = 360 / itemCount;
  const radAngleHalf = ((itemDeg / 2) * Math.PI) / 180;
  const computedRadius = cameraHeight / 2 / Math.tan(radAngleHalf);

  useEffect(() => {
    setMounted(true);

    const treatPreventDefault = (e) => {
      if (isDragging.current) e.preventDefault();
    };

    document.body.addEventListener("touchmove", treatPreventDefault, {
      passive: false,
    });
    return () => {
      document.body.removeEventListener("touchmove", treatPreventDefault);
    };
  }, []);

  const handlePointerDown = (e) => {
    isDragging.current = true;
    startY.current = e.clientY || (e.touches && e.touches[0].clientY) || 0;
    startRotateX.current = rotateX;
  };

  const handlePointerMove = (e) => {
    if (!isDragging.current) return;
    const currentY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
    const deltaY = currentY - startY.current;

    const swiperTrackHeight = 468;
    const sweepDegDelta = (deltaY / swiperTrackHeight) * 360;

    setRotateX(startRotateX.current - sweepDegDelta);
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  if (!mounted) {
    return (
      <div
        className={`w-full h-screen flex flex-col items-center justify-center ${className}`}
        style={{ backgroundColor: bgColor }}
      />
    );
  }

  return (
    <div
      className={`w-full h-screen flex flex-col items-center justify-center overflow-hidden relative select-none ${className}`}
      style={{ backgroundColor: bgColor }}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      onTouchCancel={handlePointerUp}
    >
      <div
        className="absolute top-16 px-4 text-center text-xs md:text-sm tracking-wide font-medium pointer-events-none select-none"
        style={{ color: tipColor }}
      >
        {tipText}
      </div>

      <div
        onMouseDown={handlePointerDown}
        onTouchStart={handlePointerDown}
        className="absolute w-[120px] h-[468px] max-h-full cursor-grab active:cursor-grabbing z-50 rounded-xl"
      />

      <div
        className="relative pointer-events-none"
        style={{
          width: `${cameraWidth}px`,
          height: `${cameraHeight}px`,
          perspective: `${perspective}px`,
        }}
      >
        <div
          className="absolute w-full h-full transition-transform duration-300 ease-out"
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(${translateZ}px) rotateX(${rotateX}deg)`,
          }}
        >
          {imageList.map((imgUrl, index) => {
            const currentItemRotationX = index * itemDeg;
            return (
              <img
                key={`slice-node-${index}`}
                src={imgUrl}
                alt={imageAlt}
                loading={index > 6 ? "lazy" : "eager"}
                className="absolute object-cover shadow-md pointer-events-none [backface-visibility:hidden]"
                style={{
                  left: `${itemGap}px`,
                  top: `${itemGap}px`,
                  width: `${itemWidth}px`,
                  height: `${itemHeight}px`,
                  borderRadius: "5px",
                  transform: `rotateX(${currentItemRotationX}deg) translateZ(${computedRadius}px)`,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
