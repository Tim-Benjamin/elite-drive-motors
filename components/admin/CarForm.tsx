"use client";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { motion } from "motion/react";
import { ImagePlus, X } from "lucide-react";
import { saveCar, uploadPhoto } from "@/lib/admin-actions";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { BODY_TYPES, CONDITIONS, FUELS, MAKES, STATUSES, TRANSMISSIONS, type Car } from "@/lib/types";
import { CarImage } from "../CarImage";

function Pick({ name, label, value, options }: { name: string; label: string; value?: string; options: readonly string[] }) {
  return <label className="field">{label}<select name={name} defaultValue={value} className="input">{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
}
export function CarForm({ car }: { car?: Car }) {
  const [state, action, pending] = useActionState(saveCar, {});
  const [photos, setPhotos] = useState<string[]>(car?.photos ?? []);
  const [left, setLeft] = useState(0);
  const [photoError, setPhotoError] = useState("");
  const [small, setSmall] = useState(0);

  async function add(files: File[]) {
    setPhotoError("");
    const list = files.slice(0, 20 - photos.length);
    setLeft(list.length);
    let bad = 0, tiny = 0;
    for (const file of list) {
      try {
        const fd = new FormData();
        fd.set("file", await shrinkPhoto(file, "image/jpeg", 1600, (w) => { if (w < 900) tiny++; }));
        const r = await uploadPhoto(fd);
        if (r.url) setPhotos((p) => [...p, r.url!]);
        else bad++;
      } catch { bad++; }
      setLeft((n) => n - 1);
    }
    setSmall(tiny);
    if (bad) setPhotoError(`${bad === 1 ? "1 photo" : `${bad} photos`} didn't upload. Use JPG or PNG files and try again.`);
  }
  const first = (url: string) => setPhotos((p) => [url, ...p.filter((x) => x !== url)]);

  return (
    // onSubmit (not action=) keeps everything you typed if there is a mistake to fix.
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="mt-6 grid max-w-4xl gap-8 rounded-xl bg-white p-4 sm:p-7">
      {car && <input type="hidden" name="id" value={car.id} />}
      {photos.map((p) => <input key={p} type="hidden" name="photos" value={p} />)}
      <fieldset>
        <legend className="text-lg font-semibold">Photos</legend>
        <p className="mb-3 text-slate">The first photo is the main one. Up to 20.</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((p, i) => (
            <motion.li key={p} layout transition={{ duration: 0.3 }} className="overflow-hidden rounded-lg bg-fog">
              <div className="relative aspect-[4/3] overflow-hidden"><CarImage src={p} alt={`Photo ${i + 1}`} sizes="220px" />
                <button type="button" onClick={() => setPhotos((x) => x.filter((y) => y !== p))} aria-label={`Remove photo ${i + 1}`} className="absolute right-1.5 top-1.5 grid size-10 place-items-center rounded-lg bg-ink text-white"><X size={18} /></button>
              </div>
              {i === 0 ? <p className="grid min-h-11 place-items-center text-sm font-semibold">Main photo</p> : <button type="button" onClick={() => first(p)} className="min-h-11 w-full text-sm text-slate hover:text-ink">Make main photo</button>}
            </motion.li>
          ))}
          {photos.length < 20 && (
            <li>
              <label className="grid h-full min-h-36 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-edge p-4 text-center focus-within:border-blue hover:border-slate">
                <span className="grid justify-items-center gap-2"><ImagePlus /><span role="status">{left ? `Uploading, ${left} left` : "Add photos"}</span></span>
                <input type="file" accept="image/*" multiple disabled={left > 0} className="sr-only" onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} />
              </label>
            </li>
          )}
        </ul>
        {small > 0 && <p role="status" className="mt-3 rounded-lg bg-fog px-4 py-3 text-sm">{small === 1 ? "1 photo is" : `${small} photos are`} small and may look blurry on the site. Photos at least 900 pixels wide look best. Pictures taken with a phone camera are big enough.</p>}
        {photoError && <p role="alert" className="mt-3 text-alert">{photoError}</p>}
      </fieldset>

      <fieldset className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <legend className="mb-3 text-lg font-semibold">Details</legend>
        <label className="field">Make<input name="make" list="makes" defaultValue={car?.make} required maxLength={80} className="input" autoComplete="off" /></label>
        <datalist id="makes">{MAKES.map((m) => <option key={m} value={m} />)}</datalist>
        <label className="field">Model<input name="model" defaultValue={car?.model} required maxLength={80} className="input" autoComplete="off" /></label>
        <label className="field">Year<input name="year" inputMode="numeric" defaultValue={car?.year} required maxLength={4} className="input" /></label>
        <label className="field">Price in cedis<input name="price" inputMode="numeric" defaultValue={car?.price} required className="input" /></label>
        <label className="field">Mileage in km<input name="mileage" inputMode="numeric" defaultValue={car?.mileage ?? ""} placeholder="Optional" className="input" /></label>
        <Pick name="condition" label="Condition" value={car?.condition ?? "Foreign used"} options={CONDITIONS} />
        <Pick name="body" label="Body type" value={car?.body} options={BODY_TYPES} />
        <Pick name="transmission" label="Gearbox" value={car?.transmission} options={TRANSMISSIONS} />
        <Pick name="fuel" label="Fuel" value={car?.fuel} options={FUELS} />
        <label className="field">Engine<input name="engine" defaultValue={car?.engine} placeholder="1.8L" maxLength={40} className="input" /></label>
        <label className="field">Colour<input name="colour" defaultValue={car?.colour} maxLength={40} className="input" /></label>
        <Pick name="status" label="Status" value={car?.status} options={STATUSES} />
        <label className="field col-span-2 sm:col-span-3">Description<textarea name="description" defaultValue={car?.description} rows={5} maxLength={4000} placeholder="Features, service history, duty paid or not" className="input" /></label>
        <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-3 sm:col-span-3"><input type="checkbox" name="featured" defaultChecked={car?.featured} className="size-5 accent-blue" /> Show in the home page slideshow</label>
      </fieldset>

      {state.error && <p role="alert" className="text-alert">{state.error}</p>}
      <div className="flex gap-3">
        <button className="btn btn-blue" disabled={pending || left > 0}>{pending ? "Saving" : car ? "Save changes" : "Publish car"}</button>
        <Link href="/admin/cars" className="btn btn-line">Cancel</Link>
      </div>
    </form>
  );
}
