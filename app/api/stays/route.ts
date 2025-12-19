import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

type PropertyInput = {
  name: string;
  city: string;
  country_code: string;
  property_type?: string | null;
  maps_url?: string | null;
  notes?: string | null;
};

type Body =
  | {
      property_id: string;
      stay: {
        check_in: string;
        check_out: string;
        status?:
          | "confirmed"
          | "planned"
          | "in_progress"
          | "completed"
          | "cancelled";
        notes?: string | null;
      };
    }
  | {
      property: PropertyInput;
      stay: {
        check_in: string;
        check_out: string;
        status?:
          | "confirmed"
          | "planned"
          | "in_progress"
          | "completed"
          | "cancelled";
        notes?: string | null;
      };
    };

export async function GET() {
  const supabase = createClient(cookies());

  const { data, error } = await supabase
    .from("v_stays_enriched")
    .select("*")
    .order("start_date", { ascending: false });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const supabase = createClient(cookies());
  const body = (await req.json()) as Body;

  const stay = body.stay;
  if (!stay?.check_in || !stay?.check_out) {
    return NextResponse.json(
      { error: "stay.check_in and stay.check_out are required" },
      { status: 400 }
    );
  }
  if (stay.check_out <= stay.check_in) {
    return NextResponse.json(
      { error: "check_out must be after check_in" },
      { status: 400 }
    );
  }

  let property_id: string | undefined =
    "property_id" in body ? body.property_id?.trim() : undefined;

  // If no property_id, resolve/create property from fields
  if (!property_id) {
    const p = "property" in body ? body.property : undefined;
    if (!p) {
      return NextResponse.json(
        { error: "Provide property_id or property fields" },
        { status: 400 }
      );
    }

    const name = p.name.trim();
    const city = p.city.trim();
    const country_code = p.country_code.trim().toUpperCase();

    if (!name || !city || !country_code) {
      return NextResponse.json(
        {
          error:
            "property.name, property.city, property.country_code are required",
        },
        { status: 400 }
      );
    }

    // Find existing (case-insensitive name, exact city/country)
    const { data: existing, error: findErr } = await supabase
      .from("properties")
      .select("id")
      .ilike("name", name)
      .eq("city", city)
      .eq("country_code", country_code)
      .limit(1);

    if (findErr)
      return NextResponse.json({ error: findErr.message }, { status: 500 });

    property_id = existing?.[0]?.id;

    // Create if missing
    if (!property_id) {
      const { data: created, error: createPropErr } = await supabase
        .from("properties")
        .insert({
          name,
          city,
          country_code,
          property_type: p.property_type ?? "other",
          maps_url: p.maps_url ?? null,
          notes: p.notes ?? null,
        })
        .select("id")
        .single();

      if (createPropErr)
        return NextResponse.json(
          { error: createPropErr.message },
          { status: 500 }
        );
      property_id = created.id;
    }
  }

  const { data: newStay, error: stayErr } = await supabase
    .from("stays")
    .insert({
      property_id,
      check_in: stay.check_in,
      check_out: stay.check_out,
      status: stay.status ?? "confirmed",
      notes: stay.notes ?? null,
    })
    .select("*")
    .single();

  if (stayErr)
    return NextResponse.json({ error: stayErr.message }, { status: 500 });
  return NextResponse.json({ data: newStay }, { status: 201 });
}
