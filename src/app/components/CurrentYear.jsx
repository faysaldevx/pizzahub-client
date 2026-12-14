"use client";

// Rendered in the browser so the year is always the real current year
export default function CurrentYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}
