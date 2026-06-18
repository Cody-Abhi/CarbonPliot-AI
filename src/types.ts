export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  streak: number;
  points: number;
  joinedDate: string;
  monthlyFootprintTarget: number; // in kg CO2
  archetypeId?: string; // e.g. eco-explorer, green-gastronomist, grid-sentinel
  role?: 'admin' | 'user';
}

export type EmissionCategory = 'transportation' | 'food' | 'energy' | 'shopping';

export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  category: EmissionCategory;
  description: string;
  amount: number; // numerical measure (km, kWh, days, dollars)
  carbonEmission: number; // in kg CO2
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: EmissionCategory;
  xpReward: number;
  pointsReward: number;
  completed: boolean;
  targetAmount: number;
  currentAmount: number;
  unit: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface SimulationResult {
  title: string;
  monthlyReduction: number; // kg CO2
  annualReduction: number; // kg CO2
  costSavings: number; // USD
  treesEquivalent: number; // count of trees
  carKmsSaved: number; // km offset
  aiInterpretation: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  category: EmissionCategory | 'social' | 'master';
}

export const CARBON_FACTORS = {
  transportation: {
    car_petrol: 0.22, // kg CO2 per km
    car_electric: 0.05,
    bus: 0.06,
    metro: 0.03,
    flight: 0.18,
  },
  food: {
    vegan: 1.5, // kg CO2 per day
    vegetarian: 2.8,
    mixed: 4.8,
    meat_heavy: 8.2,
  },
  energy: {
    electricity_kwh: 0.48, // kg CO2 per kWh
    lpg_kg: 2.9, // kg CO2 per kg
    appliances_hr: 0.35, // kg CO2 per hour of major appliance
  },
  shopping: {
    fashion_item: 18.0, // kg CO2 per item
    electronics: 110.0, // kg CO2 per item
    general_usd: 0.12, // kg CO2 per USD spent
  },
};
