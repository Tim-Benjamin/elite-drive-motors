import { Phone } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ContactedToggle } from "@/components/admin/ContactedToggle";
import { WhatsAppIcon } from "@/components/icons";
import { deleteRequest } from "@/lib/admin-actions";
import { adminRequests } from "@/lib/data";
import { prettyPhone, telLink, timeAgo, whatsappLink } from "@/lib/format";

export default async function Requests() {
  const list = await adminRequests();
  return (
    <>
      <h1 className="wide text-2xl lg:text-4xl">Car requests</h1>
      <p className="mt-3 max-w-[65ch] text-slate">Buyers who left a number because they couldn&apos;t find their car.</p>
      <ul className="mt-6 divide-y divide-line rounded-xl bg-white px-4 sm:px-6">
        {list.map((r) => (
          <li key={r.id} className={`grid gap-3 py-5 lg:grid-cols-[1fr_auto] lg:items-center ${r.contacted ? "opacity-65" : ""}`}>
            <div className="min-w-0"><h2 className="break-words text-lg font-semibold">{r.wanted}</h2><p className="text-slate">{r.name}, {prettyPhone(r.phone)}, {timeAgo(r.created_at)}</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <a href={whatsappLink(r.phone, `Hello ${r.name}, this is Elite Drive Motors. You asked us about: ${r.wanted}.`)} target="_blank" rel="noopener" className="btn btn-blue !min-h-11"><WhatsAppIcon size={18} /> WhatsApp</a>
              <a href={telLink(r.phone)} className="btn btn-line !min-h-11"><Phone size={17} /> Call</a>
              <ContactedToggle id={r.id} done={r.contacted} />
              <ConfirmButton name={`request from ${r.name}`} action={deleteRequest.bind(null, r.id)} />
            </div>
          </li>
        ))}
        {!list.length && <li className="py-8 text-lg">No requests yet. They arrive when a buyer fills in the request form.</li>}
      </ul>
    </>
  );
}
