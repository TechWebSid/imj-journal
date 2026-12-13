import { NextResponse } from "next/server";
import { getPublishedPapers } from "@/src/lib/public/papers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const subject = searchParams.get("subject")?.trim() ?? "";
  const year = Number(searchParams.get("year") ?? "0") || undefined;
  const volume = Number(searchParams.get("volume") ?? "0") || undefined;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = 6;

  const papers = await getPublishedPapers();
  const tokens = query.split(/\s+/).filter(Boolean);

  const filtered = papers.filter((p) => {
    if (subject && p.subject !== subject) return false;
    if (year && p.year !== year) return false;
    if (volume && p.volume !== volume) return false;
    if (tokens.length > 0) {
      return tokens.every((t) => p.searchText.includes(t));
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return NextResponse.json({
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    totalPages,
  });
}
