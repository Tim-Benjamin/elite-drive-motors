import Image from "next/image";
import Link from "next/link";
import { CarGrid } from "@/components/CarGrid";
import { Hero } from "@/components/Hero";
import { QuickSearch } from "@/components/QuickSearch";
import { RequestForm } from "@/components/RequestForm";
import { Visit } from "@/components/Visit";
import { getCars, getSettings } from "@/lib/data";
import { carChat } from "@/lib/format";
import { siteUrl } from "@/lib/site";

const BRANDS = ["Toyota", "Mercedes-Benz", "Honda", "Hyundai", "Kia", "Ford", "BMW", "Lexus"];
const BUDGETS = [
  ["Under GH₵ 150,000", "maxPrice=150000", "bg-fog hover:bg-line"],
  ["150,000 to 300,000", "minPrice=150000&maxPrice=300000", "bg-line hover:bg-edge"],
  ["300,000 to 500,000", "minPrice=300000&maxPrice=500000", "bg-steel text-white hover:bg-slate"],
  ["Above 500,000", "minPrice=500000", "bg-ink text-white hover:bg-steel"],
];

export default async function Home() {
  const [cars, s, base] = await Promise.all([getCars(), getSettings(), siteUrl()]);
  const ready = cars.filter((c) => c.status === "Available" && c.photos.length);
  const chosen = ready.filter((c) => c.featured).slice(0, 6);
  const slides = (chosen.length ? chosen : ready.slice(0, 4)).map((c) => ({ id: c.id, slug: c.slug, make: c.make, model: c.model, year: c.year, price: c.price, photos: c.photos.slice(0, 1), chat: carChat(c, s.whatsapp, base) }));
  // Brands you have in stock come first, then the popular ones.
  const brands = [...new Set([...cars.map((c) => c.make), ...BRANDS])].slice(0, 8);
  const points = [
    ["The price is on every car", "You see it before you call, so there are no surprises."],
    ["You talk to the seller", "Your call or WhatsApp message comes straight to us."],
    ...(s.promise_title ? [[s.promise_title, s.promise_text]] : []),
  ];

  return (
    <>
      <Hero slides={slides} />
      <div className="shell relative z-10 -mt-12"><QuickSearch makes={cars.map((c) => c.make)} /></div>

      <section id="brands" className="shell grid gap-12 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <h2 className="wide text-2xl lg:text-[1.7rem]">Shop by brand</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-7 text-[1.05rem] font-medium sm:grid-cols-3">
            {[...brands.map((b) => [b, `/cars?make=${encodeURIComponent(b)}`]), ["All brands", "/cars"]].map(([b, href]) => (
              <li key={b}><Link href={href} className="flex min-h-13 items-center border-b border-line transition-colors hover:border-ink">{b}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="wide text-2xl lg:text-[1.7rem]">Shop by budget</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 font-semibold sm:text-[1.05rem]">
            {BUDGETS.map(([label, query, look]) => (
              <li key={label}><Link href={`/cars?${query}`} className={`flex min-h-[4.5rem] items-center rounded-lg px-4 leading-tight transition-colors sm:px-5 ${look}`}>{label}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="latest" className="bg-fog">
        <div className="shell py-14 lg:py-20">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="latest" className="wide text-3xl lg:text-4xl">Latest cars</h2>
            {cars.length > 6 && <Link href="/cars" className="font-semibold underline underline-offset-4">See all {cars.length} cars</Link>}
          </div>
          {cars.length ? <CarGrid cars={cars.slice(0, 6)} contact={{ whatsapp: s.whatsapp, base }} /> : <p className="text-lg">New cars are on the way. Tell us what you want below and we&apos;ll contact you.</p>}
        </div>
      </section>

      <section className="bg-ink text-white lg:grid lg:grid-cols-2">
        <div className="relative h-72 lg:h-auto lg:min-h-[32rem]"><Image src="/brand/wheel.jpg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>
        <div className="px-[clamp(1rem,5vw,4.5rem)] py-14 lg:self-center lg:py-20">
          <h2 className="wide max-w-[17ch] text-3xl lg:text-4xl">Know the car before you make the trip</h2>
          <dl className="mt-8 max-w-[34rem] text-[1.05rem] leading-relaxed">
            {points.map(([t, d]) => <div key={t} className="border-t border-steel py-4"><dt className="font-semibold">{t}</dt>{d && <dd className="mt-0.5 text-mist">{d}</dd>}</div>)}
          </dl>
        </div>
      </section>

      <section id="request" className="shell grid gap-9 py-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
        <div>
          <h2 className="wide text-3xl lg:text-4xl">Can&apos;t find your car?</h2>
          <p className="mt-4 max-w-[38ch] text-lg text-steel">Tell us what you want. When we get one, we&apos;ll call or WhatsApp you.</p>
        </div>
        <RequestForm />
      </section>

      <Visit s={s} />
    </>
  );
}
