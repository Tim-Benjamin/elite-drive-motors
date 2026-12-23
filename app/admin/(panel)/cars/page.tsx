import Link from "next/link";
import { Plus } from "lucide-react";
import { CarRow } from "@/components/admin/CarRow";
import { adminCars, adminWeekViews } from "@/lib/data";

export default async function AdminCars() {
  const [cars, week] = await Promise.all([adminCars(), adminWeekViews()]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="wide text-2xl lg:text-4xl">Cars</h1>
        <Link href="/admin/cars/new" className="btn btn-blue"><Plus size={20} /> Add car</Link>
      </div>
      <p className="mt-3 max-w-[70ch] text-slate"><strong className="text-ink">Boost</strong> puts a car first in the lists with a Featured label for 7 days, so more buyers see it. <strong className="text-ink">In slideshow</strong> shows it at the top of the home page (up to 6 available cars).</p>
      {cars.length ? <ul className="mt-5 divide-y divide-line rounded-xl bg-white px-4 sm:px-6">{cars.map((c) => <CarRow key={c.id} car={c} week={week[c.id] ?? 0} />)}</ul> : <p className="mt-8 text-lg">No cars yet. Add your first one to put it on the site.</p>}
    </>
  );
}
