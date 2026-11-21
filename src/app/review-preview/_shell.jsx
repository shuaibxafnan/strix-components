"use client";

import { Component, useEffect, useState } from "react";

class Boundary extends Component {
    state = { error: null };

    static getDerivedStateFromError(error) {
        return { error };
    }

    render() {
        if (this.state.error) {
            return (
                <pre className="m-0 whitespace-pre-wrap bg-red-50 p-4 font-mono text-xs text-red-800">
                    {String(this.state.error?.stack ?? this.state.error)}
                </pre>
            );
        }
        return this.props.children;
    }
}

const MAX_TRIES = 12;

export default function PreviewShell({ actual, children }) {
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        document.documentElement.style.background =
            params.get("bg") === "dark" ? "#111113" : "#ffffff";

        const want = params.get("t");
        if (!want || want === actual) {
            setStatus("ok");
            return () => {
                document.documentElement.style.background = "";
            };
        }

        const tries = Number(params.get("n") ?? 0);
        if (tries >= MAX_TRIES) {
            setStatus("stale");
            return () => {
                document.documentElement.style.background = "";
            };
        }
        setStatus("waiting");
        const id = setTimeout(() => {
            params.set("n", String(tries + 1));
            window.location.replace(`${window.location.pathname}?${params}`);
        }, 500);
        return () => {
            clearTimeout(id);
            document.documentElement.style.background = "";
        };
    }, [actual]);

    if (status === "ok") return <Boundary>{children}</Boundary>;
    if (status === "stale") {
        return (
            <p className="m-0 p-4 font-mono text-xs text-stone-600">
                This preview is out of date. Click Reload in the review app, or open Full view again.
            </p>
        );
    }
    return null;
}