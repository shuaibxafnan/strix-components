"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./_lib/api";
import Actions from "./_ui/Actions";
import Detail from "./_ui/Detail";
import Groups from "./_ui/Groups";
import ItemList from "./_ui/ItemList";
import Preview from "./_ui/Preview";
import Sync from "./_ui/Sync";

const TABS = [
    { id: "in_review", label: "In review", statuses: ["in_review"] },
    { id: "gate_failed", label: "Gate failed", statuses: ["gate_failed"] },
    { id: "retry", label: "Retry requested", statuses: ["retry_requested"] },
    { id: "manual", label: "Needs manual", statuses: ["needs_manual"] },
    { id: "approved", label: "Approved bits", statuses: ["approved"] },
    { id: "published", label: "Published", statuses: ["published"] },
    { id: "dropped", label: "Dropped", statuses: ["dropped"] },
    { id: "queued", label: "Queued", statuses: ["rewrite_queued", "analyze_queued", "in_progress"] },
];

const EMPTY_FORM = { licenseId: "", author: "", sourceUrl: "", notes: "" };
const FORM_KEY = "review-last-license";

function prefill(detail, types, last) {
    const entry = detail?.license;
    if (entry && (entry.license || entry.licenseId)) {
        const type =
            types.find((t) => t.id === entry.licenseId) ??
            types.find((t) => t.name?.toLowerCase() === String(entry.license).toLowerCase());
        return {
            licenseId: type?.id ?? "",
            author: entry.author ?? "",
            sourceUrl: entry.sourceUrl ?? "",
            notes: entry.notes ?? "",
        };
    }
    return { ...last };
}

function acceptReason(detail, form, types) {
    if (!detail) return "Loading";
    if (!detail.hasOutput) return "No output files yet";
    const status = detail.state.status;
    if (!["in_review", "approved"].includes(status)) return `Status is ${status}`;
    if (/^ERROR/m.test(detail.state.gateOutput ?? "")) return "Fix the gate errors first";
    const type = types.find((t) => t.id === form.licenseId);
    if (!type) return "Choose a license type to accept";
    if (type.decision === "blocked") return "This license type cannot be published";
    return null;
}

export default function ReviewPage() {
    const [data, setData] = useState({ items: [], types: [], retryCap: 3 });
    const [tab, setTab] = useState("in_review");
    const [filters, setFilters] = useState({ q: "", category: "", license: "", warn: false });
    const [sel, setSel] = useState(null);
    const [detail, setDetail] = useState(null);
    const [detailVer, setDetailVer] = useState(0);
    const [checked, setChecked] = useState(() => new Set());
    const [view, setView] = useState({ vp: 1440, ver: "rewrite", bg: "light" });
    const [reloadKey, setReloadKey] = useState(0);
    const [ready, setReady] = useState(false);
    const [token, setToken] = useState("");
    const [form, setForm] = useState(EMPTY_FORM);
    const [hasLast, setHasLast] = useState(false);
    const [comment, setComment] = useState("");
    const [busy, setBusy] = useState("");
    const [toast, setToast] = useState(null);
    const [syncOpen, setSyncOpen] = useState(false);
    const [groupsOpen, setGroupsOpen] = useState(false);
    const [groupsPrefill, setGroupsPrefill] = useState(null);

    const lastForm = useRef(EMPTY_FORM);
    const typesRef = useRef([]);
    const formFor = useRef(null);
    const seq = useRef(0);
    const queue = useRef(Promise.resolve());
    const lastIndex = useRef(-1);
    const commentRef = useRef(null);
    const keys = useRef({});
    typesRef.current = data.types;

    const refresh = useCallback(async () => {
        const next = await api.get("list");
        setData(next);
        return next;
    }, []);

    useEffect(() => {
        refresh().catch((e) => setToast({ kind: "err", text: e.message }));
        try {
            const saved = JSON.parse(localStorage.getItem(FORM_KEY));
            if (saved?.licenseId) {
                lastForm.current = saved;
                setHasLast(true);
            }
        } catch { }
    }, [refresh]);

    useEffect(() => {
        if (toast?.kind !== "ok") return;
        const id = setTimeout(() => setToast(null), 7000);
        return () => clearTimeout(id);
    }, [toast]);

    const counts = useMemo(() => {
        const c = {};
        for (const i of data.items) c[i.status] = (c[i.status] ?? 0) + 1;
        return c;
    }, [data.items]);

    const categories = useMemo(
        () => [...new Set(data.items.map((i) => i.category).filter(Boolean))].sort(),
        [data.items],
    );

    const tabDef = TABS.find((t) => t.id === tab);
    const list = useMemo(() => {
        const q = filters.q.trim().toLowerCase();
        return data.items
            .filter((i) => tabDef.statuses.includes(i.status))
            .filter((i) => !filters.category || i.category === filters.category)
            .filter((i) => !filters.license || i.license === filters.license)
            .filter((i) => !filters.warn || i.warn > 0)
            .filter(
                (i) =>
                    !q ||
                    i.name.toLowerCase().includes(q) ||
                    i.slug.includes(q) ||
                    i.sourceSlug.includes(q),
            )
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [data.items, tabDef, filters]);

    useEffect(() => {
        if (!list.some((i) => i.sourceSlug === sel)) setSel(list[0]?.sourceSlug ?? null);
    }, [list, sel]);

    const requestSelect = useCallback((slug) => {
        const mine = ++seq.current;
        setReady(false);
        queue.current = queue.current.then(async () => {
            await new Promise((r) => setTimeout(r, 120));
            if (seq.current !== mine) return;
            try {
                const res = await api.post("select", { sourceSlug: slug });
                if (seq.current !== mine) return;
                setToken(res.token);
                setReloadKey((k) => k + 1);
                setReady(true);
            } catch (e) {
                if (seq.current === mine) setToast({ kind: "err", text: e.message });
            }
        });
    }, []);

    useEffect(() => {
        if (!sel) {
            seq.current++;
            setReady(false);
            return;
        }
        requestSelect(sel);
    }, [sel, requestSelect]);

    useEffect(() => {
        if (!sel) {
            setDetail(null);
            return;
        }
        let alive = true;
        (async () => {
            try {
                await new Promise((r) => setTimeout(r, 120));
                if (!alive) return;
                const d = await api.get("item", { slug: sel });
                if (!alive) return;
                setDetail(d);
                if (formFor.current !== sel) {
                    formFor.current = sel;
                    setForm(prefill(d, typesRef.current, lastForm.current));
                    setComment("");
                }
            } catch (e) {
                if (alive) setToast({ kind: "err", text: e.message });
            }
        })();
        return () => {
            alive = false;
        };
    }, [sel, detailVer]);

    async function act(label, action, payload, { advance = true, onOk } = {}) {
        setBusy(label);
        try {
            const index = list.findIndex((i) => i.sourceSlug === sel);
            const next = list[index + 1]?.sourceSlug ?? list[index - 1]?.sourceSlug ?? null;
            const res = await api.post(action, payload);
            await refresh();
            if (advance) {
                formFor.current = null;
                setSel(next);
            } else {
                setDetailVer((v) => v + 1);
            }
            setToast({ kind: "ok", text: res.message ?? "Done", details: res.details });
            onOk?.();
            return res;
        } catch (e) {
            setToast({ kind: "err", text: e.message });
        } finally {
            setBusy("");
        }
    }

    const reason = acceptReason(detail, form, data.types);

    function rememberForm() {
        lastForm.current = form;
        setHasLast(true);
        try {
            localStorage.setItem(FORM_KEY, JSON.stringify(form));
        } catch { }
    }

    const handlers = {
        accept() {
            if (reason) return setToast({ kind: "err", text: reason });
            rememberForm();
            return act("Publishing", "accept", { sourceSlug: sel, ...form });
        },
        block() {
            if (!window.confirm("Block this component and drop it?")) return;
            return act("Blocking", "blockDrop", { sourceSlug: sel, ...form });
        },
        drop() {
            if (!window.confirm("Drop this component?")) return;
            return act("Dropping", "drop", { sourceSlug: sel });
        },
        retry() {
            return act("Queuing retry", "retry", { sourceSlug: sel, comment });
        },
        regate() {
            return act("Running gates", "regate", { sourceSlug: sel }, { advance: false });
        },
        requeue() {
            if (!window.confirm("Reset this item and send it through the cloud run again?")) return;
            return act("Requeuing", "requeue", { sourceSlug: sel });
        },
        undrop() {
            return act("Restoring", "undrop", { sourceSlug: sel });
        },
        unpublish() {
            if (!window.confirm("Remove this component from R2 and the index?")) return;
            return act("Unpublishing", "unpublish", { sourceSlug: sel });
        },
        samePrevious() {
            setForm({ ...lastForm.current });
        },
        group() {
            const parent = checked.has(sel) ? sel : "";
            setGroupsPrefill({ parent, children: [...checked].filter((c) => c !== parent) });
            setGroupsOpen(true);
        },
        bulk() {
            rememberForm();
            return act(
                "Applying license",
                "bulkLicense",
                { sourceSlugs: [...checked], ...form },
                { advance: false, onOk: () => setChecked(new Set()) },
            );
        },
    };

    function saveLicenseOnly() {
        rememberForm();
        return act("Saving license", "saveLicense", { sourceSlug: sel, ...form }, { advance: false });
    }

    function reloadPreview() {
        if (!sel) return;
        requestSelect(sel);
        setDetailVer((v) => v + 1);
    }

    function publishApproved() {
        if (!window.confirm("Publish every approved React Bits component that has a license?")) return;
        return act("Publishing approved", "publishApproved", {}, { advance: false });
    }

    function onCheck(slug, index, shift) {
        setChecked((prev) => {
            const next = new Set(prev);
            if (shift && lastIndex.current >= 0) {
                const [a, b] = [lastIndex.current, index].sort((x, y) => x - y);
                for (let i = a; i <= b; i++) next.add(list[i].sourceSlug);
            } else if (next.has(slug)) next.delete(slug);
            else next.add(slug);
            return next;
        });
        lastIndex.current = index;
    }

    function onCheckAll(on) {
        setChecked(on ? new Set(list.map((i) => i.sourceSlug)) : new Set());
    }

    keys.current = {
        move(step) {
            const index = list.findIndex((i) => i.sourceSlug === sel);
            const next = list[Math.min(list.length - 1, Math.max(0, index + step))];
            if (next) setSel(next.sourceSlug);
        },
        accept: handlers.accept,
        drop: handlers.drop,
        focusRetry: () => commentRef.current?.focus(),
    };

    useEffect(() => {
        const onKey = (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const t = e.target;
            if (t instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
            if (e.key === "j") keys.current.move(1);
            else if (e.key === "k") keys.current.move(-1);
            else if (e.key === "a") keys.current.accept();
            else if (e.key === "d") keys.current.drop();
            else if (e.key === "r") {
                e.preventDefault();
                keys.current.focusRetry();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    return (
        <div className="grid h-screen grid-cols-[320px_minmax(0,1fr)_440px] grid-rows-[auto_minmax(0,1fr)_auto] bg-stone-100 text-sm text-stone-800">
            <header className="col-span-3 flex items-center gap-1 overflow-x-auto border-b border-stone-300 bg-stone-50 px-3 py-2">
                {TABS.map((t) => {
                    const n = t.statuses.reduce((sum, s) => sum + (counts[s] ?? 0), 0);
                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                                setTab(t.id);
                                setChecked(new Set());
                                lastIndex.current = -1;
                            }}
                            className={`whitespace-nowrap rounded px-3 py-1.5 ${tab === t.id
                                    ? "bg-stone-800 text-white"
                                    : "text-stone-700 hover:bg-stone-200"
                                }`}
                        >
                            {t.label} {n}
                        </button>
                    );
                })}
                <div className="ml-auto flex gap-2">
                    <button
                        type="button"
                        onClick={() => refresh().catch((e) => setToast({ kind: "err", text: e.message }))}
                        className="rounded border border-stone-300 bg-white px-3 py-1.5 hover:bg-stone-100"
                    >
                        Refresh
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setGroupsPrefill(null);
                            setGroupsOpen(true);
                        }}
                        className="rounded border border-stone-300 bg-white px-3 py-1.5 hover:bg-stone-100"
                    >
                        Groups
                    </button>
                    <button
                        type="button"
                        onClick={() => setSyncOpen(true)}
                        className="rounded border border-stone-300 bg-white px-3 py-1.5 hover:bg-stone-100"
                    >
                        Sync and index
                    </button>
                </div>
            </header>

            <aside className="row-span-2 min-h-0 border-r border-stone-300 bg-stone-50">
                <ItemList
                    items={list}
                    categories={categories}
                    filters={filters}
                    setFilters={setFilters}
                    selected={sel}
                    checked={checked}
                    onSelect={setSel}
                    onCheck={onCheck}
                    onCheckAll={onCheckAll}
                    tabId={tab}
                    onPublishApproved={publishApproved}
                    busy={busy}
                />
            </aside>

            <main className="min-h-0 min-w-0">
                <Preview
                    view={view}
                    setView={setView}
                    reloadKey={reloadKey}
                    ready={ready && detail?.state?.sourceSlug === sel && !!detail?.hasOutput}
                    token={token}
                    slug={sel}
                    onReload={reloadPreview}
                />
            </main>

            <section className="min-h-0 border-l border-stone-300 bg-stone-50">
                <Detail
                    detail={detail}
                    retryCap={data.retryCap}
                    onSaveLicense={saveLicenseOnly}
                    saving={!!busy}
                />
            </section>

            <div className="col-span-2 border-t border-stone-300 bg-stone-50">
                <Actions
                    detail={detail}
                    types={data.types}
                    form={form}
                    setForm={setForm}
                    comment={comment}
                    setComment={setComment}
                    commentRef={commentRef}
                    busy={busy}
                    retryCap={data.retryCap}
                    reason={reason}
                    hasLast={hasLast}
                    checkedCount={checked.size}
                    handlers={handlers}
                />
            </div>

            <Groups
                open={groupsOpen}
                onClose={() => setGroupsOpen(false)}
                items={data.items}
                groups={data.groups ?? {}}
                prefill={groupsPrefill}
                onChanged={() => refresh().catch(() => { })}
            />

            <Sync
                open={syncOpen}
                onClose={() => setSyncOpen(false)}
                counts={counts}
                onDone={() => refresh().catch(() => { })}
            />

            {toast && (
                <div
                    className={`fixed bottom-4 left-1/2 z-50 w-[560px] max-w-[90vw] -translate-x-1/2 rounded border p-3 shadow-lg ${toast.kind === "err"
                            ? "border-red-300 bg-red-50 text-red-900"
                            : "border-emerald-300 bg-emerald-50 text-emerald-900"
                        }`}
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="font-medium">{toast.text}</div>
                        <button type="button" onClick={() => setToast(null)} className="text-xs underline">
                            Close
                        </button>
                    </div>
                    {toast.details?.length > 0 && (
                        <ul className="mt-1 max-h-40 space-y-0.5 overflow-auto text-xs">
                            {toast.details.slice(0, 40).map((d, i) => (
                                <li key={i}>{d}</li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}