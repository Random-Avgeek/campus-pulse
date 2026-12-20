import { Participant } from "./types";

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