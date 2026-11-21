import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { ROOT, PIPELINE, OUT_DIR, listStates, writeState } from "./lib.mjs";
import { createR2 } from "./r2.mjs";

try {
    process.loadEnvFile(path.join(PIPELINE, ".env"));
} catch { }

const argv = process.argv.slice(2);
const has = (name) => argv.includes(`--${name}`);
const ids = argv.filter((a) => !a.startsWith("--"));
const DRY = has("dry");
const AS_JSON = has("json");
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const JSON_TYPE = "application/json; charset=utf-8";
const CODE_TYPE = "text/javascript; charset=utf-8";
const PREVIEW_DIR = path.join(PIPELINE, "publish-preview");

const readJson = (file, fallback) => {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
        return fallback;
    }
};

const licenses = readJson(path.join(PIPELINE, "licenses.json"), {});
const types = readJson(path.join(PIPELINE, "license-types.json"), []);
const groups = readJson(path.join(PIPELINE, "groups.json"), {}).groups ?? {};
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");

let client = null;
const store = {
    async put(key, body, type) {
        if (DRY) {
            const file = path.join(PREVIEW_DIR, key);
            fs.mkdirSync(path.dirname(file), { recursive: true });
            fs.writeFileSync(file, body);
            return;
        }
        client ??= createR2(process.env);
        await client.put(key, body, type);
    },
    async del(key) {
        if (DRY) {
            fs.rmSync(path.join(PREVIEW_DIR, key), { force: true });
            return;
        }
        client ??= createR2(process.env);
        await client.del(key);
    },
};

async function pool(items, size, fn) {
    const queue = [...items];
    const workers = Array.from({ length: Math.min(size, queue.length) }, async () => {
        while (queue.length) await fn(queue.shift());
    });
    await Promise.all(workers);
}

function licenseBlock(entry) {
    const type =
        types.find((t) => t.id === entry.licenseId) ??
        types.find((t) => t.name?.toLowerCase() === String(entry.license).toLowerCase());
    const block = { decision: entry.decision, license: entry.license };
    if (type) block.licenseId = type.id;
    if (entry.author) block.author = entry.author;
    if (entry.sourceUrl) block.sourceUrl = entry.sourceUrl;
    return block;
}

const membersOf = (g) => [g.parent, ...(g.children ?? [])].filter(Boolean);

function buildPubMap(states) {
    return new Map(
        states.filter((s) => s.status === "published" && s.published).map((s) => [s.sourceSlug, s.slug]),
    );
}

function groupBlock(sourceSlug, pubMap) {
    for (const [id, g] of Object.entries(groups)) {
        const all = membersOf(g);
        if (!all.includes(sourceSlug)) continue;
        return {
            id,
            name: g.name,
            role: g.parent ? (g.parent === sourceSlug ? "parent" : "child") : "sibling",
            parent: g.parent ? (pubMap.get(g.parent) ?? null) : null,
            members: all.map((src) => pubMap.get(src)).filter(Boolean),
        };
    }
    return null;
}

function buildPublished(meta, block, group, info) {
    const body = {
        ...meta,
        license: block,
        ...(group ? { group } : {}),
        codeSha256: info.codeSha256,
        codeFile: info.codeFile,
    };
    return { body, hash: sha256(JSON.stringify(body)) };
}

const withDate = (body, at) =>
    Buffer.from(JSON.stringify({ ...body, publishedAt: at }, null, 2) + "\n");

function runGates(slug) {
    const run = spawnSync(process.execPath, [path.join(PIPELINE, "scripts", "gates.mjs"), slug], {
        encoding: "utf8",
        cwd: ROOT,
    });
    return { ok: run.status === 0, output: `${run.stdout ?? ""}${run.stderr ?? ""}`.trim() };
}

function slim(meta, info, block, group) {
    return {
        slug: meta.slug,
        name: meta.name,
        category: meta.category,
        isReactBits: meta.isReactBits,
        description: meta.description,
        sections: meta.sections,
        mood: meta.mood,
        industries: meta.industries,
        dependencies: meta.dependencies,
        contents: meta.contents,
        propNames: (meta.props ?? []).map((p) => p.name),
        variants: meta.variants
            ? { prop: meta.variants.prop, values: meta.variants.options.map((o) => o.value) }
            : null,
        group: group ? { id: group.id, name: group.name, role: group.role, parent: group.parent } : null,
        licenseId: block.licenseId ?? null,
        licenseName: block.license,
        codePath: info.codeKey,
        metaPath: info.metaKey,
        codeSha256: info.codeSha256,
        publishedAt: info.publishedAt,
    };
}

const result = {
    ok: true,
    published: [],
    skipped: [],
    failed: [],
    unpublished: [],
    noAttribution: [],
    metaUpdated: 0,
    indexFiles: 0,
    error: null,
};
const dryRecords = new Map();
const pubMap = new Map();

async function publishOne(s) {
    const slug = s.slug || s.sourceSlug;
    if (!["in_review", "approved"].includes(s.status)) {
        result.skipped.push({ slug, reason: `status is ${s.status}` });
        return;
    }
    const entry = licenses[s.sourceSlug];
    if (!entry || !["cleared", "attribution"].includes(entry.decision)) {
        result.skipped.push({ slug, reason: `license is ${entry?.decision ?? "unknown"}` });
        return;
    }
    if (!entry.license) {
        result.skipped.push({ slug, reason: "license name is missing" });
        return;
    }
    const gate = runGates(slug);
    if (!gate.ok) {
        const errors = gate.output
            .split("\n")
            .filter((l) => l.startsWith("ERROR"))
            .join("; ");
        result.failed.push({ slug, reason: errors || gate.output || "gates failed" });
        return;
    }

    const dir = path.join(OUT_DIR, slug);
    const ext = s.isReactBits ? path.extname(s.sourcePath) : ".jsx";
    const codeName = `${slug}${ext}`;
    const code = fs.readFileSync(path.join(dir, codeName));
    const meta = JSON.parse(fs.readFileSync(path.join(dir, `${slug}.json`), "utf8"));
    const sha = sha256(code);
    const base = `components/${meta.category}/${slug}/`;
    const codeKey = base + codeName;
    const metaKey = `${base}${slug}.json`;
    const block = licenseBlock(entry);
    const publishedAt = new Date().toISOString();
    pubMap.set(s.sourceSlug, slug);
    const group = groupBlock(s.sourceSlug, pubMap);
    const info = { category: meta.category, codeKey, metaKey, codeSha256: sha, codeFile: codeName, publishedAt };
    const { body, hash } = buildPublished(meta, block, group, info);
    const prev = s.published;

    if (DRY || !prev || prev.codeSha256 !== sha || prev.codeKey !== codeKey) {
        await store.put(codeKey, code, CODE_TYPE);
    }
    await store.put(metaKey, withDate(body, publishedAt), JSON_TYPE);
    if (prev?.codeKey && prev.codeKey !== codeKey) {
        await store.del(prev.codeKey);
        if (prev.metaKey) await store.del(prev.metaKey);
    }

    if (DRY) dryRecords.set(slug, { sourceSlug: s.sourceSlug, rec: slim(meta, info, block, group) });
    else {
        s.status = "published";
        s.published = { ...info, metaHash: hash };
        writeState(s);
    }
    if (entry.decision === "attribution" && !entry.author && !entry.sourceUrl) {
        result.noAttribution.push(slug);
    }
    result.published.push(slug);
}

async function unpublishOne(s) {
    const slug = s.slug || s.sourceSlug;
    if (s.status !== "published" || !s.published) {
        result.skipped.push({ slug, reason: "not published" });
        return;
    }
    await store.del(s.published.codeKey);
    await store.del(s.published.metaKey);
    if (!DRY) {
        s.status = "dropped";
        delete s.published;
        writeState(s);
    }
    result.unpublished.push(slug);
}

async function syncMeta() {
    const states = listStates().filter((s) => s.status === "published" && s.published);
    const map = buildPubMap(states);
    let updated = 0;
    await pool(states, 4, async (s) => {
        const slug = s.slug;
        try {
            const meta = readJson(path.join(OUT_DIR, slug, `${slug}.json`), null);
            const entry = licenses[s.sourceSlug];
            if (!meta || !entry) return;
            const info = s.published;
            const codeFile = info.codeFile ?? path.basename(info.codeKey);
            const { body, hash } = buildPublished(
                meta,
                licenseBlock(entry),
                groupBlock(s.sourceSlug, map),
                { ...info, codeFile },
            );
            if (!DRY && info.metaHash === hash) return;
            await store.put(info.metaKey, withDate(body, info.publishedAt), JSON_TYPE);
            if (!DRY) {
                s.published = { ...info, codeFile, metaHash: hash };
                writeState(s);
            }
            updated++;
        } catch (e) {
            result.failed.push({ slug, reason: `metadata sync: ${e.message}` });
        }
    });
    return updated;
}

async function writeIndex() {
    const pubStates = listStates().filter((s) => s.status === "published" && s.published);
    const map = buildPubMap(pubStates);
    for (const [slug, v] of dryRecords) map.set(v.sourceSlug, slug);

    const records = new Map();
    for (const s of pubStates) {
        const slug = s.slug;
        const meta = readJson(path.join(OUT_DIR, slug, `${slug}.json`), null);
        const entry = licenses[s.sourceSlug];
        if (!meta || !entry) continue;
        records.set(slug, {
            sourceSlug: s.sourceSlug,
            rec: slim(meta, s.published, licenseBlock(entry), groupBlock(s.sourceSlug, map)),
        });
    }
    for (const [slug, v] of dryRecords) records.set(slug, v);

    const items = [...records.values()].map((v) => v.rec).sort((a, b) => a.slug.localeCompare(b.slug));
    const bySource = new Map([...records.values()].map((v) => [v.sourceSlug, v.rec]));

    const byCategory = {};
    const bySection = {};
    for (const r of items) {
        (byCategory[r.category] ??= []).push(r);
        for (const sec of r.sections ?? []) (bySection[sec] ??= []).push(r);
    }
    const counts = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.length]));

    const groupList = [];
    for (const [id, g] of Object.entries(groups)) {
        const members = membersOf(g)
            .map((src) => {
                const r = bySource.get(src);
                if (!r) return null;
                const role = g.parent ? (g.parent === src ? "parent" : "child") : "sibling";
                return { slug: r.slug, name: r.name, category: r.category, role };
            })
            .filter(Boolean);
        if (!members.length) continue;
        const parentRec = g.parent ? bySource.get(g.parent) : null;
        groupList.push({ id, name: g.name, parent: parentRec ? parentRec.slug : null, members });
    }

    const files = new Map();
    files.set("index/manifest.json", {
        version: 1,
        generatedAt: new Date().toISOString(),
        count: items.length,
        categories: counts(byCategory),
        sections: counts(bySection),
        groups: groupList.length,
        components: items,
    });
    files.set("index/groups.json", { version: 1, count: groupList.length, groups: groupList });
    for (const [category, list] of Object.entries(byCategory)) {
        files.set(`index/by-category/${category}.json`, { category, count: list.length, components: list });
    }
    for (const [section, list] of Object.entries(bySection)) {
        files.set(`index/by-section/${section}.json`, { section, count: list.length, components: list });
    }

    const keysFile = path.join(PIPELINE, "index-keys.json");
    const previousKeys = DRY ? [] : readJson(keysFile, []);
    for (const [key, data] of files) {
        await store.put(key, Buffer.from(JSON.stringify(data) + "\n"), JSON_TYPE);
    }
    for (const key of previousKeys) {
        if (!files.has(key)) await store.del(key);
    }
    if (!DRY) fs.writeFileSync(keysFile, JSON.stringify([...files.keys()], null, 2) + "\n");
    return files.size;
}

async function main() {
    const states = listStates();
    for (const [k, v] of buildPubMap(states)) pubMap.set(k, v);
    const find = (id) => states.find((s) => s.sourceSlug === id) ?? states.find((s) => s.slug === id);
    let rebuild = false;

    if (has("sync")) {
        result.metaUpdated = await syncMeta();
        rebuild = true;
    } else if (has("index-only")) {
        rebuild = true;
    } else {
        let targets;
        if (has("approved-bits")) {
            targets = states.filter((s) => s.isReactBits && s.status === "approved");
        } else {
            targets = [];
            for (const id of ids) {
                const s = SLUG_RE.test(id) ? find(id) : null;
                if (s) targets.push(s);
                else result.failed.push({ slug: id, reason: "unknown component" });
            }
        }
        const one = has("unpublish") ? unpublishOne : publishOne;
        await pool(targets, 4, async (s) => {
            try {
                await one(s);
            } catch (e) {
                result.failed.push({ slug: s.slug || s.sourceSlug, reason: e.message });
            }
        });
        rebuild = result.published.length + result.unpublished.length > 0;
        if (rebuild && !DRY) result.metaUpdated = await syncMeta();
    }

    if (rebuild) result.indexFiles = await writeIndex();
}

try {
    await main();
} catch (e) {
    result.error = e.message;
}
if (result.failed.length || result.error) result.ok = false;

if (AS_JSON) {
    console.log(JSON.stringify(result));
} else {
    const tag = DRY ? "[dry run] " : "";
    console.log(
        `${tag}published ${result.published.length}, unpublished ${result.unpublished.length}, metadata updated ${result.metaUpdated}, skipped ${result.skipped.length}, failed ${result.failed.length}, index files ${result.indexFiles}`,
    );
    for (const x of result.skipped) console.log(`  skipped ${x.slug}: ${x.reason}`);
    for (const x of result.failed) console.log(`  failed ${x.slug}: ${x.reason}`);
    if (result.noAttribution.length) {
        console.log(`  ${result.noAttribution.length} attribution components have no author or source URL`);
    }
    if (result.error) console.log(`  error: ${result.error}`);
}
process.exit(result.ok ? 0 : 1);
