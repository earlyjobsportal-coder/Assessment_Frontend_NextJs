"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const RETURN_KEY = "earlyjobs:jobs-return";

/** Only the jobs list, including its page and filters. Never another job URL. */
function jobsReturnHref(value: string | null) {
  if (!value || !value.startsWith("/jobs") || value.startsWith("/jobs/") || value.startsWith("//")) return "/jobs";
  return value;
}

export function BackToJobs() {
  const from = useSearchParams().get("from");
  const [href, setHref] = useState(() => jobsReturnHref(from));

  useEffect(() => {
    if (from) {
      const next = jobsReturnHref(from);
      sessionStorage.setItem(RETURN_KEY, next);
      setHref(next);
      return;
    }
    const saved = sessionStorage.getItem(RETURN_KEY);
    if (saved) setHref(jobsReturnHref(saved));
  }, [from]);

  return (
    <Link
      href={href}
      aria-label="Back"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-950 shadow-[0_10px_40px_rgba(23,23,23,0.06)] transition-colors hover:bg-neutral-50"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
        <path d="M19 12H5M12 5 5 12l7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
