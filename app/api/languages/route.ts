import { NextResponse } from "next/server";
import { portalApiUrl } from "@/lib/portal-api";

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams.get("search")?.trim() ?? "";
  const requestedLimit = Number(new URL(request.url).searchParams.get("limit"));
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 50) : 10;
  const upstream = new URL(portalApiUrl("/public/languages"));
  upstream.searchParams.set("limit", String(limit));
  if (search) upstream.searchParams.set("search", search);

  try {
    const response = await fetch(upstream, { headers: { Accept: "application/json" } });
    const result = (await response.json().catch(() => null)) as { data?: unknown } | null;
    if (!response.ok || !result) {
      return NextResponse.json({ status: "fail", data: [] }, { status: 502 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ status: "fail", data: [] }, { status: 502 });
  }
}
