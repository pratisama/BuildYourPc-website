import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBuild, queryBuilds } from "@/lib/db";

const createBuildSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(400).optional(),
  purpose: z.string().max(60).optional(),
  authorName: z.string().max(60).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const type = (sp.get("type") ?? "all") as
      | "curated"
      | "community"
      | "ideas"
      | "custom"
      | "prebuilt"
      | "saved"
      | "all";
    const builds = await queryBuilds({ type, search: sp.get("search") ?? undefined });
    return NextResponse.json({ builds, total: builds.length });
  } catch (err) {
    console.error("GET /api/builds failed:", err);
    return NextResponse.json({ error: "Failed to load builds" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBuildSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid build details", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const build = await createBuild(parsed.data);
    return NextResponse.json({ build }, { status: 201 });
  } catch (err) {
    console.error("POST /api/builds failed:", err);
    return NextResponse.json({ error: "Failed to create build" }, { status: 500 });
  }
}
