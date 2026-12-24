import { NextRequest, NextResponse } from "next/server";
import { cloneBuild } from "@/lib/db";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    let name: string | undefined;
    try {
      const body = await req.json();
      if (typeof body?.name === "string") name = body.name;
    } catch {
      // Optional body
    }
    const build = await cloneBuild(id, name);
    if (!build) {
      return NextResponse.json({ error: "Source build not found" }, { status: 404 });
    }
    return NextResponse.json({ build }, { status: 201 });
  } catch (err) {
    console.error("POST /api/builds/[id]/clone failed:", err);
    return NextResponse.json({ error: "Failed to clone build" }, { status: 500 });
  }
}
