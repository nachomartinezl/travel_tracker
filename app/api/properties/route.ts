import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  const supabase = createClient(cookies());
  const { searchParams } = new URL(request.url);

  const query = (searchParams.get("query") ?? "").trim();
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10) || 20, 50);

  let q = supabase
    .from("properties")
    .select("id,name,city,country_code,property_type,maps_url,notes,updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (query) q = q.or(`name.ilike.%${query}%,city.ilike.%${query}%`);

  const { data, error } = await q;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
