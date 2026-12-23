import { Search } from "lucide-react";
import { cedis } from "@/lib/format";
import { MAKES, PRICES } from "@/lib/types";

export function QuickSearch({ makes }: { makes: string[] }) {
  const all = [...new Set([...MAKES, ...makes])].sort();
  return (
    <form action="/cars" className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 shadow-[0_18px_48px_rgb(6_20_27/0.16)] lg:grid-cols-4 lg:items-end lg:p-5">
      <label className="field">Make
        <select name="make" className="input"><option value="">Any make</option>{all.map((m) => <option key={m}>{m}</option>)}</select>
      </label>
      <label className="field order-3 col-span-2 lg:order-none lg:col-span-1">Model
        <input name="q" className="input" placeholder="Corolla, CR-V, Hilux" maxLength={60} enterKeyHint="search" />
      </label>
      <label className="field">Maximum price
        <select name="maxPrice" className="input"><option value="">Any price</option>{PRICES.map((p) => <option key={p} value={p}>{cedis(p)}</option>)}</select>
      </label>
      <button className="btn btn-ink order-4 col-span-2 lg:order-none lg:col-span-1"><Search size={19} /> Search cars</button>
    </form>
  );
}
