import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Eye, Phone } from "lucide-react";
import { CarGrid } from "@/components/CarGrid";
import { Gallery } from "@/components/Gallery";
import { ViewCounter } from "@/components/ViewCounter";
import { WhatsAppIcon } from "@/components/icons";
import { getCar, getCars, getSettings } from "@/lib/data";
import { carChat, carName, cedis, prettyPhone, telLink, viewsText } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import type { Car } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };
const km = (c: Car) => (c.mileage === null ? "" : `${c.mileage.toLocaleString("en-GH")} km`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await getCar((await params).slug);
  if (!car) return { title: "Car not found" };
  const title = `${car.year} ${carName(car)}, ${cedis(car.price)}`;
  const description = [car.condition, car.transmission, car.fuel, km(car)].filter(Boolean).join(", ");
  const photo = car.photos[0];
  return {
    title, description, alternates: { canonical: `/cars/${car.slug}` },
    openGraph: { title, description, images: [photo && !photo.startsWith("data:") ? photo : "/brand/logo.png"] },
  };
}

export default async function CarPage({ params }: Props) {
  const car = await getCar((await params).slug);
  if (!car) notFound();
  const [s, sameType, base] = await Promise.all([getSettings(), getCars({ body: car.body }), siteUrl()]);
  const name = `${car.year} ${carName(car)}`;
  const sold = car.status === "Sold";
  const others = sameType.filter((c) => c.id !== car.id).slice(0, 3);
  const chat = carChat(car, s.whatsapp, base);
  const specs = [
    ["Year", String(car.year)], ["Condition", car.condition], ["Mileage", km(car)], ["Gearbox", car.transmission],
    ["Fuel", car.fuel], ["Engine", car.engine], ["Body type", car.body], ["Colour", car.colour],
  ].filter(([, v]) => v);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Car", name, brand: { "@type": "Brand", name: car.make }, model: car.model, vehicleModelDate: String(car.year), color: car.colour || undefined,
    offers: { "@type": "Offer", price: car.price, priceCurrency: "GHS", url: `${base}/cars/${car.slug}`, availability: `https://schema.org/${sold ? "SoldOut" : "InStock"}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {!sold && <ViewCounter slug={car.slug} />}
      <div className="mx-auto max-w-[90rem] sm:px-[clamp(1rem,5vw,4.5rem)]">
        <Link href="/cars" className="inline-flex min-h-12 items-center gap-1 px-4 py-3 font-semibold text-steel hover:text-ink sm:px-0 lg:py-5"><ChevronLeft size={19} /> All cars</Link>
        <Gallery photos={car.photos} name={name} />
        <div className="grid items-start gap-10 px-4 pb-14 pt-6 sm:px-0 lg:grid-cols-[1fr_23rem] lg:gap-16 lg:pb-20 lg:pt-10">
          <div className="min-w-0">
            <h1 className="wide text-3xl lg:text-[2.8rem]">{name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-lg text-slate">
              <span>{[car.condition, km(car), car.transmission.toLowerCase()].filter(Boolean).join(", ")}</span>
              {car.views > 0 && <span className="flex items-center gap-1.5"><Eye size={19} aria-hidden /> {viewsText(car.views)}</span>}
            </p>
            <p className="wide mt-4 flex flex-wrap items-center gap-3 text-3xl lg:hidden">{cedis(car.price)}{car.status !== "Available" && <span className="rounded-md bg-ink px-3 py-1.5 font-sans text-sm font-semibold tracking-normal text-white">{car.status}</span>}</p>
            <h2 className="wide mt-9 text-2xl lg:mt-11">Details</h2>
            <dl className="mt-2 grid gap-x-12 text-[1.05rem] md:grid-cols-2">
              {specs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-3.5"><dt className="text-slate">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
            </dl>
            {car.description && <><h2 className="wide mt-10 text-2xl">About this car</h2><p className="mt-3 max-w-[65ch] whitespace-pre-line break-words text-lg leading-relaxed text-steel">{car.description}</p></>}
          </div>
          <aside aria-label="Contact" className="rounded-xl bg-white p-6 shadow-[0_14px_44px_rgb(6_20_27/0.14)] lg:sticky lg:top-28 lg:p-7">
            <div className="hidden lg:block">
              <span className={`inline-block rounded-md px-3 py-1.5 text-[0.95rem] font-semibold ${car.status === "Available" ? "bg-fog" : "bg-ink text-white"}`}>{car.status}</span>
              <p className="wide mb-5 mt-3.5 text-[2rem]">{cedis(car.price)}</p>
              <div className="grid gap-3">
                <a href={chat} target="_blank" rel="noopener" className="btn btn-blue !min-h-14 text-[1.05rem]"><WhatsAppIcon /> Ask on WhatsApp</a>
                <a href={telLink(s.phone)} className="btn btn-line !min-h-14 text-[1.05rem]"><Phone size={19} /> Call {prettyPhone(s.phone)}</a>
              </div>
              <p className="mb-5 mt-4 leading-relaxed text-steel">{sold ? "This car is sold. Ask us about a similar one." : "Your message will already name this car and its price."}</p>
            </div>
            <div className="lg:border-t lg:border-line lg:pt-4">
              <p className="font-semibold">View it in person</p>
              {s.address ? <p className="mt-1 whitespace-pre-line leading-relaxed text-steel">{s.address}</p> : <p className="mt-1 text-steel">Call {prettyPhone(s.phone)} to arrange a viewing.</p>}
              {s.hours && <p className="mt-2 whitespace-pre-line leading-relaxed text-slate">{s.hours}</p>}
              {s.promise_title && <p className="mt-4 border-t border-line pt-4 text-steel"><strong className="font-semibold text-ink">{s.promise_title}</strong>{s.promise_text && <><br />{s.promise_text}</>}</p>}
            </div>
          </aside>
        </div>
      </div>
      {others.length > 0 && <section className="bg-fog"><div className="shell py-12 lg:py-16"><h2 className="wide mb-6 text-2xl lg:text-3xl">Similar cars</h2><CarGrid cars={others} contact={{ whatsapp: s.whatsapp, base }} /></div></section>}
      {/* On phones the contact buttons are always within reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 bg-white px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgb(6_20_27/0.12)] lg:hidden">
        <a href={chat} target="_blank" rel="noopener" className="btn btn-blue flex-[1.5] !min-h-[3.4rem]"><WhatsAppIcon /> WhatsApp</a>
        <a href={telLink(s.phone)} className="btn btn-line flex-1 !min-h-[3.4rem]"><Phone size={18} /> Call</a>
      </div>
    </>
  );
}
