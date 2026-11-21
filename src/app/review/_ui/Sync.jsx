"use client";

import { useEffect, useState } from "react";
import { api } from "../_lib/api";

export default function Sync({ open, onClose, counts, onDone }) {
    const [git, setGit] = useState(null);
    const [busy, setBusy] = useState(false);
    const [out, setOut] = useState("");

    useEffect(() => {
        if (!open) return;
        api
            .get("git")
            .then(setGit)
            .catch((e) => setOut(e.message));
    }, [open]);

    if (!open) return null;

    async function call(action, body) {
        setBusy(true);
        setOut("");
        try {
            const res = await api.post(action, body);
            setOut([res.message, ...(res.details ?? [])].filter(Boolean).join("\n"));
            setGit(await api.get("git"));
            onDone?.();
        } catch (e) {
            setOut(e.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="fixed inset-0 z-40 flex items-start justify-end bg-black/30" onClick={onClose}>
            <div
                className="m-4 w-[460px] max-w-full rounded border border-stone-300 bg-stone-50 p-4 shadow-lg"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-stone-900">Sync and index</h2>
                    <button type="button" onClick={onClose} className="text-stone-500 hover:text-stone-900">
                        Close
                    </button>
                </div>

                <p className="mb-3">
                    Waiting for the next cloud run: {counts.retry_requested ?? 0} retries,{" "}
                    {(counts.rewrite_queued ?? 0) + (counts.analyze_queued ?? 0)} not processed yet.
                </p>
                <p className="mb-3 text-xs text-stone-600">
                    Before a cloud run, merge every claude branch into main and push, start a fresh session,
                    then send /process. Do not push review state while a cloud session is running.
                </p>

                <p className="mb-2">
                    Local review state changed in {git ? git.changed : "..."} files (state and licenses).
                </p>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => call("gitPush", { message: "Review state" })}
                        className="rounded border border-teal-800 bg-teal-800 px-3 py-1.5 font-medium text-white hover:bg-teal-700 disabled:opacity-40"
                    >
                        Commit and push review state
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => call("rebuildIndex")}
                        className="rounded border border-stone-300 bg-white px-3 py-1.5 font-medium hover:bg-stone-100 disabled:opacity-40"
                    >
                        Rebuild index
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => call("syncPublished")}
                        className="rounded border border-stone-300 bg-white px-3 py-1.5 font-medium hover:bg-stone-100 disabled:opacity-40"
                    >
                        Sync published records
                    </button>
                </div>

                {out && (
                    <pre className="mt-3 max-h-60 overflow-auto whitespace-pre-wrap rounded border border-stone-300 bg-white p-2 font-mono text-xs">
                        {out}
                    </pre>
                )}
            </div>
        </div>
    );
}