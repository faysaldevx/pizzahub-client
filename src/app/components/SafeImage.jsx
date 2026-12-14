"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

// next/image with a fallback: if the photo cannot load (slow or broken link),
// show a pizza placeholder instead of the browser's broken-image + alt text.
export default function SafeImage({ src, alt = "", fill, width, height, className, ...props }) {
  // Remember WHICH src failed, so a new src gets a fresh try
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span
        role="img"
        aria-label={alt}
        style={fill ? undefined : { width, height }}
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-brand-orange/15 to-brand-red/15 text-3xl select-none",
          fill && "absolute inset-0",
          className
        )}
      >
        🍕
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      // text-transparent hides the alt text while the image is still loading
      className={cn("text-transparent", className)}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
}
