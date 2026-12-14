import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Merge Tailwind class names safely (used by all ShadCN components)
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
