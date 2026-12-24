import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { removeCartItem, updateCartItemQty } from "@/lib/db";

const patchSchema = z.object({
  quantity: z.number().int().min(0).max(10),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  }
  return NextResponse.json(await updateCartItemQty(id, parsed.data.quantity));
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return NextResponse.json(await removeCartItem(id));
}
