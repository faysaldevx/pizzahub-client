"use client";

// Rendered at request time (inside <Suspense> in the Footer) so the year is always current
export default function CurrentYear() {
  return <span>{new Date().getFullYear()}</span>;
}
