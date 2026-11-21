import { notFound } from "next/navigation";

export const metadata = { title: "Component preview" };

export default function PreviewLayout({ children }) {
    if (process.env.NODE_ENV !== "development") notFound();
    return children;
}