"use client";

import * as mod from "../_generated/Rewrite";
import PreviewShell from "../_shell";

export default function RewritePreviewPage() {
    const Preview = mod.default;
    return (
        <PreviewShell actual={mod.__previewToken}>
            <Preview />
        </PreviewShell>
    );
}