import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { prettyPhone, telLink } from "@/lib/format";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export default async function Privacy() {
  const s = await getSettings();
  const parts = [
    ["When you request a car", "We save your name, your phone number and the car you asked for. We use them only to contact you about that car. We don't sell them or share them for advertising."],
    ["When you browse", "We count how many times each car is viewed, and we keep a list of searches that found no car. These don't include your name or phone number. Your browser remembers which cars it has already counted, so we don't count you twice in one day."],
    ["When you call or WhatsApp us", "Your call or message goes to our phone. WhatsApp handles messages under its own privacy policy."],
    ["Where it is kept", "Our database and photos are stored with Supabase, a hosting company, on servers in Ireland. Only the site's admin can see car requests. If our page shows a map, it comes from Google, and Google may receive your internet address when it loads."],
    ["Seeing or deleting your details", "Call or WhatsApp us and we'll tell you what we hold about you, correct it or delete it."],
  ];
  return (
    <div className="shell py-12 lg:py-20">
      <h1 className="wide text-3xl lg:text-5xl">Privacy</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-steel">You can browse this site without an account. This is what we collect, and why.</p>
      {parts.map(([t, d]) => <section key={t} className="mt-9 max-w-[65ch]"><h2 className="text-xl font-semibold">{t}</h2><p className="mt-2 text-lg leading-relaxed text-steel">{d}</p></section>)}
      <p className="mt-9 text-lg">Elite Drive Motors, <a href={telLink(s.phone)} className="font-semibold underline underline-offset-4">{prettyPhone(s.phone)}</a></p>
    </div>
  );
}
