import fs from "fs";
import path from "path";

export interface SearchedLocation {
  location: string;
  cuisine: string;
  resultCount: number;
  lastSearchedAt: string;
}

const DB_PATH = path.join(process.cwd(), "data", "searched_locations.json");

export function getSearchedLocations(): SearchedLocation[] {
  if (!fs.existsSync(DB_PATH)) return [];
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

export function saveSearchedLocation(entry: SearchedLocation) {
  // Production swap: replace this block with supabase.from("searched_locations").upsert(entry)
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const existing = getSearchedLocations().filter(
    (x) => x.location.toLowerCase() !== entry.location.toLowerCase()
  );
  existing.unshift(entry);
  fs.writeFileSync(DB_PATH, JSON.stringify(existing.slice(0, 50), null, 2));
}