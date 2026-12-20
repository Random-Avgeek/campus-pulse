import { NextRequest, NextResponse } from "next/server";
import { saveSearchedLocation } from "@/lib/locationDb";

export async function GET(req: NextRequest) {
  const apiKey = process.env.VIT_GOOGLE_MAPS_API_KEY;
  const cuisine = req.nextUrl.searchParams.get("cuisine") || "Any";
  const location = req.nextUrl.searchParams.get("location")?.trim() || "Kothri Kalan, Sehore";

  if (!apiKey) return NextResponse.json({ places: [], error: "Missing API key" });

  try {
    const textQuery =
      cuisine === "Any" ? `restaurants in ${location}` : `${cuisine} restaurants in ${location}`;

    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.rating,places.formattedAddress,places.location",
      },
      body: JSON.stringify({ textQuery, maxResultCount: 12 }),
    });

    if (!res.ok) return NextResponse.json({ places: [], error: `Places API ${res.status}` });

    const data = await res.json();
    const places = data.places || [];

    saveSearchedLocation({
      location,
      cuisine,
      resultCount: places.length,
      lastSearchedAt: new Date().toISOString(),
    });

    return NextResponse.json({ places });
  } catch {
    return NextResponse.json({ places: [], error: "Network error" });
  }
}