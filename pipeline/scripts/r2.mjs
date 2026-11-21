import crypto from "node:crypto";

const sha256hex = (data) => crypto.createHash("sha256").update(data).digest("hex");
const hmac = (key, data) => crypto.createHmac("sha256", key).update(data).digest();

const encodeKey = (key) =>
    key
        .split("/")
        .map((part) =>
            encodeURIComponent(part).replace(
                /[!'()*]/g,
                (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
            ),
        )
        .join("/");

export function signRequest({
    method,
    uri,
    headers,
    payloadHash,
    accessKey,
    secretKey,
    region,
    service,
    amzDate,
}) {
    const lower = Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim()]),
    );
    const names = Object.keys(lower).sort();
    const canonicalHeaders = names.map((n) => `${n}:${lower[n]}\n`).join("");
    const signedHeaders = names.join(";");
    const canonical = [method, uri, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
    const date = amzDate.slice(0, 8);
    const scope = `${date}/${region}/${service}/aws4_request`;
    const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256hex(canonical)].join("\n");
    const kDate = hmac("AWS4" + secretKey, date);
    const kRegion = hmac(kDate, region);
    const kService = hmac(kRegion, service);
    const kSigning = hmac(kService, "aws4_request");
    const signature = crypto.createHmac("sha256", kSigning).update(toSign).digest("hex");
    return {
        signature,
        authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    };
}

export function createR2(env) {
    const account = env.R2_ACCOUNT_ID;
    const accessKey = env.R2_ACCESS_KEY_ID;
    const secretKey = env.R2_SECRET_ACCESS_KEY;
    const bucket = env.R2_BUCKET;
    if (!account || !accessKey || !secretKey || !bucket) {
        throw new Error(
            "Missing R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY or R2_BUCKET in pipeline/.env",
        );
    }
    const host = `${account}.r2.cloudflarestorage.com`;

    async function send(method, key, body, extra = {}) {
        const payload = body ?? Buffer.alloc(0);
        const payloadHash = sha256hex(payload);
        const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
        const uri = `/${bucket}/${encodeKey(key)}`;
        const headers = {
            host,
            "x-amz-content-sha256": payloadHash,
            "x-amz-date": amzDate,
            ...extra,
        };
        const { authorization } = signRequest({
            method,
            uri,
            headers,
            payloadHash,
            accessKey,
            secretKey,
            region: "auto",
            service: "s3",
            amzDate,
        });
        const { host: _host, ...sendHeaders } = headers;
        const res = await fetch(`https://${host}${uri}`, {
            method,
            headers: { ...sendHeaders, authorization },
            body: method === "PUT" ? payload : undefined,
        });
        if (!res.ok) {
            const text = await res.text().catch(() => "");
            throw new Error(`R2 ${method} ${key} failed with ${res.status}: ${text.slice(0, 300)}`);
        }
    }

    return {
        put: (key, body, contentType) =>
            send("PUT", key, body, {
                "content-type": contentType,
                "cache-control": "no-cache",
            }),
        del: (key) => send("DELETE", key),
    };
}
