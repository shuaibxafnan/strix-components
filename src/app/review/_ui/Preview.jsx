"use client";

import { useEffect, useRef, useState } from "react";

const VIEWPORTS = [
    { id: 1440, label: "Desktop" },
    { id: 820, label: "Tablet" },
    { id: 390, label: "Phone" },
    { id: 0, label: "Fit" },
];

const seg = (active) =>
    `px-2.5 py-1 text-xs ${active ? "bg-stone-800 text-white" : "bg-white text-stone-700 hover:bg-stone-100"
    }`;

export default function Preview({ view, setView, reloadKey, ready, onReload, slug, token }) {
    const boxRef = useRef(null);
    const [box, setBox] = useState({ w: 800, h: 600 });

    useEffect(() => {
        const el = boxRef.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) => {
            setBox({ w: entry.contentRect.width, h: entry.contentRect.height });
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const width = view.vp === 0 ? box.w : view.vp;
    const scale = Math.min(1, box.w / width);
    const left = Math.max(0, (box.w - width * scale) / 2);

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex flex-wrap items-center gap-3 border-b border-stone-300 bg-stone-50 px-3 py-2">
                <div className="flex overflow-hidden rounded border border-stone-300">
                    {VIEWPORTS.map((v) => (
                        <button
                            key={v.id}
                            type="button"
                            className={seg(view.vp === v.id)}
                            onClick={() => setView({ ...view, vp: v.id })}
                        >
                            {v.label}
                        </button>
                    ))}
                </div>
                <div className="flex overflow-hidden rounded border border-stone-300">
                    <button
                        type="button"
                        className={seg(view.ver === "rewrite")}
                        onClick={() => setView({ ...view, ver: "rewrite" })}
                    >
                        Rewrite
                    </button>
                    <button
                        type="button"
                        className={seg(view.ver === "original")}
                        onClick={() => setView({ ...view, ver: "original" })}
                    >
                        Original
                    </button>
                </div>
                <div className="flex overflow-hidden rounded border border-stone-300">
                    <button
                        type="button"
                        className={seg(view.bg === "light")}
                        onClick={() => setView({ ...view, bg: "light" })}
                    >
                        Light
                    </button>
                    <button
                        type="button"
                        className={seg(view.bg === "dark")}
                        onClick={() => setView({ ...view, bg: "dark" })}
                    >
                        Dark
                    </button>
                </div>
                <button
                    type="button"
                    onClick={onReload}
                    className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100"
                >
                    Reload
                </button>
                <a
                    href={`/review-preview/${view.ver}?bg=${view.bg}&t=${token}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-disabled={!ready}
                    className={`rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100 ${ready ? "" : "pointer-events-none opacity-40"
                        }`}
                >
                    Full view
                </a>
                <span className="text-xs text-stone-500">
                    {view.vp === 0 ? "Fits the panel" : `${view.vp}px wide, shown at ${Math.round(scale * 100)}%`}
                </span>
            </div>

            <div ref={boxRef} className="relative min-h-0 flex-1 overflow-hidden bg-stone-300">
                {slug && ready ? (
                    <div
                        style={{
                            width,
                            height: box.h / scale,
                            marginLeft: left,
                            transform: `scale(${scale})`,
                            transformOrigin: "top left",
                        }}
                    >
                        <iframe
                            key={`${slug}-${view.ver}-${view.bg}-${reloadKey}-${token}`}
                            title="Component preview"
                            src={`/review-preview/${view.ver}?bg=${view.bg}&t=${token}`}
                            className="h-full w-full border-0 bg-white"
                        />
                    </div>
                ) : (
                    <div className="flex h-full items-center justify-center text-stone-600">
                        {slug ? "No output files for this item yet." : "Select an item to preview it."}
                    </div>
                )}
            </div>
        </div>
    );
}