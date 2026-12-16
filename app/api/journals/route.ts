import { NextResponse } from "next/server";
import { getPublicJournals } from "@/src/lib/journals";

export async function GET() {
  const journals = await getPublicJournals();
  return NextResponse.json(
    {
      journals: journals.map((j) => ({
        slug: j.slug,
        name: j.name,
        shortName: j.shortName,
        subjects: j.subjects,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
