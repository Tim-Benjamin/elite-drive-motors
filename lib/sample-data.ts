import type { Car, CarRequest, MissedSearch, Settings } from "./types";

// Sample cars, shown only until Supabase is connected. Picture credits: public/cars/CREDITS.txt
type Row = [model: string, year: number, price: number, condition: string, fuel: string, gearbox: string, km: number | null, colour: string, photos: string, featured: boolean, views: number];
const rows: Row[] = [
  ["GT Blue", 2021, 540000, "Foreign used", "Petrol", "Automatic", 33000, "Blue", "hero1 g1 g2 g3 g4 g5", true, 214],
  ["GT Silver", 2022, 615000, "Foreign used", "Petrol", "Automatic", 18000, "Silver", "hero2 c6", true, 131],
  ["GT Red", 2020, 498000, "Foreign used", "Petrol", "Automatic", 44000, "Red", "hero3 c4", true, 176],
  ["GT White", 2021, 530000, "Foreign used", "Petrol", "Automatic", 36000, "White", "c1", false, 88],
  ["GT Navy", 2020, 465000, "Foreign used", "Petrol", "Automatic", 38500, "Navy", "c2", false, 57],
  ["GT Grey", 2022, 520000, "Foreign used", "Hybrid", "Automatic", 29000, "Grey", "c3", false, 42],
  ["GT Black", 2018, 298000, "Ghana used", "Petrol", "Manual", 78000, "Black", "c5", false, 95],
  ["GT Electric", 2024, 785000, "Brand new", "Electric", "Automatic", null, "White", "c6", false, 1],
];
const ago = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();

export const sampleCars = (): Car[] =>
  rows.map((r, i) => ({
    id: `sample-${i + 1}`, slug: `sample-${r[0]}-${r[1]}`.toLowerCase().replace(/\s/g, "-"),
    make: "Sample", model: r[0], year: r[1], price: r[2], body: "Coupe", condition: r[3], fuel: r[4], transmission: r[5],
    mileage: r[6], colour: r[7], engine: r[4] === "Electric" ? "" : "2.0L turbo", photos: r[8].split(" ").map((p) => `/cars/${p}.jpg`),
    description: "This is a sample listing. Your own cars, photos and descriptions replace it once Supabase is connected.",
    status: i === 5 ? "Reserved" : "Available", featured: r[9], views: r[10],
    boosted_until: i === 6 ? new Date(Date.now() + 5 * 86_400_000).toISOString() : null, created_at: ago(i * 20 + 2),
  }));
export const sampleWeek = (): Record<string, number> => ({ "sample-1": 61, "sample-3": 48, "sample-7": 39, "sample-2": 22, "sample-4": 14, "sample-5": 6 });
export const sampleSettings = (): Settings => ({
  phone: "0554528235", whatsapp: "0554528235", logo_url: null, address: "", hours: "", map_url: "", promise_title: "", promise_text: "",
});
export const sampleMisses = (): MissedSearch[] => [
  { key: "toyota tacoma", label: "Toyota Tacoma", max_price: 400000, times: 7, last_searched: ago(1) },
  { key: "tesla model 3", label: "Tesla Model 3", max_price: null, times: 4, last_searched: ago(9) },
  { key: "kia picanto", label: "Kia Picanto", max_price: 100000, times: 2, last_searched: ago(30) },
];
export const sampleRequests = (): CarRequest[] => [
  { id: "r1", name: "Sample buyer", phone: "0200000000", wanted: "Toyota Tacoma, 2020 or newer", contacted: false, created_at: ago(1) },
];
