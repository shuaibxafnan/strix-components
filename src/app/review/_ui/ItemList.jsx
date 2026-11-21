"use client";

import { useEffect } from "react";

const LICENSE_STYLE = {
    unknown: "bg-stone-200 text-stone-600",
    cleared: "bg-emerald-100 text-emerald-800",
    attribution: "bg-sky-100 text-sky-800",
    blocked: "bg-red-100 text-red-800",
};

const field =
    "w-full rounded border border-stone-300 bg-white px-2 py-1 text-sm outline-none focus:border-teal-700";

export default function ItemList({
    items,
    categories,
    filters,
    setFilters,
    selected,
    checked,
    onSelect,
    onCheck,
    onCheckAll,
    tabId,
    onPublishApproved,
    busy,
}) {
    useEffect(() => {
        if (selected) {
            document.getElementById(`row-${selected}`)?.scrollIntoView({ block: "nearest" });
        }
    }, [selected]);

    const allChecked = items.length > 0 && items.every((i) => checked.has(i.sourceSlug));
    const set = (patch) => setFilters({ ...filters, ...patch });

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="space-y-2 border-b border-stone-300 p-3">
                <input
                    className={field}
                    placeholder="Search name or slug"
                    value={filters.q}
                    onChange={(e) => set({ q: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-2">
                    <select
                        className={field}
                        value={filters.category}
                        onChange={(e) => set({ category: e.target.value })}
                    >
                        <option value="">All categories</option>
                        {categories.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <select
                        className={field}
                        value={filters.license}
                        onChange={(e) => set({ license: e.target.value })}
                    >
                        <option value="">Any license</option>
                        <option value="unknown">Unknown</option>
                        <option value="cleared">Cleared</option>
                        <option value="attribution">Attribution</option>
                        <option value="blocked">Blocked</option>
                    </select>
                </div>
                <label className="flex items-center gap-2 text-xs text-stone-600">
                    <input
                        type="checkbox"
                        checked={filters.warn}
                        onChange={(e) => set({ warn: e.target.checked })}
                    />
                    Only items with gate warnings
                </label>
            </div>

            <div className="flex items-center justify-between border-b border-stone-300 px-3 py-1.5 text-xs text-stone-500">
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={allChecked}
                        onChange={() => onCheckAll(!allChecked)}
                    />
                    {items.length} items
                </label>
                {tabId === "approved" && (
                    <button
                        type="button"
                        disabled={!!busy || items.length === 0}
                        onClick={onPublishApproved}
                        className="rounded border border-teal-800 bg-teal-800 px-2 py-1 font-medium text-white hover:bg-teal-700 disabled:opacity-40"
                    >
                        Publish all approved
                    </button>
                )}
            </div>

            <ul className="min-h-0 flex-1 overflow-y-auto">
                {items.map((item, index) => {
                    const active = item.sourceSlug === selected;
                    return (
                        <li
                            key={item.sourceSlug}
                            id={`row-${item.sourceSlug}`}
                            onClick={() => onSelect(item.sourceSlug)}
                            className={`flex cursor-pointer items-start gap-2 border-b border-stone-200 px-3 py-2 ${active ? "bg-teal-50" : "hover:bg-stone-100"
                                }`}
                        >
                            <input
                                type="checkbox"
                                className="mt-1"
                                checked={checked.has(item.sourceSlug)}
                                onChange={() => { }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onCheck(item.sourceSlug, index, e.shiftKey);
                                }}
                            />
                            <div className="min-w-0 flex-1">
                                <div className="truncate font-medium text-stone-900">{item.name}</div>
                                <div className="truncate text-xs text-stone-500">{item.slug}</div>
                                <div className="mt-1 flex flex-wrap gap-1 text-xs">
                                    {item.category && (
                                        <span className="rounded bg-stone-200 px-1.5 py-0.5 text-stone-700">
                                            {item.category}
                                        </span>
                                    )}
                                    <span className={`rounded px-1.5 py-0.5 ${LICENSE_STYLE[item.license]}`}>
                                        {item.license}
                                    </span>
                                    {item.group && (
                                        <span className="rounded bg-teal-100 px-1.5 py-0.5 text-teal-800">
                                            {item.group.name}
                                            {item.group.role === "parent" ? " (parent)" : ""}
                                        </span>
                                    )}
                                    {item.isReactBits && (
                                        <span className="rounded bg-violet-100 px-1.5 py-0.5 text-violet-800">
                                            react bits
                                        </span>
                                    )}
                                    {item.attempt > 0 && (
                                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                                            attempt {item.attempt}
                                        </span>
                                    )}
                                    {item.warn > 0 && (
                                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                                            {item.warn} warnings
                                        </span>
                                    )}
                                    {item.err > 0 && (
                                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-red-800">
                                            {item.err} errors
                                        </span>
                                    )}
                                </div>
                            </div>
                        </li>
                    );
                })}
                {items.length === 0 && (
                    <li className="p-6 text-center text-stone-500">Nothing in this view.</li>
                )}
            </ul>
        </div>
    );
}