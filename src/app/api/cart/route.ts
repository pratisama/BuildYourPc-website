import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addToCart, clearCart, getCart } from "@/lib/db";

const addSchema = z.object({
  itemType: z.enum(["component", "build"]),
  productId: z.string().optional(),
  listingId: z.string().optional(),
  buildId: z.string().optional(),
  quantity: z.number().int().min(1).max(10).optional(),
});

export async function GET() {
  try {
    return NextResponse.json(await getCart());
  } catch (err) {
    console.error("GET /api/cart failed:", err);
    return NextResponse.json({ error: "Failed to load cart" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = addSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart item", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const cart = await addToCart(parsed.data);
    return NextResponse.json(cart);
  } catch (err) {
    console.error("POST /api/cart failed:", err);
    return NextResponse.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}

export async function DELETE() {
  return NextResponse.json(await clearCart());
}
