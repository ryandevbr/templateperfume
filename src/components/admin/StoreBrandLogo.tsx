import { useState } from "react";
import { STORE_CONFIG } from "@/config/store.config";

interface StoreBrandLogoProps {
  className?: string;
  compact?: boolean;
}

export function StoreBrandLogo({ className = "", compact = false }: StoreBrandLogoProps) {
  const [failed, setFailed] = useState(false);
  const storeName = String(STORE_CONFIG?.name ?? "").trim() || "Minha Loja";

  if (!failed) {
    return (
      <img
        src="/logo.png"
        alt={storeName}
        onError={() => setFailed(true)}
        className={
          className ||
          (compact
            ? "h-11 sm:h-12 md:h-14 w-auto max-w-[200px] sm:max-w-[240px] shrink-0 object-contain"
            : "h-16 sm:h-20 w-auto max-w-[240px] mx-auto object-contain")
        }
      />
    );
  }

  return (
    <span
      className={`font-display tracking-wide text-foreground ${
        compact ? "truncate text-xl" : "block text-center text-2xl"
      }`}
    >
      {storeName}
    </span>
  );
}
