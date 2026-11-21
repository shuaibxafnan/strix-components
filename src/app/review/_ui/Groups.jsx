"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "../_lib/api";

const input =
    "w-full rounded border border-stone-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-teal-700";
const small =
    "rounded border border-stone-300 bg-white px-2 py-0.5 text-xs text-stone-700 hover:bg-stone-100";
const EMPTY = { name: "", parent: "", children: [] };

export default function Groups({ open, onClose, items, groups, prefill, onChanged }) {
    const [current, setCurrent] = useState("new");
    const [form, setForm] = useState(EMPTY);
    const [q, setQ] = useState("");
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState(null);

    const bySource = useMemo(() => new Map(items.map((i) => [i.sourceSlug, i])), [items]);

    useEffect(() => {
        if (!open) return;
        setMsg(null);
        setQ("");
        if (prefill) {
            setCurrent("new");
            setForm({ ...EMPTY, parent: prefill.parent ?? "", children: prefill.children ?? [] });
        }
    }, [open, prefill]);

    const results = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (s.length < 2) return [];
        const taken = new Set([form.parent, ...form.children]);
        return items
            .filter(
                (i) =>
                    !taken.has(i.sourceSlug) &&
                    i.status !== "dropped" &&
                    (i.name.toLowerCase().includes(s) || i.slug.includes(s) || i.sourceSlug.includes(s)),
            )
            .slice(0, 8);
    }, [q, items, form]);

    if (!open) return null;

    const groupIds = Object.keys(groups).sort((a, b) => groups[a].name.localeCompare(groups[b].name));

    function choose(id) {
        const g = groups[id];
        setCurrent(id);
        setForm({ name: g.name, parent: g.parent ?? "", children: g.children ?? [] });
        setMsg(null);
    }

    function startNew() {
        setCurrent("new");
        setForm(EMPTY);
        setMsg(null);
    }

    function setParent(src) {
        setForm((f) => {
            const children = f.children.filter((c) => c !== src);
            if (f.parent && f.parent !== src) children.push(f.parent);
            return { ...f, parent: src, children };
        });
    }

    function addChild(src) {
        setForm((f) => ({
            ...f,
            parent: f.parent === src ? "" : f.parent,
            children: f.children.includes(src) ? f.children : [...f.children, src],
        }));
    }

    async function run(action, body, afterOk) {
        setBusy(true);
        setMsg(null);
        try {
            const res = await api.post(action, body);
            setMsg({ kind: "ok", text: res.message });
            afterOk?.(res);
        } catch (e) {
            setMsg({ kind: "err", text: e.message });
        } finally {
            await onChanged();
            setBusy(false);
        }
    }

    const save = () =>
        run(
            "saveGroup",
            {
                id: current === "new" ? "" : current,
                name: form.name,
                parent: form.parent || null,
                children: form.children,
            },
            (res) => setCurrent(res.id),
        );

    const remove = () => {
        if (!window.confirm("Delete this group? The components themselves are not touched.")) return;
        run("deleteGroup", { id: current }, startNew);
    };

    function chip(src, role) {
        const item = bySource.get(src);
        const other = item?.group && item.group.id !== current ? item.group.name : null;
        return (
            <div
                key={src}
                className="flex items-center justify-between gap-2 rounded border border-stone-300 bg-white px-2 py-1"
            >
                <div className="min-w-0">
                    <div className="truncate font-medium">{item?.name ?? src}</div>
                    <div className="truncate text-xs text-stone-500">
                        {item?.slug ?? src}, {item?.status ?? "unknown"}
                        {other ? `, currently in ${other}` : ""}
                    </div>
                </div>
                <div className="flex shrink-0 gap-1">
                    {role === "child" && (
                        <button type="button" className={small} onClick={() => setParent(src)}>
                            Make parent
                        </button>
                    )}
                    <button
                        type="button"
                        className={small}
                        onClick={() =>
                            setForm((f) =>
                                role === "parent"
                                    ? { ...f, parent: "" }
                                    : { ...f, children: f.children.filter((c) => c !== src) },
                            )
                        }
                    >
                        Remove
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30" onClick={onClose}>
            <div
                className="flex h-[640px] max-h-[92vh] w-[920px] max-w-[96vw] overflow-hidden rounded border border-stone-300 bg-stone-50 shadow-lg"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex w-60 shrink-0 flex-col border-r border-stone-300">
                    <div className="border-b border-stone-300 p-3">
                        <button
                            type="button"
                            onClick={startNew}
                            className="w-full rounded border border-teal-800 bg-teal-800 px-3 py-1.5 font-medium text-white hover:bg-teal-700"
                        >
                            New group
                        </button>
                    </div>
                    <ul className="min-h-0 flex-1 overflow-y-auto">
                        {groupIds.map((id) => (
                            <li
                                key={id}
                                onClick={() => choose(id)}
                                className={`cursor-pointer border-b border-stone-200 px-3 py-2 ${current === id ? "bg-teal-50" : "hover:bg-stone-100"
                                    }`}
                            >
                                <div className="truncate font-medium">{groups[id].name}</div>
                                <div className="text-xs text-stone-500">
                                    {(groups[id].children?.length ?? 0) + (groups[id].parent ? 1 : 0)} components
                                    {groups[id].parent ? ", has a parent" : ", siblings"}
                                </div>
                            </li>
                        ))}
                        {groupIds.length === 0 && (
                            <li className="p-4 text-stone-500">No groups yet. Grouping is optional.</li>
                        )}
                    </ul>
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-stone-900">
                                {current === "new" ? "New group" : "Edit group"}
                            </h2>
                            <button type="button" onClick={onClose} className="text-stone-500 hover:text-stone-900">
                                Close
                            </button>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-stone-500">Group name</label>
                            <input
                                className={input}
                                placeholder="For example 3D carousels"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-stone-500">
                                Parent (optional, leave empty for siblings with no parent)
                            </label>
                            {form.parent ? (
                                chip(form.parent, "parent")
                            ) : (
                                <p className="text-stone-400">No parent set.</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-stone-500">
                                Children ({form.children.length})
                            </label>
                            <div className="space-y-1.5">
                                {form.children.map((c) => chip(c, "child"))}
                                {form.children.length === 0 && <p className="text-stone-400">None yet.</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-stone-500">
                                Add components, search by name or slug
                            </label>
                            <input
                                className={input}
                                placeholder="Type at least 2 letters"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                            />
                            <ul className="mt-1.5 space-y-1.5">
                                {results.map((i) => (
                                    <li
                                        key={i.sourceSlug}
                                        className="flex items-center justify-between gap-2 rounded border border-stone-200 bg-white px-2 py-1"
                                    >
                                        <div className="min-w-0">
                                            <div className="truncate">{i.name}</div>
                                            <div className="truncate text-xs text-stone-500">
                                                {i.slug}, {i.status}
                                                {i.group ? `, in ${i.group.name}` : ""}
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 gap-1">
                                            <button type="button" className={small} onClick={() => setParent(i.sourceSlug)}>
                                                Set as parent
                                            </button>
                                            <button type="button" className={small} onClick={() => addChild(i.sourceSlug)}>
                                                Add as child
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <p className="text-xs text-stone-500">
                            A component can be in one group. Adding one that is already in another group moves it.
                            Changes to published components update their R2 record and the index when you save.
                        </p>
                    </div>

                    <div className="border-t border-stone-300 p-3">
                        {msg && (
                            <p className={`mb-2 text-xs ${msg.kind === "err" ? "text-red-700" : "text-emerald-800"}`}>
                                {msg.text}
                            </p>
                        )}
                        <div className="flex justify-between">
                            <button
                                type="button"
                                disabled={busy || current === "new"}
                                onClick={remove}
                                className="rounded border border-red-300 bg-white px-3 py-1.5 font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"
                            >
                                Delete group
                            </button>
                            <button
                                type="button"
                                disabled={busy || !form.name.trim()}
                                onClick={save}
                                className="rounded border border-teal-800 bg-teal-800 px-3 py-1.5 font-medium text-white hover:bg-teal-700 disabled:opacity-40"
                            >
                                {busy ? "Saving" : "Save group"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}