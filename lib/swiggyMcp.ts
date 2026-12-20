import { MockRestaurant, Pulse } from "./types";

const SWIGGY_FOOD_MCP = "https://mcp.swiggy.com/food";
const SWIGGY_DINEOUT_MCP = "https://mcp.swiggy.com/dineout";

// Pre-seeded realistic local restaurants for instant demo & fallback
export const MOCK_RESTAURANTS: MockRestaurant[] = [
  {
    id: "res_1",
    name: "Punjabi Zaika Dhaba",
    cuisine: "North Indian",
    rating: 4.3,
    deliveryTime: "28 mins",
    avgCostForOne: 170,
    supportsDineout: true,
    dineoutSlots: ["8:00 PM", "8:30 PM", "9:00 PM"],
    menu: [
      { id: "m1", name: "Paneer Butter Masala + 3 Roti", price: 165, veg: true },
      { id: "m2", name: "Dal Makhani Mini Thali", price: 145, veg: true },
      { id: "m3", name: "Butter Chicken Combo", price: 195, veg: false },
    ],
  },
  {
    id: "res_2",
    name: "Oven Craft Pizza",
    cuisine: "Pizza & Fast Food",
    rating: 4.2,
    deliveryTime: "25 mins",
    avgCostForOne: 185,
    supportsDineout: false,
    menu: [
      { id: "m4", name: "Margherita Medium", price: 179, veg: true },
      { id: "m5", name: "Farmhouse Slice Combo", price: 160, veg: true },
      { id: "m6", name: "Pepperoni Melt Box", price: 210, veg: false },
    ],
  },
  {
    id: "res_3",
    name: "Bhopal Biryani House",
    cuisine: "Biryani",
    rating: 4.4,
    deliveryTime: "30 mins",
    avgCostForOne: 180,
    supportsDineout: true,
    dineoutSlots: ["7:30 PM", "8:30 PM", "9:30 PM"],
    menu: [
      { id: "m7", name: "Hyderabadi Veg Dum Biryani", price: 155, veg: true },
      { id: "m8", name: "Chicken Dum Biryani (Regular)", price: 185, veg: false },
    ],
  },
];

// Live MCP JSON-RPC helper (activates only if SWIGGY_MCP_TOKEN is set)
async function callSwiggyMcp(endpoint: string, toolName: string, args: Record<string, unknown>) {
  const token = process.env.NEXT_PUBLIC_SWIGGY_MCP_TOKEN;
  if (!token) return null;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now(),
        method: "tools/call",
        params: { name: toolName, arguments: args },
      }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchGooglePlacesAsRestaurants(
  cuisine: string,
  location?: string
): Promise<MockRestaurant[] | null> {
  try {
    const loc = location?.trim() || "Kothri Kalan, Sehore";
    const res = await fetch(
      `/api/places?cuisine=${encodeURIComponent(cuisine)}&location=${encodeURIComponent(loc)}`
    );
    const { places } = await res.json();
    if (!places || places.length === 0) return null;

    return places.map(
      (
        p: {
          id: string;
          displayName?: { text: string };
          rating?: number;
          location?: { latitude: number; longitude: number };
        },
        idx: number
      ) => {
        const template = MOCK_RESTAURANTS[idx % MOCK_RESTAURANTS.length];
        return {
          ...template,
          id: p.id || `gplace_${idx}`,
          name: p.displayName?.text || template.name,
          cuisine: cuisine === "Any" ? template.cuisine : cuisine,
          rating: p.rating || 4.2,
          lat: p.location?.latitude,
          lng: p.location?.longitude,
          supportsDineout: true,
          dineoutSlots: ["7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM"],
        };
      }
    );
  } catch {
    return null;
  }
}

export async function search_restaurants(cuisine: string, maxBudget: number, location?: string) {
  const live = await callSwiggyMcp(SWIGGY_FOOD_MCP, "search_restaurants", { query: cuisine });
  if (live?.result) return { source: "live-mcp" as const, data: live.result };

  const realPlaces = await fetchGooglePlacesAsRestaurants(cuisine, location);
  if (realPlaces) return { source: "simulated-mcp" as const, data: realPlaces };

  const matches = MOCK_RESTAURANTS.filter(
    (r) =>
      (cuisine === "Any" || r.cuisine.toLowerCase().includes(cuisine.toLowerCase())) &&
      r.avgCostForOne <= maxBudget + 40
  );
  return {
    source: "simulated-mcp" as const,
    data: matches.length ? matches : MOCK_RESTAURANTS,
  };
}

export async function search_restaurants_dineout(cuisine: string, location?: string) {
  const live = await callSwiggyMcp(SWIGGY_DINEOUT_MCP, "search_restaurants_dineout", { query: cuisine });
  if (live?.result) return { source: "live-mcp" as const, data: live.result };

  const realPlaces = await fetchGooglePlacesAsRestaurants(cuisine, location);
  if (realPlaces) return { source: "simulated-mcp" as const, data: realPlaces.slice(0, 3) };

  return {
    source: "simulated-mcp" as const,
    data: MOCK_RESTAURANTS.filter((r) => r.supportsDineout),
  };
}

export const CUISINE_OPTIONS = [
  "North Indian",
  "South Indian",
  "Pizza & Fast Food",
  "Biryani",
  "Chinese & Momos",
  "Street Food & Chaat",
  "Cafe & Desserts",
  "Healthy & Bowls",
];

export const SEED_PULSES: Pulse[] = [
  {
    id: "vitb-friday-dinner",
    title: "Friday Hostel Dinner Pulse",
    community: "VIT Bhopal, Kothri Kalan",
    mode: "both",
    targetBudget: 180,
    timeWindow: "8:00–9:00 PM",
    status: "open",
    participants: [
      { id: "p1", name: "Rohan", hostel: "Block B", cuisine: "North Indian", dietary: "veg", budget: 170, timeSlot: "8:00–9:00 PM" },
      { id: "p2", name: "Aarav", hostel: "Block B", cuisine: "North Indian", dietary: "non-veg", budget: 200, timeSlot: "8:00–9:00 PM" },
      { id: "p3", name: "Sneha", hostel: "Block A", cuisine: "Chinese & Momos", dietary: "veg", budget: 160, timeSlot: "8:00–9:00 PM" },
      { id: "p4", name: "Kabir", hostel: "Block B", cuisine: "Pizza & Fast Food", dietary: "veg", budget: 180, timeSlot: "8:00–9:00 PM" },
      { id: "p5", name: "Meera", hostel: "Block A", cuisine: "Biryani", dietary: "non-veg", budget: 210, timeSlot: "8:00–9:00 PM" },
      { id: "p6", name: "Dev", hostel: "Block C", cuisine: "North Indian", dietary: "non-veg", budget: 190, timeSlot: "8:00–9:00 PM" },
    ],
  },
  {
    id: "vitb-hackathon-midnight",
    title: "Hackathon Late-Night Cravings",
    community: "VIT Bhopal, Kothri Kalan",
    mode: "delivery",
    targetBudget: 160,
    timeWindow: "11:00 PM–12:00 AM",
    status: "open",
    participants: [
      { id: "v2-1", name: "Ishaan", hostel: "Block C", cuisine: "Pizza & Fast Food", dietary: "veg", budget: 180, timeSlot: "11:00 PM" },
      { id: "v2-2", name: "Tanvi", hostel: "Girls Hostel 1", cuisine: "Chinese & Momos", dietary: "veg", budget: 150, timeSlot: "11:00 PM" },
      { id: "v2-3", name: "Yash", hostel: "Block B", cuisine: "Pizza & Fast Food", dietary: "non-veg", budget: 190, timeSlot: "11:00 PM" },
    ],
  },
  {
    id: "vitb-sunday-brunch",
    title: "Sunday Highway Dhaba Dine-Out",
    community: "VIT Bhopal, Kothri Kalan",
    mode: "dineout",
    targetBudget: 250,
    timeWindow: "1:00–2:30 PM",
    status: "open",
    participants: [
      { id: "v3-1", name: "Ananya", hostel: "Girls Hostel 2", cuisine: "North Indian", dietary: "veg", budget: 240, timeSlot: "1:00 PM" },
      { id: "v3-2", name: "Siddharth", hostel: "Block A", cuisine: "Biryani", dietary: "non-veg", budget: 260, timeSlot: "1:00 PM" },
    ],
  },
  {
    id: "manit-bhopal-evening",
    title: "Hostel 7 Evening Chaat & Momos",
    community: "MANIT Bhopal",
    mode: "delivery",
    targetBudget: 150,
    timeWindow: "6:30–7:30 PM",
    status: "open",
    participants: [
      { id: "m1", name: "Pranav", hostel: "Hostel 7", cuisine: "Street Food & Chaat", dietary: "veg", budget: 140, timeSlot: "6:30 PM" },
      { id: "m2", name: "Riya", hostel: "Hostel 12", cuisine: "Chinese & Momos", dietary: "veg", budget: 160, timeSlot: "6:30 PM" },
    ],
  },
  {
    id: "iit-indore-dinner",
    title: "Simrol Campus Biryani Run",
    community: "IIT Indore, Simrol",
    mode: "delivery",
    targetBudget: 220,
    timeWindow: "8:30–9:30 PM",
    status: "open",
    participants: [
      { id: "i1", name: "Karan", hostel: "APJ Hall", cuisine: "Biryani", dietary: "non-veg", budget: 230, timeSlot: "8:30 PM" },
      { id: "i2", name: "Neha", hostel: "Devi Ahilya Hall", cuisine: "North Indian", dietary: "veg", budget: 200, timeSlot: "8:30 PM" },
    ],
  },
  {
    id: "vit-vellore-dineout",
    title: "Q-Block Post-CAT Dinner",
    community: "VIT Vellore",
    mode: "both",
    targetBudget: 220,
    timeWindow: "7:30–8:30 PM",
    status: "open",
    participants: [
      { id: "vv1", name: "Arjun", hostel: "Q-Block", cuisine: "South Indian", dietary: "veg", budget: 180, timeSlot: "7:30 PM" },
      { id: "vv2", name: "Divya", hostel: "LH-E", cuisine: "Biryani", dietary: "non-veg", budget: 240, timeSlot: "7:30 PM" },
    ],
  },
  {
    id: "srm-ktr-snacks",
    title: "Potheri Cafe & Waffles Hangout",
    community: "SRM Kattankulathur, Chennai",
    mode: "dineout",
    targetBudget: 200,
    timeWindow: "5:30–7:00 PM",
    status: "open",
    participants: [
      { id: "s1", name: "Vikram", hostel: "Kaari", cuisine: "Cafe & Desserts", dietary: "veg", budget: 210, timeSlot: "5:30 PM" },
      { id: "s2", name: "Shruti", hostel: "M-Block", cuisine: "South Indian", dietary: "veg", budget: 170, timeSlot: "5:30 PM" },
    ],
  },
  {
    id: "muj-jaipur-dinner",
    title: "GHS Block B2 Pizza Night",
    community: "Manipal University Jaipur",
    mode: "delivery",
    targetBudget: 240,
    timeWindow: "9:00–10:00 PM",
    status: "open",
    participants: [
      { id: "mj1", name: "Aryan", hostel: "B2", cuisine: "Pizza & Fast Food", dietary: "non-veg", budget: 260, timeSlot: "9:00 PM" },
      { id: "mj2", name: "Simran", hostel: "G4", cuisine: "Healthy & Bowls", dietary: "veg", budget: 230, timeSlot: "9:00 PM" },
    ],
  },
  {
    id: "iiit-jabalpur-feast",
    title: "Hall 4 North Indian Feast",
    community: "IIITDM Jabalpur",
    mode: "both",
    targetBudget: 190,
    timeWindow: "8:00–9:00 PM",
    status: "open",
    participants: [
      { id: "j1", name: "Harsh", hostel: "Hall 4", cuisine: "North Indian", dietary: "veg", budget: 185, timeSlot: "8:00 PM" },
      { id: "j2", name: "Pooja", hostel: "Hall 1", cuisine: "Chinese & Momos", dietary: "veg", budget: 195, timeSlot: "8:00 PM" },
    ],
  },
  {
    id: "iit-delhi-hauzkhas",
    title: "Nilgiri Hostel Hauz Khas Dine-Out",
    community: "IIT Delhi, Hauz Khas",
    mode: "dineout",
    targetBudget: 320,
    timeWindow: "8:00–9:30 PM",
    status: "open",
    participants: [
      { id: "d1", name: "Raghav", hostel: "Nilgiri", cuisine: "North Indian", dietary: "non-veg", budget: 350, timeSlot: "8:00 PM" },
      { id: "d2", name: "Aditi", hostel: "Himadri", cuisine: "Cafe & Desserts", dietary: "veg", budget: 300, timeSlot: "8:00 PM" },
    ],
  },
];

export const DEMO_PULSE: Pulse = SEED_PULSES[0];