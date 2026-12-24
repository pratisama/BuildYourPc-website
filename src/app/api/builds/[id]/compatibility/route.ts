import { NextRequest, NextResponse } from "next/server";
import { getBuildById } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const build = await getBuildById(id);
  if (!build) {
    return NextResponse.json({ error: "Build not found" }, { status: 404 });
  }
  return NextResponse.json({ compatibility: build.compatibility, pricing: build.pricing });
}
