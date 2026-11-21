"use client";

import { useEffect, useId, useRef } from "react";

const IMG = (n) =>
  `https://raw.githubusercontent.com/shuaibxafnan/vintage-collectibles/refs/heads/main/${n}.png`;

const SERIF = "font-['Cormorant_Garamond',Georgia,serif]";
const SANS = "font-['DM_Sans',system-ui,sans-serif]";

const DEFAULT_PRODUCTS = [
  {
    id: "1",
    image: IMG("pattern-brown"),
    title: "Rosso Antico",
    price: "$300",
    description:
      "A deep crimson glaze, hand turned and fired slowly until the surface glows like embers at dusk.",
  },
  {
    id: "2",
    image: IMG("duo-brown"),
    title: "Terra Quieta",
    price: "$220",
    description:
      "Speckled earth tones with a soft matte finish, shaped to hold a single stem, or nothing at all.",
  },
  {
    id: "3",
    image: IMG("deform-blue"),
    title: "Oro Lento",
    price: "$240",
    description:
      "Warm ochre with a glossy skin that catches the morning light and carries it across the room.",
  },
  {
    id: "4",
    image: IMG("clay"),
    title: "Sol Grande",
    price: "$300",
    description:
      "Generous in form and quiet in presence, a sunlit vessel made to anchor an empty corner.",
  },
  {
    id: "5",
    image: IMG("solid-dblue"),
    title: "Notte Fonda",
    price: "$390",
    description:
      "Matte, softly curved and entirely unhurried. An elegance that asks for nothing in return.",
  },
  {
    id: "6",
    image: IMG("brown-solid"),
    title: "Ambra",
    price: "$340",
    description:
      "Flecked amber clay with a tactile, lived in surface, each piece slightly different from the last.",
  },
  {
    id: "7",
    image: IMG("duo-blue"),
    title: "Selva Chiara",
    price: "$240",
    description:
      "Turned from natural wood and left unadorned, so the grain can do all of the talking.",
  },
];

export default function VaseGrid({
  products = DEFAULT_PRODUCTS,
  columns = 10,
  itemsPerColumn = 5,
  tileSize = "15vw",
  gridGap = "5vw",
  mobileTileSize = "36vw",
  mobileGridGap = "7vw",
  bgColor = "#fff",
  panelBgColor = "#f1f1f1",
  panelWidth = "50vw",
  crossColor = "#313131",
  introDuration = 0.6,
  introStagger = 1.2,
  dragInertia = true,
  closeLabel = "Close",
  className = "",
}) {
  const uid = useId();
  const rootRef = useRef(null);
  const containerRef = useRef(null);
  const gridRef = useRef(null);
  const detailsRef = useRef(null);
  const detailsThumbRef = useRef(null);
  const crossRef = useRef(null);
  const stateRef = useRef({});
  const columnData = Array.from({ length: columns }, (_, colIndex) =>
    Array.from({ length: itemsPerColumn }, (_, rowIndex) => {
      const productIndex = (colIndex * 2 + rowIndex) % products.length;
      return { ...products[productIndex], _key: `${colIndex}-${rowIndex}` };
    }),
  );

  useEffect(() => {
    if (!products.length) return;

    let cancelled = false;

    (async () => {
      const [
        { default: gsap },
        { Draggable },
        { Flip },
        { SplitText },
        { InertiaPlugin },
      ] = await Promise.all([
        import("gsap"),
        import("gsap/Draggable"),
        import("gsap/Flip"),
        import("gsap/SplitText"),
        import("gsap/InertiaPlugin"),
      ]);
      if (cancelled) return;
      {
        gsap.registerPlugin(Draggable, Flip, SplitText, InertiaPlugin);

        const root = rootRef.current;
        const container = containerRef.current;
        const grid = gridRef.current;
        const details = detailsRef.current;
        const detailsThumb = detailsThumbRef.current;
        const cross = crossRef.current;
        if (!root || !container || !grid || !details) return;

        const productEls = [...grid.querySelectorAll("[data-product-id]")];
        const state = stateRef.current;
        const isMobile = () => window.innerWidth <= 600;
        state.showDetails = false;
        state.currentProduct = null;
        state.originalParent = null;
        state.dragged = false;
        state.introDone = false;

        const centerGrid = () => {
          const gridWidth = grid.offsetWidth;
          const gridHeight = grid.offsetHeight;
          const centerX = (window.innerWidth - gridWidth) / 2;
          const centerY = (window.innerHeight - gridHeight) / 2;
          gsap.set(grid, { x: centerX, y: centerY });
        };

        const getBounds = () => ({
          minX: -(grid.offsetWidth - window.innerWidth) - 200,
          maxX: 200,
          minY: -(grid.offsetHeight - window.innerHeight) - 100,
          maxY: 100,
        });

        centerGrid();
        gsap.set(details, { x: 0, xPercent: 100 });

        state.draggable = Draggable.create(grid, {
          type: "x,y",
          bounds: getBounds(),
          inertia: dragInertia,
          edgeResistance: 0.9,
          onDragStart: () => {
            state.dragged = true;
            container.classList.add("is-dragging");
          },
          onDragEnd: () => {
            container.classList.remove("is-dragging");
            clearTimeout(state.dragTimer);
            state.dragTimer = setTimeout(() => {
              state.dragged = false;
            }, 50);
          },
        })[0];

        const onWheel = (e) => {
          e.preventDefault();
          const deltaX = -e.deltaX * 7;
          const deltaY = -e.deltaY * 7;
          const currentX = gsap.getProperty(grid, "x");
          const currentY = gsap.getProperty(grid, "y");
          const bounds = getBounds();
          gsap.to(grid, {
            x: Math.max(bounds.minX, Math.min(bounds.maxX, currentX + deltaX)),
            y: Math.max(bounds.minY, Math.min(bounds.maxY, currentY + deltaY)),
            duration: 0.3,
            ease: "power3.out",
          });
        };

        const onResize = () => {
          if (state.draggable) state.draggable.vars.bounds = getBounds();
        };

        const onMouseMove = (e) => {
          if (!state.showDetails || !cross || isMobile()) return;
          gsap.to(cross, {
            x: e.clientX - cross.offsetWidth / 2,
            y: e.clientY - cross.offsetHeight / 2,
            duration: 0.4,
            ease: "power2.out",
          });
        };

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.target === state.currentProduct) return;
              if (entry.isIntersecting) {
                gsap.to(entry.target, {
                  scale: 1,
                  opacity: 1,
                  duration: 0.5,
                  ease: "power2.out",
                });
              } else {
                gsap.to(entry.target, {
                  opacity: 0,
                  scale: 0.5,
                  duration: 0.5,
                  ease: "power2.in",
                });
              }
            });
          },
          { root: null, threshold: 0.1 },
        );

        const titles = details.querySelectorAll("[data-title]");
        const prices = details.querySelectorAll("[data-price]");
        const texts = details.querySelectorAll("[data-desc]");

        const splitTitles = new SplitText(titles, {
          type: "lines, chars",
          mask: "lines",
          charsClass: "char",
        });
        const splitPrices = new SplitText(prices, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
        });
        const splitTexts = new SplitText(texts, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
        });
        const reverters = [splitTitles, splitPrices, splitTexts];

        gsap.set(
          [...titles].flatMap((t) => [...t.querySelectorAll(".char")]),
          { yPercent: 100 },
        );
        gsap.set(
          [...prices].flatMap((p) => [...p.querySelectorAll(".line")]),
          { yPercent: 100 },
        );
        gsap.set(
          [...texts].flatMap((t) => [...t.querySelectorAll(".line")]),
          { yPercent: 100 },
        );

        const flipProduct = (product) => {
          state.currentProduct = product;
          state.originalParent = product.parentNode;
          observer.unobserve(product);

          const flipState = Flip.getState(product);
          detailsThumb.appendChild(product);
          Flip.from(flipState, {
            absolute: true,
            duration: 1.2,
            ease: "power3.inOut",
          });

          if (cross)
            gsap.to(cross, {
              scale: 1,
              duration: 0.4,
              delay: 0.5,
              ease: "power2.out",
            });
        };

        const unFlipProduct = () => {
          const product = state.currentProduct;
          const originalParent = state.originalParent;
          if (!product || !originalParent) return;

          if (cross)
            gsap.to(cross, { scale: 0, duration: 0.4, ease: "power2.out" });

          const finalRect = originalParent.getBoundingClientRect();
          const currentRect = product.getBoundingClientRect();
          const thumbRect = detailsThumb.getBoundingClientRect();

          gsap.set(product, {
            position: "absolute",
            top: currentRect.top - thumbRect.top + "px",
            left: currentRect.left - thumbRect.left + "px",
            width: currentRect.width + "px",
            height: currentRect.height + "px",
            zIndex: 10000,
          });

          gsap.to(product, {
            top: finalRect.top - thumbRect.top + "px",
            left: finalRect.left - thumbRect.left + "px",
            width: finalRect.width + "px",
            height: finalRect.height + "px",
            duration: 1.2,
            delay: 0.3,
            ease: "power3.inOut",
            onComplete: () => {
              originalParent.appendChild(product);
              gsap.set(product, {
                position: "",
                top: "",
                left: "",
                width: "",
                height: "",
                zIndex: "",
              });
              observer.observe(product);
              state.currentProduct = null;
              state.originalParent = null;
            },
          });
        };

        const revealContent = (id, delay = 0.4) => {
          const title = details.querySelector(`[data-title="${id}"]`);
          const price = details.querySelector(`[data-price="${id}"]`);
          const text = details.querySelector(`[data-desc="${id}"]`);
          if (title) {
            gsap.to(title.querySelectorAll(".char"), {
              yPercent: 0,
              duration: 1.1,
              delay,
              ease: "power3.inOut",
              stagger: 0.025,
            });
          }
          if (price) {
            gsap.to(price.querySelectorAll(".line"), {
              yPercent: 0,
              duration: 0.9,
              delay: delay + 0.1,
              ease: "power3.inOut",
            });
          }
          if (text) {
            gsap.to(text.querySelectorAll(".line"), {
              yPercent: 0,
              duration: 1.1,
              delay: delay + 0.05,
              ease: "power3.inOut",
              stagger: 0.05,
            });
          }
        };

        const hideContent = (id) => {
          const title = details.querySelector(`[data-title="${id}"]`);
          const price = details.querySelector(`[data-price="${id}"]`);
          const text = details.querySelector(`[data-desc="${id}"]`);
          if (title) {
            gsap.to(title.querySelectorAll(".char"), {
              yPercent: 100,
              duration: 0.5,
              ease: "power3.inOut",
              stagger: { amount: 0.02, from: "end" },
            });
          }
          if (price) {
            gsap.to(price.querySelectorAll(".line"), {
              yPercent: 100,
              duration: 0.4,
              ease: "power3.inOut",
            });
          }
          if (text) {
            gsap.to(text.querySelectorAll(".line"), {
              yPercent: 100,
              duration: 0.5,
              ease: "power3.inOut",
              stagger: 0.04,
            });
          }
        };

        const showDetails = (product) => {
          if (state.showDetails) return;
          state.showDetails = true;
          details.classList.add("is-showing");
          container.classList.add("is-details-showing");

          gsap.to(container, {
            x: isMobile() ? 0 : -details.offsetWidth,
            duration: 1.2,
            ease: "power3.inOut",
          });
          gsap.to(details, {
            xPercent: 0,
            duration: 1.2,
            ease: "power3.inOut",
          });
          if (cross && isMobile()) {
            gsap.set(cross, {
              x: window.innerWidth - cross.offsetWidth - 24,
              y: 28,
            });
          }

          flipProduct(product);
          revealContent(product.dataset.productId);
        };

        const switchDetails = (product) => {
          const outgoingProduct = state.currentProduct;
          const outgoingParent = state.originalParent;
          const outgoingId = outgoingProduct?.dataset.productId;
          if (outgoingId) hideContent(outgoingId);

          state.currentProduct = product;
          state.originalParent = product.parentNode;
          observer.unobserve(product);

          const targets = [product, outgoingProduct].filter(Boolean);
          Flip.killFlipsOf(targets, true);
          const flipState = Flip.getState(targets);

          if (outgoingProduct && outgoingParent) {
            outgoingParent.appendChild(outgoingProduct);
          }
          detailsThumb.appendChild(product);

          Flip.from(flipState, {
            absolute: true,
            duration: 0.9,
            ease: "power3.inOut",
            onComplete: () => {
              if (outgoingProduct) observer.observe(outgoingProduct);
            },
          });

          revealContent(product.dataset.productId, 0.2);
        };

        const hideDetails = () => {
          state.showDetails = false;
          container.classList.remove("is-details-showing");

          const id = state.currentProduct?.dataset.productId;

          gsap.to(container, {
            x: 0,
            duration: 1.2,
            delay: 0.3,
            ease: "power3.inOut",
            onComplete: () => details.classList.remove("is-showing"),
          });
          gsap.to(details, {
            xPercent: 100,
            duration: 1.2,
            delay: 0.3,
            ease: "power3.inOut",
          });

          unFlipProduct();
          if (id) hideContent(id);
        };

        const onProductClick = (e) => {
          e.stopPropagation();
          if (state.dragged || !state.introDone) return;
          const product = e.currentTarget;
          if (!state.showDetails) {
            showDetails(product);
          } else if (product === state.currentProduct) {
            hideDetails();
          } else {
            switchDetails(product);
          }
        };
        const onContainerClick = () => {
          if (state.dragged) return;
          if (state.showDetails) hideDetails();
        };
        const onCrossClick = (e) => {
          e.stopPropagation();
          if (state.showDetails) hideDetails();
        };

        productEls.forEach((el) =>
          el.addEventListener("click", onProductClick),
        );
        container.addEventListener("click", onContainerClick);
        if (cross) cross.addEventListener("click", onCrossClick);
        window.addEventListener("wheel", onWheel, { passive: false });
        window.addEventListener("resize", onResize);
        window.addEventListener("mousemove", onMouseMove);

        const timeline = gsap.timeline();
        timeline.set(container, { scale: 0.5 });
        timeline.set(productEls, { scale: 0.5, opacity: 0 });
        timeline.to(productEls, {
          scale: 1,
          opacity: 1,
          duration: introDuration,
          ease: "power3.out",
          stagger: { amount: introStagger, from: "random" },
        });
        timeline.to(container, {
          scale: 1,
          duration: 1.2,
          ease: "power3.inOut",
          onComplete: () => {
            container.classList.add("is-loaded");
            state.introDone = true;
            if (state.draggable) state.draggable.vars.bounds = getBounds();
            productEls.forEach((el) => observer.observe(el));
          },
        });

        state.cleanup = () => {
          timeline.kill();
          clearTimeout(state.dragTimer);
          if (state.draggable) state.draggable.kill();
          observer.disconnect();
          window.removeEventListener("wheel", onWheel);
          window.removeEventListener("resize", onResize);
          window.removeEventListener("mousemove", onMouseMove);
          container.removeEventListener("click", onContainerClick);
          if (cross) cross.removeEventListener("click", onCrossClick);
          productEls.forEach((el) =>
            el.removeEventListener("click", onProductClick),
          );
          reverters.forEach((r) => r.revert());
          state.cleanup = null;
        };
      }
    })();

    return () => {
      cancelled = true;
      if (stateRef.current.cleanup) stateRef.current.cleanup();
    };
  }, []);

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=DM+Sans:wght@300;400&display=swap');`}</style>
      <div
        ref={rootRef}
        className={`relative h-dvh w-full overflow-hidden ${className}`}
        style={{
          backgroundColor: bgColor,
          "--tile": tileSize,
          "--tile-m": mobileTileSize,
          "--gap": gridGap,
          "--gap-m": mobileGridGap,
          "--panel-w": panelWidth,
        }}
      >
        <div
          ref={containerRef}
          className="fixed left-0 top-0 h-dvh w-screen [transform-origin:center_center] [will-change:transform]"
        >
          <div
            ref={gridRef}
            className="absolute flex h-max w-max cursor-grab select-none gap-[var(--gap)] max-[600px]:gap-[var(--gap-m)] active:cursor-grabbing"
          >
            {columnData.map((column, colIndex) => (
              <div
                key={`${uid}-col-${colIndex}`}
                className={`flex flex-col gap-[var(--gap)] max-[600px]:gap-[var(--gap-m)] ${colIndex % 2 === 1 ? "mt-[10vw] max-[600px]:mt-[8vw]" : "mt-0"
                  }`}
              >
                {column.map((product) => (
                  <div
                    key={`${uid}-${product._key}`}
                    className="relative w-[var(--tile)] cursor-pointer transition-transform duration-300 ease-in-out [aspect-ratio:1/1] max-[600px]:w-[var(--tile-m)] hover:scale-105"
                  >
                    <div
                      data-product-id={product.id}
                      className="relative h-full w-full [aspect-ratio:1/1]"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="absolute h-full w-full select-none object-cover [-webkit-user-drag:none] [will-change:transform]"
                        draggable={false}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div
          ref={detailsRef}
          className="fixed right-0 top-0 z-[6] flex h-dvh w-[var(--panel-w)] translate-x-full flex-col justify-center gap-[3vw] p-[3vw_4vw] max-[600px]:w-full max-[600px]:gap-8 max-[600px]:p-[8vw_7vw]"
          style={{ backgroundColor: panelBgColor }}
        >
          <div
            ref={detailsThumbRef}
            className="relative z-[3] mx-auto w-[22vw] [aspect-ratio:1/1] [will-change:transform] max-[600px]:w-[58vw]"
          />

          <div className="relative grid text-center">
            {products.map((product) => (
              <p
                key={`title-${product.id}`}
                data-title={product.id}
                className={`overflow-hidden pb-[0.15em] ${SERIF} text-[3.4vw] font-light italic leading-[1.1] tracking-tight text-neutral-900 [grid-area:1/-1] max-[600px]:text-[2.75rem]`}
              >
                {product.title}
              </p>
            ))}
          </div>

          <div className="relative grid text-center">
            {products.map((product) => (
              <p
                key={`price-${product.id}`}
                data-price={product.id}
                className={`overflow-hidden ${SANS} text-[0.7rem] font-light uppercase tracking-[0.35em] text-neutral-500 [grid-area:1/-1]`}
              >
                {product.price}
              </p>
            ))}
          </div>

          <div
            className={`relative mx-auto grid max-w-[26rem] text-center ${SANS} text-[0.85rem] font-light leading-[1.9] text-neutral-500 max-[600px]:text-sm`}
          >
            {products.map((product) => (
              <p
                key={`desc-${product.id}`}
                data-desc={product.id}
                className="[grid-area:1/-1]"
              >
                {product.description}
              </p>
            ))}
          </div>
        </div>

        <button
          ref={crossRef}
          type="button"
          aria-label={closeLabel}
          className="fixed left-0 top-0 z-[20] flex h-[3.4vw] min-h-[48px] w-[3.4vw] min-w-[48px] cursor-pointer items-center justify-center rounded-full border border-neutral-900/15 bg-white/80 p-0 shadow-[0_8px_30px_rgba(0,0,0,0.08)] outline-none backdrop-blur-md [transform:translate(-50%,-50%)_scale(0)] focus-visible:ring-1 focus-visible:ring-neutral-900 max-[600px]:h-12 max-[600px]:w-12"
          style={{ color: crossColor }}
        >
          <svg
            width="36%"
            height="36%"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M18 6L6 18"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 6L18 18"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </>
  );
}