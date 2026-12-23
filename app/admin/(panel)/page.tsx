import Link from "next/link";
import { Plus } from "lucide-react";
import { adminCars, adminMisses, adminRequests, adminWeekViews } from "@/lib/data";
import { carName, isBoosted, timeAgo, viewsText } from "@/lib/format";

function Bar({ label, value, share, note }: { label: string; value: string; share: number; note?: string }) {
  return (
    <li>
      <div className="flex justify-between gap-3"><span className="min-w-0 truncate font-medium">{label}{note && <span className="ml-2 text-sm font-semibold text-blue">{note}</span>}</span><span className="shrink-0 text-slate">{value}</span></div>
      <div className="mt-2 h-1.5 rounded-full bg-fog"><div className="h-full rounded-full bg-steel" style={{ width: `${share * 100}%` }} /></div>
    </li>
  );
}
function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-baseline justify-between gap-3"><h2 className="text-lg font-semibold">{title}</h2><Link href={href} className="shrink-0 underline underline-offset-4">See all</Link></div>
      {children}
    </section>
  );
}

export default async function Dashboard() {
  const [cars, misses, requests, week] = await Promise.all([adminCars(), adminMisses(), adminRequests(), adminWeekViews()]);
  const count = (s: string) => cars.filter((c) => c.status === s).length;
  const open = requests.filter((r) => !r.contacted);
  const total = Object.values(week).reduce((a, n) => a + n, 0);
  const viewed = cars.filter((c) => week[c.id]).sort((a, b) => week[b.id] - week[a.id]).slice(0, 5);
  const most = Math.max(1, ...misses.map((m) => m.times));
  const stats: [string, number][] = [["Views, last 7 days", total], ["Available", count("Available")], ["Reserved", count("Reserved")], ["Sold", count("Sold")]];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="wide text-2xl lg:text-4xl">Dashboard</h1>
        <Link href="/admin/cars/new" className="btn btn-blue"><Plus size={20} /> Add car</Link>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-line sm:grid-cols-4">
        {stats.map(([k, v]) => <div key={k} className="bg-white p-5"><dt className="text-sm text-slate">{k}</dt><dd className="wide mt-1 text-3xl">{v.toLocaleString("en-GH")}</dd></div>)}
      </dl>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="Most viewed, last 7 days" href="/admin/cars">
          <ul className="grid gap-4">
            {viewed.map((c) => <Bar key={c.id} label={`${c.year} ${carName(c)}`} note={isBoosted(c) ? "Boosted" : undefined} value={viewsText(week[c.id])} share={week[c.id] / week[viewed[0].id]} />)}
            {!viewed.length && <li className="text-slate">Views show here when buyers open your cars. Your own visits don&apos;t count while you&apos;re logged in.</li>}
          </ul>
        </Panel>
        <Panel title="Searched but not in stock" href="/admin/searches">
          <ul className="grid gap-4">
            {misses.slice(0, 5).map((m) => <Bar key={m.key} label={m.label} value={m.times === 1 ? "1 time" : `${m.times} times`} share={m.times / most} />)}
            {!misses.length && <li className="text-slate">When a buyer searches for a car you don&apos;t have, it shows here.</li>}
          </ul>
        </Panel>
        <Panel title="Buyers waiting for a reply" href="/admin/requests">
          <ul className="-my-3 divide-y divide-line">
            {open.slice(0, 5).map((r) => <li key={r.id} className="py-3"><p className="break-words font-medium">{r.wanted}</p><p className="text-sm text-slate">{r.name}, {timeAgo(r.created_at)}</p></li>)}
            {!open.length && <li className="py-3 text-slate">No one is waiting. New car requests show here.</li>}
          </ul>
        </Panel>
      </div>
    </>
  );
}
