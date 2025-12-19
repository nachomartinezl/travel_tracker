import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/client";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = createClient();
  const patch = await req.json();
  const { id } = await params;

  const { data, error } = await supabase
    .from("destinations_plan")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
