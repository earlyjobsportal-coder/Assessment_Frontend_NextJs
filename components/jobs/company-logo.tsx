"use client";

import { useState } from "react";

const colors = [
  "bg-[#fff1ec] text-[#c2410c]",
  "bg-[#eef6ff] text-[#1d4ed8]",
  "bg-[#f3f0ff] text-[#6d28d9]",
  "bg-[#ecfdf3] text-[#047857]",
  "bg-[#fff7ed] text-[#b45309]",
  "bg-[#fdf2f8] text-[#be185d]",
  "bg-[#f0fdfa] text-[#0f766e]",
  "bg-[#f8fafc] text-[#334155]",
];

function mark(name?: string) {
  const words = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const letters = words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[1][0]}`;
  return letters.toUpperCase();
}

function tone(name?: string) {
  const value = name || "";
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) hash = (hash + value.charCodeAt(index) * (index + 1)) % colors.length;
  return colors[hash];
}

/** Real logo when one exists. Otherwise a mark built from the company name. */
export function CompanyLogo({ src, name, className }: { src?: string; name?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const box = className ?? "size-9 shrink-0 rounded-lg";

  if (!src || failed) {
    return (
      <span
        className={`${box} flex items-center justify-center text-[11px] font-semibold ring-1 ring-black/[0.06] ${tone(name)}`}
        aria-hidden
      >
        {mark(name)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      className={`${box} object-cover ring-1 ring-black/[0.06]`}
      onError={() => setFailed(true)}
    />
  );
}
