import { NextRequest, NextResponse } from "next/server";
import { advanceOrderStatus } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = await advanceOrderStatus(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}
