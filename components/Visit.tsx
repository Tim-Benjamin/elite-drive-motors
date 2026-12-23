import { MapPin } from "lucide-react";
import { prettyPhone, telLink } from "@/lib/format";
import type { Settings } from "@/lib/types";

/** Address, hours and map. Fills itself in from Settings in the dashboard. */
export function Visit({ s }: { s: Settings }) {
  const place = s.address.replace(/\s+/g, " ");
  const directions = s.map_url || (place && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`);
  return (
    <section id="visit" className={`bg-fog ${place ? "lg:grid lg:grid-cols-2" : ""}`}>
      <div className={`px-[clamp(1rem,5vw,4.5rem)] py-14 lg:py-20 ${place ? "" : "mx-auto max-w-[90rem]"}`}>
        <h2 className="wide text-3xl lg:text-4xl">Come and see the cars</h2>
        {place ? <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{s.address}</p> : <p className="mt-6 max-w-[42ch] text-lg">Call or WhatsApp us to arrange a viewing.</p>}
        {s.hours && <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-slate">{s.hours}</p>}
        <a href={telLink(s.phone)} className="wide mt-6 inline-block text-3xl hover:underline">{prettyPhone(s.phone)}</a>
        {directions && <div className="mt-6"><a href={directions} target="_blank" rel="noopener" className="btn btn-ink"><MapPin size={19} /> Get directions</a></div>}
      </div>
      {place && <iframe title="Map to Elite Drive Motors" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0 bg-line lg:h-full" src={`https://www.google.com/maps?q=${encodeURIComponent(place)}&output=embed`} />}
    </section>
  );
}
