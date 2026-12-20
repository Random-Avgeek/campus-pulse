export type MealMode = "delivery" | "dineout" | "both";
export type DietaryType = "veg" | "non-veg" | "any";

export interface Participant {
  id: string;
  name: string;
  hostel: string;
  cuisine: string;
  dietary: DietaryType;
  budget: number;
  timeSlot: string;
}

export interface Pulse {
  id: string;
  title: string;
  community: string;
  mode: MealMode;
  targetBudget: number;
  timeWindow: string;
  participants: Participant[];
  status: "open" | "confirmed";
}

export interface MockMenuItem {
  id: string;
  name: string;
  price: number;
  veg: boolean;
}

export interface MockRestaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  avgCostForOne: number;
  supportsDineout: boolean;
  dineoutSlots?: string[];
  menu: MockMenuItem[];
  lat?: number;
  lng?: number;
}