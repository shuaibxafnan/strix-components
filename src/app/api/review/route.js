import {
    HttpError,
    allowed,
    deleteGroup,
    getItem,
    gitPaths,
    listItems,
    needState,
    parseResult,
    readConfig,
    readGroups,
    readState,
    readTypes,
    run,
    runScript,
    saveGroup,
    saveLicense,
    selectPreview,
    summarize,
    writeState,
} from "./_lib.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (data, status = 200) => Response.json(data, { status });
const notFound = () => new Response("Not found", { status: 404 });

function fail(e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    return json({ error: e?.message ?? "Unexpected error" }, 500);
}

function output(res) {
    return `${res.stdout}${res.stderr}`.trim();
}

async function syncIfPublished(affected) {
    const published = affected.some((slug) => readState(slug)?.status === "published");
    if (!published) return null;
    const res = await runScript("publish.mjs", ["--sync", "--json"], 900000);
    const result = parseResult(res);
    if (!result?.ok) {
        const why = result
            ? [...result.failed.map((x) => `${x.slug}: ${x.reason}`), result.error].filter(Boolean).join(" | ")
            : output(res).slice(0, 500);
        throw new HttpError(500, `Saved. Sync to R2 failed: ${why}`);
    }
    return result;
}

export async function GET(request) {
    if (!allowed(request)) return notFound();
    const url = new URL(request.url);
    const action = url.searchParams.get("action") ?? "list";
    try {
        if (action === "list") {
            return json({
                items: listItems(),
                types: readTypes(),
                retryCap: readConfig().retryCap ?? 3,
                groups: readGroups(),
            });
        }
        if (action === "item") return json(getItem(url.searchParams.get("slug")));
        if (action === "git") {
            const paths = gitPaths();
            const res = await run("git", ["status", "--porcelain", "--", ...paths]);
            const lines = res.stdout.split("\n").filter(Boolean);
            return json({ changed: lines.length, lines: lines.slice(0, 40) });
        }
        return json({ error: "Unknown action" }, 400);
    } catch (e) {
        return fail(e);
    }
}

export async function POST(request) {
    if (!allowed(request)) return notFound();
    if (request.headers.get("x-review") !== "1") return json({ error: "Missing header" }, 403);
    try {
        const body = await request.json();
        const { action } = body;

        if (action === "select") {
            const token = selectPreview(needState(body.sourceSlug));
            return json({ ok: true, token });
        }

        if (action === "accept") {
            const s = needState(body.sourceSlug);
            if (!["in_review", "approved"].includes(s.status)) {
                throw new HttpError(400, `Status is ${s.status}`);
            }
            const type = saveLicense([s.sourceSlug], body);
            if (!["cleared", "attribution"].includes(type.decision)) {
                throw new HttpError(400, "This license type cannot be published");
            }
            const res = await runScript("publish.mjs", [s.sourceSlug, "--json"], 180000);
            const result = parseResult(res);
            if (!result) throw new HttpError(500, `License saved. Publish crashed: ${output(res).slice(0, 500)}`);
            if (!result.ok || result.published.length !== 1) {
                const why = [...result.failed, ...result.skipped].map((x) => x.reason).join("; ");
                throw new HttpError(500, `License saved. Not published: ${why || result.error || "unknown error"}`);
            }
            const { details } = summarize(result);
            return json({ ok: true, message: `Published ${s.slug || s.sourceSlug}`, details });
        }

        if (action === "blockDrop") {
            const s = needState(body.sourceSlug);
            if (s.status === "published") throw new HttpError(400, "Unpublish it first");
            saveLicense([s.sourceSlug], { ...body, licenseId: "none" });
            s.status = "dropped";
            writeState(s);
            return json({ ok: true, message: "Blocked and dropped" });
        }

        if (action === "drop") {
            const s = needState(body.sourceSlug);
            if (s.status === "published") throw new HttpError(400, "Unpublish it first");
            s.status = "dropped";
            writeState(s);
            return json({ ok: true, message: "Dropped" });
        }

        if (action === "undrop") {
            const s = needState(body.sourceSlug);
            if (s.status !== "dropped") throw new HttpError(400, `Status is ${s.status}`);
            const hasOutput = !!getItem(s.sourceSlug).hasOutput;
            if (!hasOutput) throw new HttpError(400, "No output files to restore");
            s.status = s.isReactBits ? "approved" : "in_review";
            writeState(s);
            return json({ ok: true, message: "Restored" });
        }

        if (action === "retry") {
            const s = needState(body.sourceSlug);
            const comment = typeof body.comment === "string" ? body.comment.trim() : "";
            if (comment.length < 3 || comment.length > 2000) {
                throw new HttpError(400, "Write a retry comment, 3 to 2000 characters");
            }
            const res = await runScript("state.mjs", ["retry", s.sourceSlug, "--comment", comment]);
            if (!res.ok) throw new HttpError(400, output(res).slice(0, 500) || "Retry failed");
            return json({ ok: true, message: output(res) || "Queued for retry" });
        }

        if (action === "requeue" || action === "regate") {
            const s = needState(body.sourceSlug);
            const res = await runScript("state.mjs", [action, s.sourceSlug]);
            if (!res.ok) throw new HttpError(400, output(res).slice(0, 1500) || "Failed");
            return json({ ok: true, message: output(res).split("\n")[0], details: output(res).split("\n").slice(1, 12) });
        }

        if (action === "saveLicense") {
            const s = needState(body.sourceSlug);
            saveLicense([s.sourceSlug], body);
            return json({ ok: true, message: "License saved" });
        }

        if (action === "bulkLicense") {
            const slugs = Array.isArray(body.sourceSlugs) ? body.sourceSlugs : [];
            if (!slugs.length) throw new HttpError(400, "Nothing selected");
            slugs.forEach((slug) => needState(slug));
            saveLicense(slugs, body);
            return json({ ok: true, message: `License set on ${slugs.length}` });
        }

        if (action === "publishApproved" || action === "rebuildIndex") {
            const flag = action === "publishApproved" ? "--approved-bits" : "--index-only";
            const res = await runScript("publish.mjs", [flag, "--json"], 900000);
            const result = parseResult(res);
            if (!result) throw new HttpError(500, output(res).slice(0, 800) || "Publish crashed");
            const { message, details } = summarize(result);
            const text = action === "rebuildIndex" ? `Index rebuilt, ${result.indexFiles} files` : message;
            if (!result.ok) throw new HttpError(500, `${text}. ${details.slice(0, 5).join(" | ")}`);
            return json({ ok: true, message: text, details });
        }

        if (action === "unpublish") {
            const s = needState(body.sourceSlug);
            const res = await runScript("publish.mjs", [s.sourceSlug, "--unpublish", "--json"], 180000);
            const result = parseResult(res);
            if (!result?.ok) throw new HttpError(500, result ? summarize(result).details.join(" | ") : output(res));
            return json({ ok: true, message: `Unpublished ${s.slug || s.sourceSlug}` });
        }

        if (action === "saveGroup") {
            const { id, affected } = saveGroup(body);
            const synced = await syncIfPublished(affected);
            return json({
                ok: true,
                id,
                message: synced
                    ? `Group saved. Updated ${synced.metaUpdated} published records and the index`
                    : "Group saved",
            });
        }

        if (action === "deleteGroup") {
            const { affected } = deleteGroup(body.id);
            const synced = await syncIfPublished(affected);
            return json({
                ok: true,
                message: synced
                    ? `Group deleted. Updated ${synced.metaUpdated} published records and the index`
                    : "Group deleted",
            });
        }

        if (action === "syncPublished") {
            const res = await runScript("publish.mjs", ["--sync", "--json"], 900000);
            const result = parseResult(res);
            if (!result?.ok) {
                throw new HttpError(500, result ? [result.error, ...result.failed.map((x) => `${x.slug}: ${x.reason}`)].filter(Boolean).join(" | ") : output(res).slice(0, 800));
            }
            return json({ ok: true, message: `Updated ${result.metaUpdated} published records, index rebuilt` });
        }

        if (action === "gitPush") {
            const message = typeof body.message === "string" && body.message.trim() ? body.message.trim().slice(0, 120) : "Review state";
            const paths = gitPaths();
            const add = await run("git", ["add", "--", ...paths]);
            if (!add.ok) throw new HttpError(500, output(add));
            const commit = await run("git", ["commit", "-m", message]);
            const text = output(commit);
            const nothing = /nothing (added )?to commit/i.test(text);
            if (!commit.ok && !nothing) throw new HttpError(500, text);
            const push = await run("git", ["push"], 120000);
            if (!push.ok) throw new HttpError(500, output(push));
            return json({ ok: true, message: nothing ? "Nothing new to commit, pushed" : "Committed and pushed", details: [text, output(push)].filter(Boolean) });
        }

        return json({ error: "Unknown action" }, 400);
    } catch (e) {
        return fail(e);
    }
}