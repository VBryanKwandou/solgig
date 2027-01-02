import type { Metadata } from "next";

// Absolute: the parent dashboard layout sets a plain title, which stops the
// root "%s · SolGig" template from reaching this segment.
export const metadata: Metadata = { title: { absolute: "New listing · SolGig" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
