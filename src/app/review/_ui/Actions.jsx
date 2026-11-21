"use client";

const TONES = {
    plain: "border-stone-300 bg-white text-stone-700 hover:bg-stone-100",
    primary: "border-teal-800 bg-teal-800 text-white hover:bg-teal-700",
    danger: "border-red-300 bg-white text-red-700 hover:bg-red-50",
    dangerSolid: "border-red-800 bg-red-800 text-white hover:bg-red-700",
};

function Btn({ children, onClick, disabled, tone = "plain", title }) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            disabled={disabled}
            className={`rounded border px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-40 ${TONES[tone]}`}
        >
            {children}
        </button>
    );
}

const input =
    "w-full rounded border border-stone-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-teal-700";

export default function Actions({
    detail,
    types,
    form,
    setForm,
    comment,
    setComment,
    commentRef,
    busy,
    retryCap,
    reason,
    hasLast,
    checkedCount,
    handlers,
}) {
    if (!detail) return <div className="p-3 text-stone-500">Nothing selected.</div>;

    const status = detail.state.status;
    const attempt = detail.state.attempt ?? 0;
    const type = types.find((t) => t.id === form.licenseId);
    const blocked = type?.decision === "blocked";
    const capped = attempt >= retryCap;
    const reviewable = ["in_review", "approved"].includes(status);
    const retryable = ["in_review", "approved", "gate_failed"].includes(status) && detail.hasOutput;
    const set = (patch) => setForm({ ...form, ...patch });
    const off = !!busy;

    return (
        <div className="space-y-2 p-3">
            <div className="grid grid-cols-[1.3fr_1fr_1.3fr_1.3fr_auto_auto_auto] gap-2">
                <select
                    className={input}
                    value={form.licenseId}
                    onChange={(e) => set({ licenseId: e.target.value })}
                >
                    <option value="">Choose license type</option>
                    {types.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.label}
                        </option>
                    ))}
                </select>
                <input
                    className={input}
                    placeholder="Author (optional)"
                    value={form.author}
                    onChange={(e) => set({ author: e.target.value })}
                />
                <input
                    className={input}
                    placeholder="Source URL (optional)"
                    value={form.sourceUrl}
                    onChange={(e) => set({ sourceUrl: e.target.value })}
                />
                <input
                    className={input}
                    placeholder="Notes (optional)"
                    value={form.notes}
                    onChange={(e) => set({ notes: e.target.value })}
                />
                <Btn disabled={!hasLast || off} onClick={handlers.samePrevious}>
                    Same as previous
                </Btn>
                <Btn disabled={checkedCount === 0 || !form.licenseId || off} onClick={handlers.bulk}>
                    Apply to {checkedCount} selected
                </Btn>
                <Btn disabled={checkedCount === 0 || off} onClick={handlers.group}>
                    Group {checkedCount} selected
                </Btn>
            </div>

            <div className="flex items-start gap-2">
                {retryable ? (
                    <>
                        <textarea
                            ref={commentRef}
                            rows={2}
                            className={`${input} resize-none`}
                            placeholder={
                                capped
                                    ? `Retry cap of ${retryCap} reached`
                                    : `What should change? Attempt ${attempt} of ${retryCap} used`
                            }
                            value={comment}
                            disabled={capped}
                            onChange={(e) => setComment(e.target.value)}
                        />
                        <Btn
                            disabled={off || capped || comment.trim().length < 3}
                            onClick={handlers.retry}
                            title="Queue this component for another cloud run with your comment"
                        >
                            Retry
                        </Btn>
                    </>
                ) : (
                    <div className="flex-1 self-center text-stone-500">
                        {status === "retry_requested" && "Waiting for the next cloud run."}
                        {status === "published" && "Published. Unpublish removes it from R2 and the index."}
                        {status === "dropped" && "Dropped. Restore puts it back in the queue you review."}
                        {["rewrite_queued", "analyze_queued", "in_progress"].includes(status) &&
                            "Not processed yet."}
                        {status === "needs_manual" && "Retry cap reached. Fix by hand or requeue."}
                    </div>
                )}

                <div className="flex shrink-0 flex-wrap justify-end gap-2">
                    {status === "gate_failed" && (
                        <Btn disabled={off} onClick={handlers.regate}>
                            Re-run gates
                        </Btn>
                    )}
                    {["gate_failed", "needs_manual", "dropped"].includes(status) && (
                        <Btn disabled={off} onClick={handlers.requeue}>
                            Requeue
                        </Btn>
                    )}
                    {status === "dropped" && (
                        <Btn disabled={off} onClick={handlers.undrop}>
                            Restore
                        </Btn>
                    )}
                    {status === "published" && (
                        <Btn tone="danger" disabled={off} onClick={handlers.unpublish}>
                            Unpublish
                        </Btn>
                    )}
                    {["in_review", "approved", "gate_failed", "needs_manual"].includes(status) && (
                        <Btn tone="danger" disabled={off} onClick={handlers.drop}>
                            Drop
                        </Btn>
                    )}
                    {reviewable &&
                        (blocked ? (
                            <Btn tone="dangerSolid" disabled={off} onClick={handlers.block}>
                                Block and drop
                            </Btn>
                        ) : (
                            <Btn tone="primary" disabled={off || !!reason} onClick={handlers.accept}>
                                {busy === "Publishing" ? "Publishing" : "Accept"}
                            </Btn>
                        ))}
                </div>
            </div>

            {reviewable && reason && !blocked && <p className="text-xs text-amber-800">{reason}</p>}
            {reviewable &&
                !reason &&
                type?.decision === "attribution" &&
                !form.author.trim() &&
                !form.sourceUrl.trim() && (
                    <p className="text-xs text-amber-800">
                        No author or source URL. Attribution notices cannot be generated for this component.
                    </p>
                )}
            {busy && <p className="text-xs text-stone-500">{busy}</p>}
        </div>
    );
}