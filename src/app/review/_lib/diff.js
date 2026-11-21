export function diffLines(aText, bText, limit = 3000) {
    const a = aText.replace(/\r/g, "").split("\n");
    const b = bText.replace(/\r/g, "").split("\n");

    let start = 0;
    while (start < a.length && start < b.length && a[start] === b[start]) start++;
    let endA = a.length;
    let endB = b.length;
    while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
        endA--;
        endB--;
    }

    const midA = a.slice(start, endA);
    const midB = b.slice(start, endB);
    if (midA.length > limit || midB.length > limit) return null;

    const n = midA.length;
    const m = midB.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
            dp[i][j] =
                midA[i] === midB[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
    }

    const out = [];
    for (let i = 0; i < start; i++) out.push({ t: " ", s: a[i] });
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
        if (midA[i] === midB[j]) {
            out.push({ t: " ", s: midA[i] });
            i++;
            j++;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
            out.push({ t: "-", s: midA[i++] });
        } else {
            out.push({ t: "+", s: midB[j++] });
        }
    }
    while (i < n) out.push({ t: "-", s: midA[i++] });
    while (j < m) out.push({ t: "+", s: midB[j++] });
    for (let k = endA; k < a.length; k++) out.push({ t: " ", s: a[k] });
    return out;
}

export function collapse(lines, context = 3) {
    const keep = new Array(lines.length).fill(false);
    lines.forEach((line, index) => {
        if (line.t === " ") return;
        const from = Math.max(0, index - context);
        const to = Math.min(lines.length - 1, index + context);
        for (let k = from; k <= to; k++) keep[k] = true;
    });
    const out = [];
    let hidden = 0;
    lines.forEach((line, index) => {
        if (keep[index]) {
            if (hidden) {
                out.push({ t: "~", n: hidden });
                hidden = 0;
            }
            out.push(line);
        } else hidden++;
    });
    if (hidden) out.push({ t: "~", n: hidden });
    return out;
}