import type { Metadata } from "next";
import NotFoundView from "@/components/app/NotFoundView";

// A server component so the 404 can carry its own tab title; the view itself
// is a client component because the copy follows the visitor's language.
export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return <NotFoundView />;
}
