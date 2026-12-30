"use client";

import { useEffect } from "react";

/** Drop ?jid= from the address bar after soft-nav without a second server resolve. */
export function CleanJobUrl({ path }: { path: string }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("jid")) return;
    params.delete("jid");
    const query = params.toString();
    window.history.replaceState(window.history.state, "", query ? `${path}?${query}` : path);
  }, [path]);

  return null;
}
