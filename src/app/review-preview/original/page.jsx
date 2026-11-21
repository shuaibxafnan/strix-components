"use client";

import * as mod from "../_generated/Original";
import PreviewShell from "../_shell";

export default function OriginalPreviewPage() {
    const Preview = mod.default;
    return (
        <PreviewShell actual={mod.__previewToken}>
            <Preview />
        </PreviewShell>
    );
}