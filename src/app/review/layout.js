import { notFound } from "next/navigation";

export const metadata = { title: "Component review" };

export default function ReviewLayout({ children }) {
    if (process.env.NODE_ENV !== "development") notFound();
    return children;
}