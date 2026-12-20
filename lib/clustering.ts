import { MockRestaurant, Participant } from "./types";

export interface PreferenceCluster {
  cuisine: string;
  count: number;
  vegCount: number;
  nonVegCount: number;
  medianBudget: number;
  estimatedTotal: number;
  exceedsSwiggyCartCap: boolean; // Respects Swiggy Food MCP ₹1,000 cap
  recommendedCarts: number;
}

export interface GroupMatchResult {
  score: number;
  budgetFitCount: number;
  vegSafe: boolean;
  summary: string;
}

export interface SplitCart {
  cartNumber: number;
  subtotal: number;
  items: { participantName: string; itemName: string; price: number; veg: boolean }[];
}

export function clusterParticipants(participants: Participant[]): PreferenceCluster[] {
  const groups: Record<string, Participant[]> = {};

  for (const p of participants) {
    if (!groups[p.cuisine]) groups[p.cuisine] = [];
    groups[p.cuisine].push(p);
  }

  return Object.entries(groups)
    .map(([cuisine, members]) => {
      const budgets = members.map((m) => m.budget).sort((a, b) => a - b);
      const mid = Math.floor(budgets.length / 2);
      const medianBudget =
        budgets.length % 2 !== 0 ? budgets[mid] : Math.round((budgets[mid - 1] + budgets[mid]) / 2);
      const estimatedTotal = medianBudget * members.length;

      return {
        cuisine,
        count: members.length,
        vegCount: members.filter((m) => m.dietary === "veg").length,
        nonVegCount: members.filter((m) => m.dietary === "non-veg").length,
        medianBudget,
        estimatedTotal,
        exceedsSwiggyCartCap: estimatedTotal > 1000,
        recommendedCarts: Math.max(1, Math.ceil(estimatedTotal / 1000)),
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function scoreRestaurantForGroup(
  restaurant: MockRestaurant,
  participants: Participant[]
): GroupMatchResult {
  if (participants.length === 0) {
    return { score: 85, budgetFitCount: 0, vegSafe: true, summary: "Ready for group preferences" };
  }

  const budgetFitCount = participants.filter((p) => p.budget >= restaurant.avgCostForOne).length;
  const hasVegUsers = participants.some((p) => p.dietary === "veg");
  const hasVegItems = restaurant.menu.some((m) => m.veg);
  const vegSafe = !hasVegUsers || hasVegItems;
  const cuisineHits = participants.filter(
    (p) => p.cuisine.toLowerCase() === restaurant.cuisine.toLowerCase()
  ).length;

  const budgetScore = (budgetFitCount / participants.length) * 50;
  const cuisineScore = (cuisineHits / participants.length) * 30;
  const dietScore = vegSafe ? 20 : 0;
  const score = Math.min(99, Math.round(budgetScore + cuisineScore + dietScore));

  return {
    score,
    budgetFitCount,
    vegSafe,
    summary: `Fits ${budgetFitCount}/${participants.length} budgets · ${vegSafe ? "Veg-safe" : "Limited veg"}`,
  };
}

export function buildSplitCarts(
  restaurant: MockRestaurant,
  participants: Participant[],
  cartCap = 1000
): SplitCart[] {
  const carts: SplitCart[] = [];
  let currentCart: SplitCart = { cartNumber: 1, subtotal: 0, items: [] };

  for (const p of participants) {
    const eligible =
      p.dietary === "veg"
        ? restaurant.menu.filter((m) => m.veg)
        : restaurant.menu;
    const pool = eligible.length ? eligible : restaurant.menu;

    // Pick item closest to participant's budget
    const chosen = pool.reduce((best, item) =>
      Math.abs(item.price - p.budget) < Math.abs(best.price - p.budget) ? item : best
    );

    if (currentCart.subtotal + chosen.price > cartCap && currentCart.items.length > 0) {
      carts.push(currentCart);
      currentCart = { cartNumber: carts.length + 1, subtotal: 0, items: [] };
    }

    currentCart.items.push({
      participantName: p.name,
      itemName: chosen.name,
      price: chosen.price,
      veg: chosen.veg,
    });
    currentCart.subtotal += chosen.price;
  }

  if (currentCart.items.length > 0) carts.push(currentCart);
  return carts;
}