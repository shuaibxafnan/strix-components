const base = "/api/review";

async function parse(res) {
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.error) {
        const error = new Error(data?.error ?? `Request failed (${res.status})`);
        error.data = data;
        throw error;
    }
    return data;
}

export const api = {
    async get(action, params = {}) {
        const qs = new URLSearchParams({ action, ...params });
        return parse(await fetch(`${base}?${qs}`, { cache: "no-store" }));
    },
    async post(action, body = {}) {
        return parse(
            await fetch(base, {
                method: "POST",
                headers: { "content-type": "application/json", "x-review": "1" },
                body: JSON.stringify({ action, ...body }),
            }),
        );
    },
};