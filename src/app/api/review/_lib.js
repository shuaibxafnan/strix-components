import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

export const ROOT = process.cwd();
export const PIPELINE = path.join(ROOT, "pipeline");
const STATE_DIR = path.join(PIPELINE, "state");
const OUT_DIR = path.join(PIPELINE, "out");
const LICENSES_FILE = path.join(PIPELINE, "licenses.json");
const TYPES_FILE = path.join(PIPELINE, "license-types.json");
const CONFIG_FILE = path.join(PIPELINE, "config.json");
const GROUPS_FILE = path.join(PIPELINE, "groups.json");
const GEN_DIR = path.join(ROOT, "src", "app", "review-preview", "_generated");
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function allowed(request) {
    if (process.env.NODE_ENV !== "development") return false;
    const host = request.headers.get("host") ?? "";
    return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
}

const readJson = (file, fallback = null) => {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
        return fallback;
    }
};

const outExt = (s) => (s.isReactBits ? path.extname(s.sourcePath) : ".jsx");

export function listStates() {
    if (!fs.existsSync(STATE_DIR)) return [];
    return fs
        .readdirSync(STATE_DIR)
        .filter((f) => f.endsWith(".json"))
        .map((f) => readJson(path.join(STATE_DIR, f)))
        .filter(Boolean);
}

export function readState(sourceSlug) {
    return readJson(path.join(STATE_DIR, `${sourceSlug}.json`));
}

export function writeState(s) {
    s.updatedAt = new Date().toISOString();
    fs.writeFileSync(path.join(STATE_DIR, `${s.sourceSlug}.json`), JSON.stringify(s, null, 2) + "\n");
}

export function needState(sourceSlug) {
    if (typeof sourceSlug !== "string" || !SLUG_RE.test(sourceSlug)) {
        throw new HttpError(400, "Bad slug");
    }
    const s = readState(sourceSlug);
    if (!s) throw new HttpError(404, `No state for ${sourceSlug}`);
    return s;
}

export const readLicenses = () => readJson(LICENSES_FILE, {});
export const readTypes = () => readJson(TYPES_FILE, []);
export const readConfig = () => readJson(CONFIG_FILE, {});

export const readGroups = () => readJson(GROUPS_FILE, {}).groups ?? {};

function writeGroups(groups) {
    const sorted = Object.fromEntries(Object.entries(groups).sort(([x], [y]) => x.localeCompare(y)));
    fs.writeFileSync(GROUPS_FILE, JSON.stringify({ groups: sorted }, null, 2) + "\n");
}

const membersOf = (g) => [g.parent, ...(g.children ?? [])].filter(Boolean);

function memberMap(groups) {
    const map = new Map();
    for (const [id, g] of Object.entries(groups)) {
        for (const src of membersOf(g)) {
            map.set(src, {
                id,
                name: g.name,
                role: g.parent ? (g.parent === src ? "parent" : "child") : "sibling",
            });
        }
    }
    return map;
}

function writeLicenses(all) {
    const sorted = Object.fromEntries(Object.entries(all).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(LICENSES_FILE, JSON.stringify(sorted, null, 2) + "\n");
}

const clean = (v) => (typeof v === "string" ? v.trim().slice(0, 500) : "");

export function saveLicense(sourceSlugs, input) {
    const type = readTypes().find((t) => t.id === input.licenseId);
    if (!type) throw new HttpError(400, "Choose a license type");
    const sourceUrl = clean(input.sourceUrl);
    if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) {
        throw new HttpError(400, "Source URL must start with http:// or https://");
    }
    const all = readLicenses();
    for (const slug of sourceSlugs) {
        all[slug] = {
            decision: type.decision,
            license: type.name,
            licenseId: type.id,
            author: clean(input.author),
            sourceUrl,
            notes: clean(input.notes),
        };
    }
    writeLicenses(all);
    return type;
}

export function saveGroup(input) {
    const name = clean(input.name);
    if (!name) throw new HttpError(400, "Name the group");
    const given = typeof input.id === "string" && SLUG_RE.test(input.id) ? input.id : "";
    const id = given || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
    if (!id || !SLUG_RE.test(id)) throw new HttpError(400, "The group name needs letters or digits");
    const parent = input.parent ? needState(input.parent).sourceSlug : null;
    const list = Array.isArray(input.children) ? input.children : [];
    const children = [...new Set(list.map((c) => needState(c).sourceSlug))].filter((c) => c !== parent);
    if (membersOf({ parent, children }).length < 2) {
        throw new HttpError(400, "A group needs at least two components");
    }
    const groups = readGroups();
    if (!given && groups[id]) throw new HttpError(400, `A group called ${id} already exists, open it from the list`);

    const mine = new Set(membersOf({ parent, children }));
    const affected = new Set([...mine, ...(groups[id] ? membersOf(groups[id]) : [])]);
    for (const [otherId, g] of Object.entries(groups)) {
        if (otherId === id) continue;
        if (!membersOf(g).some((m) => mine.has(m))) continue;
        membersOf(g).forEach((m) => affected.add(m));
        g.children = (g.children ?? []).filter((m) => !mine.has(m));
        if (g.parent && mine.has(g.parent)) g.parent = null;
        if (membersOf(g).length < 2) delete groups[otherId];
    }
    groups[id] = { name, parent, children };
    writeGroups(groups);
    return { id, affected: [...affected] };
}

export function deleteGroup(id) {
    const groups = readGroups();
    if (typeof id !== "string" || !groups[id]) throw new HttpError(404, "No such group");
    const affected = membersOf(groups[id]);
    delete groups[id];
    writeGroups(groups);
    return { affected };
}

export function listItems() {
    const licenses = readLicenses();
    const groupOf = memberMap(readGroups());
    return listStates().map((s) => {
        const meta = s.slug ? readJson(path.join(OUT_DIR, s.slug, `${s.slug}.json`)) : null;
        const lines = String(s.gateOutput ?? "").split("\n");
        return {
            sourceSlug: s.sourceSlug,
            slug: s.slug || s.sourceSlug,
            name: meta?.name ?? s.slug ?? s.sourceSlug,
            category: meta?.category ?? null,
            status: s.status,
            isReactBits: !!s.isReactBits,
            bitsFolder: s.bitsFolder ?? null,
            attempt: s.attempt ?? 0,
            warn: lines.filter((l) => l.startsWith("WARN")).length,
            err: lines.filter((l) => l.startsWith("ERROR")).length,
            license: licenses[s.sourceSlug]?.decision ?? "unknown",
            hasOutput: !!meta,
            group: groupOf.get(s.sourceSlug) ?? null,
        };
    });
}

export function getItem(sourceSlug) {
    const s = needState(sourceSlug);
    const meta = s.slug ? readJson(path.join(OUT_DIR, s.slug, `${s.slug}.json`)) : null;
    const read = (file) => {
        try {
            return fs.readFileSync(file, "utf8");
        } catch {
            return null;
        }
    };
    const code = s.slug ? read(path.join(OUT_DIR, s.slug, `${s.slug}${outExt(s)}`)) : null;
    const source = read(path.join(ROOT, s.sourcePath));
    return {
        state: s,
        meta,
        code,
        source,
        license: readLicenses()[s.sourceSlug] ?? null,
        hasOutput: !!meta && code !== null,
    };
}

const PLACEHOLDER = "export default function Preview() {\n  return null;\n}\n";

export function selectPreview(s) {
    fs.mkdirSync(GEN_DIR, { recursive: true });
    const token = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const put = (base, ext, from) => {
        for (const other of [".jsx", ".tsx", ".js"]) {
            if (other !== ext) fs.rmSync(path.join(GEN_DIR, base + other), { force: true });
        }
        const body = from && fs.existsSync(from) ? fs.readFileSync(from, "utf8") : PLACEHOLDER;
        fs.writeFileSync(
            path.join(GEN_DIR, base + ext),
            `${body.replace(/\s+$/, "")}\nexport const __previewToken = "${token}";\n`,
        );
    };
    const rewriteExt = outExt(s);
    put(
        "Rewrite",
        rewriteExt,
        s.slug ? path.join(OUT_DIR, s.slug, `${s.slug}${rewriteExt}`) : null,
    );
    const sourceExt = path.extname(s.sourcePath);
    put("Original", sourceExt, path.join(ROOT, s.sourcePath));
    return token;
}

export function run(file, args, timeout = 120000) {
    return new Promise((resolve) => {
        execFile(
            file,
            args,
            { cwd: ROOT, timeout, maxBuffer: 20 * 1024 * 1024, windowsHide: true },
            (error, stdout, stderr) => {
                resolve({ ok: !error, stdout: String(stdout ?? ""), stderr: String(stderr ?? "") });
            },
        );
    });
}

export const runScript = (script, args, timeout) =>
    run(process.execPath, [path.join(PIPELINE, "scripts", script), ...args], timeout);

export function parseResult(res) {
    const line = res.stdout.trim().split("\n").filter(Boolean).at(-1);
    try {
        return JSON.parse(line);
    } catch {
        return null;
    }
}

export function summarize(r) {
    const details = [
        ...r.skipped.map((x) => `${x.slug}: skipped, ${x.reason}`),
        ...r.failed.map((x) => `${x.slug}: failed, ${x.reason}`),
    ];
    if (r.error) details.push(r.error);
    if (r.noAttribution?.length) {
        details.push(`${r.noAttribution.length} attribution components have no author or source URL`);
    }
    return {
        message: `Published ${r.published.length}, skipped ${r.skipped.length}, failed ${r.failed.length}`,
        details,
    };
}

export const gitPaths = () =>
    ["pipeline/state", "pipeline/licenses.json", "pipeline/groups.json"].filter((p) => fs.existsSync(path.join(ROOT, p)));