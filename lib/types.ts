export const BODY_TYPES = ["Saloon", "SUV", "Pickup", "Hatchback", "Coupe", "Van", "Bus", "Truck"] as const;
export const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"] as const;
export const TRANSMISSIONS = ["Automatic", "Manual"] as const;
export const CONDITIONS = ["Brand new", "Foreign used", "Ghana used"] as const;
export const STATUSES = ["Available", "Reserved", "Sold"] as const;
export type Status = (typeof STATUSES)[number];

export type Car = {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number;
  body: string;
  condition: string;
  fuel: string;
  transmission: string;
  mileage: number | null;
  colour: string;
  engine: string;
  description: string;
  photos: string[];
  status: Status;
  featured: boolean;
  views: number;
  boosted_until: string | null;
  created_at: string;
};
export type CarInput = Omit<Car, "id" | "slug" | "created_at" | "views" | "boosted_until">;

export type Settings = {
  phone: string;
  whatsapp: string;
  logo_url: string | null;
  address: string;
  hours: string;
  map_url: string;
  promise_title: string;
  promise_text: string;
};

export type MissedSearch = {
  key: string;
  label: string;
  max_price: number | null;
  times: number;
  last_searched: string;
};
export type CarRequest = {
  id: string;
  name: string;
  phone: string;
  wanted: string;
  contacted: boolean;
  created_at: string;
};

export type Filters = {
  q?: string;
  make?: string;
  body?: string;
  condition?: string;
  fuel?: string;
  transmission?: string;
  minYear?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
};

/** Shown in the search box even when none are in stock, so missed searches get recorded. */
export const MAKES = ["Audi", "BMW", "Chevrolet", "Ford", "Honda", "Hyundai", "Isuzu", "Jeep", "Kia", "Land Rover", "Lexus", "Mazda", "Mercedes-Benz", "Mitsubishi", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "Suzuki", "Tesla", "Toyota", "Volkswagen", "Volvo"];
export const PRICES = [100000, 150000, 200000, 300000, 400000, 500000, 750000, 1000000, 1500000];
