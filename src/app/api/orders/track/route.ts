import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { orderId, phone } = await req.json();
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const { data: order, error } = await supabase
      .from("orders")
      .select(
        "id, order_number, status, shipping_address, city, pincode, total_inr, created_at, order_items(product_name, size, color, quantity, unit_price_inr)"
      )
      .eq("order_number", String(orderId).trim().toUpperCase())
      .eq("customer_phone", String(phone).trim())
      .single();

    if (error || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
