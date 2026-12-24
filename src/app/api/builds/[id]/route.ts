import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  clearBuildItems,
  createEmptyDraftSnapshot,
  getBuildById,
  getOrCreateDraftBuild,
  removeBuildItem,
  setBuildItem,
  updateBuildItemById,
  updateBuildMeta,
} from "@/lib/db";

const patchBuildSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("meta"),
    name: z.string().min(2).max(80).optional(),
    description: z.string().max(400).optional(),
    purpose: z.string().max(60).optional(),
  }),
  z.object({
    action: z.literal("set_item"),
    productId: z.string().min(1),
    listingId: z.string().optional(),
    quantity: z.number().int().min(1).max(8).optional(),
    replaceExisting: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("update_item"),
    itemId: z.string().min(1),
    listingId: z.string().optional(),
    quantity: z.number().int().min(1).max(8).optional(),
  }),
  z.object({
    action: z.literal("remove_item"),
    itemId: z.string().min(1),
  }),
  z.object({
    action: z.literal("clear"),
  }),
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const build =
    id === "bld-active-draft"
      ? (await getBuildById(id)) ?? createEmptyDraftSnapshot()
      : await getBuildById(id);
  if (!build) {
    return NextResponse.json({ error: "Build not found" }, { status: 404 });
  }
  return NextResponse.json({ build });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchBuildSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (id === "bld-active-draft") await getOrCreateDraftBuild(id);
    let build = null;
    if (data.action === "meta") {
      build = await updateBuildMeta(id, data);
    } else if (data.action === "set_item") {
      build = await setBuildItem({ buildId: id, ...data });
    } else if (data.action === "update_item") {
      build = await updateBuildItemById(id, data.itemId, {
        listingId: data.listingId,
        quantity: data.quantity,
      });
    } else if (data.action === "remove_item") {
      build = await removeBuildItem(id, data.itemId);
    } else if (data.action === "clear") {
      build = await clearBuildItems(id);
    }

    if (!build) {
      return NextResponse.json({ error: "Build or item not found" }, { status: 404 });
    }
    return NextResponse.json({ build });
  } catch (err) {
    console.error("PATCH /api/builds/[id] failed:", err);
    return NextResponse.json({ error: "Failed to update build" }, { status: 500 });
  }
}
