import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrderFromCart, listOrders } from "@/lib/db";

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Enter full name").max(80),
  customerEmail: z.string().email("Enter a valid email"),
  customerPhone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"),
  addressLine: z.string().min(5, "Enter street address").max(200),
  city: z.string().min(2, "Enter city").max(60),
  state: z.string().min(2, "Select state").max(60),
  pincode: z.string().regex(/^\d{6}$/, "Enter a 6-digit Indian PIN code"),
  paymentMethod: z.enum(["UPI (Demo)", "Card (Demo)", "Net Banking (Demo)", "Cash on Delivery (Demo)"]),
});

export async function GET() {
  try {
    return NextResponse.json({ orders: await listOrders() });
  } catch (err) {
    console.error("GET /api/orders failed:", err);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fix the highlighted checkout fields.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const order = await createOrderFromCart(parsed.data);
    if (!order) {
      return NextResponse.json(
        { error: "Your cart is empty. Add components or a build first." },
        { status: 400 }
      );
    }
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders failed:", err);
    return NextResponse.json({ error: "Failed to place demo order" }, { status: 500 });
  }
}
