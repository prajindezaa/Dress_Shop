import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and keys to .env.",
        },
        { status: 503 }
      );
    }

    const { data, error } = await supabase.rpc("place_order", {
      p_customer_name: body.name,
      p_customer_phone: body.phone,
      p_customer_email: body.email,
      p_shipping_address: body.address,
      p_city: body.city,
      p_pincode: body.pincode,
      p_payment_method: body.paymentMethod ?? "cod",
      p_items: body.items ?? [],
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid order request." },
      { status: 400 }
    );
  }
}
