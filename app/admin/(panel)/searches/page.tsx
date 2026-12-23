import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteMiss } from "@/lib/admin-actions";
import { adminMisses } from "@/lib/data";
import { cedis, timeAgo } from "@/lib/format";

export default async function Searches() {
  const misses = await adminMisses();
  return (
    <>
      <h1 className="wide text-2xl lg:text-4xl">Searched but not in stock</h1>
      <p className="mt-3 max-w-[65ch] text-slate">Cars buyers looked for and didn&apos;t find, most wanted first. Use it to decide what to bring in next.</p>
      <ul className="mt-6 divide-y divide-line rounded-xl bg-white px-4 sm:px-6">
        {misses.map((m) => (
          <li key={m.key} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-4">
            <span className="wide w-12 text-3xl" aria-hidden>{m.times}</span>
            <div className="min-w-48 flex-1">
              <h2 className="font-semibold">{m.label}</h2>
              <p className="text-sm text-slate">Searched {m.times === 1 ? "once" : `${m.times} times`}, last {timeAgo(m.last_searched)}{m.max_price ? `. Budget up to ${cedis(m.max_price)}` : ""}</p>
            </div>
            <ConfirmButton name={m.label} action={deleteMiss.bind(null, m.key)} />
          </li>
        ))}
        {!misses.length && <li className="py-8 text-lg">Nothing yet. When a buyer searches for a car you don&apos;t have, it shows here.</li>}
      </ul>
    </>
  );
}
