"use client";

import { useMemo, useState } from "react";
import { collapse, diffLines } from "../_lib/diff";

const TABS = ["Overview", "Code", "Diff", "Notes", "License"];

function Section({ title, children }) {
    return (
        <section className="mb-5">
            <h3 className="mb-1.5 font-semibold text-stone-900">{title}</h3>
            {children}
        </section>
    );
}

function Bullets({ items }) {
    if (!items?.length) return <p className="text-stone-400">None</p>;
    return (
        <ul className="list-disc space-y-1 pl-5">
            {items.map((item, i) => (
                <li key={i}>{item}</li>
            ))}
        </ul>
    );
}

function Chips({ items }) {
    if (!items?.length) return <p className="text-stone-400">None</p>;
    return (
        <div className="flex flex-wrap gap-1.5">
            {items.map((item) => (
                <span key={item} className="rounded bg-stone-200 px-2 py-0.5 text-xs text-stone-700">
                    {item}
                </span>
            ))}
        </div>
    );
}

function Overview({ meta }) {
    if (!meta) return <p className="text-stone-500">No metadata yet.</p>;
    return (
        <div>
            <h2 className="text-base font-semibold text-stone-900">{meta.name}</h2>
            <p className="mb-4 mt-1">{meta.description}</p>
            <Section title="Category and sections">
                <Chips items={[meta.category, ...(meta.sections ?? [])]} />
            </Section>
            <Section title="Mood and industries">
                <Chips items={[...(meta.mood ?? []), ...(meta.industries ?? [])]} />
            </Section>
            <Section title="Dependencies">
                <Chips items={meta.dependencies} />
            </Section>
            <Section title="Contents">
                <Bullets items={meta.contents} />
            </Section>
            <Section title="Behavior">
                <Bullets items={meta.behavior} />
            </Section>
            {meta.variants && (
                <Section title={`Variants, prop ${meta.variants.prop}, default ${meta.variants.default}`}>
                    <table className="w-full border-collapse text-xs">
                        <tbody>
                            {meta.variants.options.map((o) => (
                                <tr key={o.value} className="border-b border-stone-200 align-top">
                                    <td className="py-1 pr-2 font-mono">{o.value}</td>
                                    <td className="py-1 pr-2">{o.look}</td>
                                    <td className="py-1 text-stone-600">{o.useWhen}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Section>
            )}
            <Section title="Props">
                <table className="w-full border-collapse text-xs">
                    <tbody>
                        {(meta.props ?? []).map((p) => (
                            <tr key={p.name} className="border-b border-stone-200 align-top">
                                <td className="py-1 pr-2 font-mono">{p.name}</td>
                                <td className="py-1 pr-2 text-stone-600">{p.type}</td>
                                <td className="py-1 font-mono text-stone-500">
                                    {typeof p.default === "string" ? p.default : JSON.stringify(p.default)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Section>
            <Section title="Editable by props">
                <Bullets items={meta.editableByProps} />
            </Section>
            <Section title="Needs a code edit">
                {meta.needsCodeEdit?.length ? (
                    <ul className="space-y-2">
                        {meta.needsCodeEdit.map((n, i) => (
                            <li key={i}>
                                <div>{n.change}</div>
                                <div className="text-xs text-stone-500">{n.where}</div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-stone-400">None</p>
                )}
            </Section>
            <Section title="Fixed behavior">
                <Bullets items={meta.fixed} />
            </Section>
        </div>
    );
}

function CodeTab({ detail }) {
    const [which, setWhich] = useState("rewrite");
    const [copied, setCopied] = useState(false);
    const text = which === "rewrite" ? detail.code : detail.source;
    return (
        <div>
            <div className="mb-2 flex items-center gap-2">
                <div className="flex overflow-hidden rounded border border-stone-300 text-xs">
                    {["rewrite", "original"].map((w) => (
                        <button
                            key={w}
                            type="button"
                            onClick={() => setWhich(w)}
                            className={`px-2.5 py-1 ${which === w ? "bg-stone-800 text-white" : "bg-white text-stone-700"}`}
                        >
                            {w === "rewrite" ? "Rewrite" : "Original"}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs hover:bg-stone-100"
                    onClick={async () => {
                        await navigator.clipboard.writeText(text ?? "");
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1200);
                    }}
                >
                    {copied ? "Copied" : "Copy"}
                </button>
            </div>
            <pre className="overflow-x-auto rounded border border-stone-300 bg-white p-3 font-mono text-xs leading-relaxed">
                {text ?? "No file."}
            </pre>
        </div>
    );
}

function DiffTab({ detail }) {
    const lines = useMemo(() => {
        if (detail.code == null || detail.source == null) return undefined;
        const full = diffLines(detail.source, detail.code);
        return full ? collapse(full) : null;
    }, [detail.code, detail.source]);

    if (lines === undefined) return <p className="text-stone-500">Both files are needed for a diff.</p>;
    if (lines === null) return <p className="text-stone-500">The files differ too much to diff here.</p>;
    const added = lines.filter((l) => l.t === "+").length;
    const removed = lines.filter((l) => l.t === "-").length;
    if (!added && !removed) return <p className="text-stone-500">The files are identical.</p>;

    return (
        <div>
            <p className="mb-2 text-xs text-stone-500">
                Original to rewrite: {added} lines added, {removed} removed
            </p>
            <div className="overflow-x-auto rounded border border-stone-300 bg-white font-mono text-xs leading-relaxed">
                {lines.map((l, i) =>
                    l.t === "~" ? (
                        <div key={i} className="bg-stone-100 px-2 py-0.5 text-stone-500">
                            {l.n} unchanged lines
                        </div>
                    ) : (
                        <div
                            key={i}
                            className={`whitespace-pre px-2 ${l.t === "+"
                                    ? "bg-emerald-50 text-emerald-900"
                                    : l.t === "-"
                                        ? "bg-red-50 text-red-900"
                                        : "text-stone-600"
                                }`}
                        >
                            {l.t === " " ? "  " : `${l.t} `}
                            {l.s}
                        </div>
                    ),
                )}
            </div>
        </div>
    );
}

function NotesTab({ detail, retryCap }) {
    const s = detail.state;
    const gate = String(s.gateOutput ?? "").split("\n").filter(Boolean);
    return (
        <div>
            <Section title="Run note">
                <p className="whitespace-pre-wrap">{s.note || "No note."}</p>
            </Section>
            <Section title="Gate output">
                {gate.length === 0 && <p className="text-stone-400">No gate output.</p>}
                <ul className="space-y-1 font-mono text-xs">
                    {gate.map((line, i) => (
                        <li
                            key={i}
                            className={
                                line.startsWith("ERROR")
                                    ? "text-red-700"
                                    : line.startsWith("WARN")
                                        ? "bg-amber-100 px-1 text-amber-900"
                                        : "text-stone-600"
                            }
                        >
                            {line}
                        </li>
                    ))}
                </ul>
            </Section>
            <Section title={`Retries, ${s.attempt ?? 0} of ${retryCap} used`}>
                {s.comments?.length ? (
                    <ul className="space-y-2">
                        {s.comments.map((c, i) => (
                            <li key={i}>
                                <div className="text-xs text-stone-500">{new Date(c.at).toLocaleString()}</div>
                                <div className="whitespace-pre-wrap">{c.text}</div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-stone-400">No retries yet.</p>
                )}
            </Section>
        </div>
    );
}

function LicenseTab({ detail, onSaveLicense, saving }) {
    const l = detail.license;
    return (
        <div>
            <Section title="Stored license">
                {l ? (
                    <dl className="grid grid-cols-[110px_1fr] gap-y-1">
                        {["decision", "license", "licenseId", "author", "sourceUrl", "notes"].map((k) => (
                            <div key={k} className="contents">
                                <dt className="text-stone-500">{k}</dt>
                                <dd className="break-words">{l[k] || "Not set"}</dd>
                            </div>
                        ))}
                    </dl>
                ) : (
                    <p className="text-stone-400">Nothing stored. The decision is unknown.</p>
                )}
            </Section>
            <p className="mb-3 text-xs text-stone-500">
                Fill the license fields in the bar below, then save here to store them without publishing.
            </p>
            <button
                type="button"
                disabled={saving}
                onClick={onSaveLicense}
                className="rounded border border-stone-300 bg-white px-3 py-1.5 font-medium hover:bg-stone-100 disabled:opacity-40"
            >
                Save license only
            </button>
        </div>
    );
}

export default function Detail({ detail, retryCap, onSaveLicense, saving }) {
    const [tab, setTab] = useState("Overview");
    if (!detail) {
        return <div className="p-6 text-stone-500">Select an item to see its details.</div>;
    }
    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="flex border-b border-stone-300">
                {TABS.map((t) => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={`px-3 py-2 ${tab === t
                                ? "border-b-2 border-teal-700 font-medium text-stone-900"
                                : "text-stone-500 hover:text-stone-800"
                            }`}
                    >
                        {t}
                    </button>
                ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
                {tab === "Overview" && <Overview meta={detail.meta} />}
                {tab === "Code" && <CodeTab detail={detail} />}
                {tab === "Diff" && <DiffTab detail={detail} />}
                {tab === "Notes" && <NotesTab detail={detail} retryCap={retryCap} />}
                {tab === "License" && (
                    <LicenseTab detail={detail} onSaveLicense={onSaveLicense} saving={saving} />
                )}
            </div>
        </div>
    );
}