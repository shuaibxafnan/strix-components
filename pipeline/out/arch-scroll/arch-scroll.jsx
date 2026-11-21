"use client";

import { useEffect, useRef } from "react";

const CLIP_OPEN = "inset(0% 0% 0% 0%)";
const CLIP_CLOSED = "inset(0% 0% 100% 0%)";
const HAIRLINE = "color-mix(in srgb, currentColor 22%, transparent)";

const photo = (id) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1080&h=1350&q=80`;

const pad = (n) => String(n).padStart(2, "0");

function ArrowIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
        >
            <path d="M7 17L17 7" />
            <path d="M8 7h9v9" />
        </svg>
    );
}

const DEFAULT_SECTIONS = [
    {
        title: "Green Cityscape",
        desc: "Vibrant streets with vertical gardens and solar buildings. This oasis thrives on renewable energy, smart transport, and green spaces for biodiversity.",
        linkLabel: "Learn More",
        linkHref: "#",
        linkColor: "#D5FF37",
        linkTextColor: "#121212",
        imgSrc: photo("1752150127767-77bccbed07e2"),
        imgAlt: "Green Architecture",
    },
    {
        title: "Blue Urban Oasis",
        desc: "Avenues with azure facades and eco-structures. This hub uses clean energy, smart transit, and parks for urban wildlife.",
        linkLabel: "Learn More",
        linkHref: "#",
        linkColor: "#7DD6FF",
        linkTextColor: "#121212",
        imgSrc: photo("1781935307999-e8bb5e62ebb1"),
        imgAlt: "Blue Architecture",
    },
    {
        title: "Fluid Architecture",
        desc: "Desert refuge with fluid architecture and glowing interiors. This sanctuary harnesses solar power, sustainable design, and natural harmony for resilient living.",
        linkLabel: "Learn More",
        linkHref: "#",
        linkColor: "#FFA0B0",
        linkTextColor: "#121212",
        imgSrc: photo("1533387520709-752d83de3630"),
        imgAlt: "Pink Architecture",
    },
    {
        title: "Martian Arches",
        desc: "Ethereal structures arc over tranquil waters, bathed in the glow of a setting Martian sun. This desolate beauty showcases the stark, captivating landscape of the red planet.",
        linkLabel: "Learn More",
        linkHref: "#",
        linkColor: "#FFA17B",
        linkTextColor: "#121212",
        imgSrc: photo("1759458856846-097935f54111"),
        imgAlt: "Orange Architecture",
    },
];

const DEFAULT_BG_COLORS = ["#EDF9FF", "#FFECF2", "#FFE8DB"];

const DEFAULT_FONT_URL =
    "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Hanken+Grotesk:wght@300..600&display=swap";

export default function ArchScroll({
    sections = DEFAULT_SECTIONS,
    bgColors = DEFAULT_BG_COLORS,
    initialBg = "#f9ffe7",
    textColor = "#121212",
    displayFont = "'Fraunces', Georgia, serif",
    bodyFont = "'Hanken Grotesk', system-ui, sans-serif",
    fontUrl = DEFAULT_FONT_URL,
    className = "",
}) {
    const rootRef = useRef(null);

    useEffect(() => {
        let cancelled = false;
        let teardown = () => { };

        document.body.style.backgroundColor = initialBg;

        (async () => {
            const [{ default: Lenis }, { gsap }, { ScrollTrigger }] =
                await Promise.all([
                    import("lenis"),
                    import("gsap"),
                    import("gsap/ScrollTrigger"),
                ]);

            const root = rootRef.current;
            if (cancelled || !root) return;

            gsap.registerPlugin(ScrollTrigger);

            const lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                touchMultiplier: 2,
            });
            const tick = (time) => lenis.raf(time * 1000);
            lenis.on("scroll", ScrollTrigger.update);
            gsap.ticker.add(tick);
            gsap.ticker.lagSmoothing(0);

            const arch = root.querySelector('[data-arch="main"]');
            const infos = [...root.querySelectorAll('[data-arch="info"]')];
            const frames = [...root.querySelectorAll('[data-arch="frame"]')];
            const imgs = [...root.querySelectorAll('[data-arch="frame"] img')];
            const segs = [...root.querySelectorAll('[data-arch="seg"]')];
            const counter = root.querySelector('[data-arch="counter"]');

            const total = imgs.length;
            const steps = Math.max(total - 1, 1);

            const bgFrom = (index) => (index === 0 ? initialBg : bgColors[index - 1]);

            const paint = (progress) => {
                const t = progress * steps;
                const current = Math.min(total - 1, Math.round(t));
                if (counter) counter.textContent = pad(current + 1);
                segs.forEach((seg, i) => {
                    const fill = i === 0 ? 1 : Math.min(1, Math.max(0, t - (i - 1)));
                    seg.style.transform = `scaleX(${fill})`;
                });
            };

            const reveal = (start) => {
                infos.forEach((info) => {
                    const block = info.querySelector('[data-arch="reveal"]');
                    if (!block) return;
                    gsap.fromTo(
                        [...block.children],
                        { y: 36, opacity: 0 },
                        {
                            y: 0,
                            opacity: 1,
                            duration: 0.9,
                            ease: "power3.out",
                            stagger: 0.08,
                            scrollTrigger: {
                                trigger: info,
                                start,
                                toggleActions: "play none none reverse",
                            },
                        },
                    );
                });
            };

            const mm = gsap.matchMedia();

            mm.add("(min-width: 769px)", () => {
                const main = gsap.timeline({
                    scrollTrigger: {
                        trigger: arch,
                        start: "top top",
                        end: "bottom bottom",
                        scrub: true,
                        onUpdate: (self) => paint(self.progress),
                    },
                });

                gsap.set(imgs, { clipPath: CLIP_OPEN, objectPosition: "0px 0%", scale: 1 });

                imgs.forEach((img, index) => {
                    const next = imgs[index + 1];
                    if (!next) return;

                    const step = gsap.timeline();

                    if (bgColors[index]) {
                        step.fromTo(
                            "body",
                            { backgroundColor: bgFrom(index) },
                            {
                                backgroundColor: bgColors[index],
                                duration: 1.5,
                                ease: "power2.inOut",
                                immediateRender: false,
                            },
                            0,
                        );
                    }

                    step
                        .fromTo(
                            img,
                            {
                                clipPath: CLIP_OPEN,
                                objectPosition: index === 0 ? "0px 0%" : "0px 40%",
                            },
                            {
                                clipPath: CLIP_CLOSED,
                                objectPosition: "0px 60%",
                                duration: 1.5,
                                ease: "none",
                                immediateRender: false,
                            },
                            0,
                        )
                        .fromTo(
                            next,
                            { objectPosition: "0px 0%", scale: 1.12 },
                            {
                                objectPosition: "0px 40%",
                                scale: 1,
                                duration: 1.5,
                                ease: "none",
                                immediateRender: false,
                            },
                            0,
                        );

                    main.add(step);
                });

                paint(0);
                reveal("top 70%");
            });

            mm.add("(max-width: 768px)", () => {
                infos.forEach((el, i) => {
                    el.style.order = String(i * 2);
                });
                frames.forEach((el, i) => {
                    el.style.order = String(i * 2 + 1);
                });

                gsap.set(imgs, { objectPosition: "0px 60%" });

                imgs.forEach((img, index) => {
                    const step = gsap.timeline({
                        scrollTrigger: {
                            trigger: img,
                            start: "top-=70% top+=50%",
                            end: "bottom+=200% bottom",
                            scrub: true,
                        },
                    });

                    step.fromTo(
                        img,
                        { objectPosition: "0px 60%" },
                        {
                            objectPosition: "0px 30%",
                            duration: 5,
                            ease: "none",
                            immediateRender: false,
                        },
                    );

                    if (bgColors[index]) {
                        step.fromTo(
                            "body",
                            { backgroundColor: bgFrom(index) },
                            {
                                backgroundColor: bgColors[index],
                                duration: 1.5,
                                ease: "power2.inOut",
                                immediateRender: false,
                            },
                        );
                    }
                });

                reveal("top 88%");

                return () => {
                    infos.forEach((el) => {
                        el.style.order = "";
                    });
                    frames.forEach((el) => {
                        el.style.order = "";
                    });
                };
            });

            teardown = () => {
                mm.revert();
                gsap.ticker.remove(tick);
                lenis.destroy();
            };
        })();

        return () => {
            cancelled = true;
            teardown();
            document.body.style.backgroundColor = "";
        };
    }, [sections, bgColors, initialBg]);

    const total = sections.length;

    return (
        <div
            ref={rootRef}
            className={`antialiased ${className}`}
            style={{ color: textColor, fontFamily: bodyFont }}
        >
            <link rel="stylesheet" href={fontUrl} />

            <div className="mx-auto max-w-[1320px] px-8 max-[560px]:px-4">
                <div className="h-[20vh] w-full max-[768px]:h-[8vh]" />

                <div
                    data-arch="main"
                    className="flex flex-col min-[769px]:grid min-[769px]:grid-cols-2 min-[769px]:gap-x-20"
                >
                    <div
                        data-arch="pin"
                        className="max-[768px]:contents min-[769px]:sticky min-[769px]:top-0 min-[769px]:flex min-[769px]:h-screen min-[769px]:flex-col min-[769px]:justify-center min-[769px]:self-start"
                    >
                        <div className="relative mx-auto w-full max-w-[480px] max-[768px]:contents min-[769px]:h-[68vh] min-[769px]:max-h-[620px]">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-3 rounded-t-full rounded-b-[2.25rem] border max-[768px]:hidden"
                                style={{ borderColor: HAIRLINE }}
                            />
                            {sections.map((section, i) => (
                                <div
                                    key={section.imgSrc}
                                    data-arch="frame"
                                    style={{ zIndex: total - i }}
                                    className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-3xl max-[768px]:static max-[768px]:inset-auto max-[768px]:mx-auto max-[768px]:mb-6 max-[768px]:h-[420px] max-[768px]:w-full max-[768px]:max-w-[420px] max-[560px]:h-[340px]"
                                >
                                    <img
                                        src={section.imgSrc}
                                        alt={section.imgAlt}
                                        className="h-full w-full object-cover object-center"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="mx-auto mt-7 flex w-full max-w-[480px] items-center gap-4 text-[13px] font-medium tabular-nums tracking-[0.14em] max-[768px]:hidden">
                            <span data-arch="counter">{pad(1)}</span>
                            <div className="flex flex-1 gap-1.5">
                                {sections.map((section, i) => (
                                    <span
                                        key={section.imgSrc}
                                        aria-hidden="true"
                                        className="relative h-[2px] flex-1 overflow-hidden"
                                        style={{ backgroundColor: HAIRLINE }}
                                    >
                                        <span
                                            data-arch="seg"
                                            className="absolute inset-0 origin-left"
                                            style={{
                                                backgroundColor: "currentColor",
                                                transform: i === 0 ? "scaleX(1)" : "scaleX(0)",
                                            }}
                                        />
                                    </span>
                                ))}
                            </div>
                            <span className="opacity-50">{pad(total)}</span>
                        </div>
                    </div>

                    <div className="flex flex-col max-[768px]:contents">
                        {sections.map((section) => {
                            const words = section.title.split(" ");
                            const last = words.pop();

                            return (
                                <div
                                    data-arch="info"
                                    key={section.title}
                                    className="flex items-center min-[769px]:min-h-screen max-[768px]:py-8"
                                >
                                    <div data-arch="reveal" className="w-full max-w-[460px]">
                                        <h2
                                            className="m-0 text-[clamp(2.5rem,4.6vw,4.25rem)] font-light leading-[0.98] tracking-[-0.03em]"
                                            style={{ fontFamily: displayFont }}
                                        >
                                            {words.join(" ")}
                                            {words.length ? " " : ""}
                                            <em className="font-normal italic">{last}</em>
                                        </h2>

                                        <p className="m-0 mt-6 text-[17px] font-light leading-[1.6] opacity-75">
                                            {section.desc}
                                        </p>

                                        <a
                                            href={section.linkHref ?? "#"}
                                            className="group mt-9 inline-flex items-center gap-4 text-[15px] font-medium no-underline"
                                            style={{ color: "inherit" }}
                                        >
                                            <span className="border-b border-current pb-0.5">
                                                {section.linkLabel ?? "Learn More"}
                                            </span>
                                            <span
                                                className="grid h-11 w-11 place-items-center rounded-full transition-transform duration-500 ease-out group-hover:rotate-45"
                                                style={{
                                                    backgroundColor: section.linkColor,
                                                    color: section.linkTextColor ?? "#121212",
                                                }}
                                            >
                                                <ArrowIcon />
                                            </span>
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="h-[20vh] w-full max-[768px]:h-[8vh]" />
            </div>
        </div>
    );
}