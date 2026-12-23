import type { Metadata } from "next";
import Link from "next/link";
import { CarGrid } from "@/components/CarGrid";
import { Filters } from "@/components/Filters";
import { NoResults } from "@/components/NoResults";
import { getCars, getSettings } from "@/lib/data";
import { describeSearch, parseFilters } from "@/lib/format";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Cars for sale", alternates: { canonical: "/cars" } };
const PAGE = 12;

export default async function CarsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const f = parseFilters(raw);
  const [cars, settings, base] = await Promise.all([getCars(f), getSettings(), siteUrl()]);
  const label = describeSearch(f);
  const query = Object.fromEntries(Object.entries(f).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
  const show = Math.max(PAGE, Math.min(cars.length, Number(raw.show) || PAGE));
  const id = JSON.stringify(f);
  return (
    <div className="min-h-[80vh] bg-fog">
      <div className="shell py-8 lg:py-14">
        <h1 className="wide text-3xl lg:text-5xl">Cars for sale</h1>
        <p className="mb-6 mt-2 text-lg text-slate lg:mb-9" role="status">{cars.length === 1 ? "1 car" : `${cars.length} cars`}{label && `, ${label}`}</p>
        <div className="grid items-start gap-6 lg:grid-cols-[17rem_1fr] lg:gap-8">
          <Filters key={"f" + id} f={f} makes={cars.map((c) => c.make)} year={new Date().getFullYear() + 1} />
          {cars.length ? (
            <div>
              <CarGrid key={"c" + id} cars={cars.slice(0, show)} contact={{ whatsapp: settings.whatsapp, base }} columns={3} />
              {cars.length > show && (
                <div className="mt-8 grid justify-items-center gap-3">
                  <p className="text-slate">Showing {show} of {cars.length}</p>
                  <Link href={`/cars?${new URLSearchParams({ ...query, show: String(show + PAGE) })}`} scroll={false} rel="nofollow" className="btn btn-ink">Load more cars</Link>
                </div>
              )}
            </div>
          ) : label ? <NoResults label={label} query={query} whatsapp={settings.whatsapp} /> : <p className="text-lg">No cars are listed yet. Check back soon.</p>}
        </div>
      </div>
    </div>
  );
}
