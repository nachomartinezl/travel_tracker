import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/client";

export async function GET() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("destinations_plan")
    .select("*")
    .in("status", ["planned", "confirmed"])
    .order("start_date", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const supabase = createClient();
  const body = await req.json();

  const { data, error } = await supabase
    .from("destinations_plan")
    .insert({
      city: body.city?.trim(),
      country_code: body.country_code,
      start_date: body.start_date,
      end_date: body.end_date,
      status: "planned",
      transportation: body.transportation ?? null,
      notes: body.notes ?? null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
