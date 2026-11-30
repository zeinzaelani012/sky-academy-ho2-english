import { useState } from "react";
import { BookOpen, Image as ImageIcon } from "lucide-react";
import type { Illustration } from "./illustrations";
export function ArtImage({
  art,
  className = "",
  eager = false,
  square = false,
  decorative = false,
}: {
  art: Illustration;
  className?: string;
  eager?: boolean;
  square?: boolean;
  decorative?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState("");
  if (failedSrc === art.src)
    return (
      <span
        className={`art-fallback ${className}`}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : art.alt}
      >
        <ImageIcon size={40} />
        <BookOpen size={22} />
      </span>
    );
  return (
    <img
      src={art.src}
      alt={decorative ? "" : art.alt}
      width={square ? 512 : 1536}
      height={square ? 512 : 864}
      loading={eager ? "eager" : "lazy"}
      className={className}
      onError={() => setFailedSrc(art.src)}
    />
  );
}
