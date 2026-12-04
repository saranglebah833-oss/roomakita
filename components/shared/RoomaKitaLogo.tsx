import React from "react";

export function RoomaKitaLogo({
  variant = "dark",
  size = "md",
}: {
  variant?: "dark" | "white";
  size?: "sm" | "md" | "lg";
}) {
  const heightClass =
    size === "sm"
      ? "h-7 w-auto"
      : size === "lg"
      ? "h-10 sm:h-11 w-auto"
      : "h-8 sm:h-9 w-auto";

  const img = (
    <img
      src="/images/logo-roomakita.webp"
      alt="RoomaKita.com — Cara Baru Punya Rumah"
      className={`${heightClass} object-contain select-none`}
    />
  );

  if (variant === "white") {
    return (
      <span className="inline-flex items-center rounded-xl bg-white px-2.5 py-1.5 shadow-xs shrink-0">
        {img}
      </span>
    );
  }

  return <span className="inline-flex items-center shrink-0">{img}</span>;
}
