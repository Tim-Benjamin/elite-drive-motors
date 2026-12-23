"use client";
import Image from "next/image";
import { startTransition, useActionState, useState } from "react";
import { saveSettings, uploadPhoto } from "@/lib/admin-actions";
import { shrinkPhoto } from "@/lib/shrink-photo";
import type { Settings } from "@/lib/types";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, {});
  const [logo, setLogo] = useState(settings.logo_url ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const fd = new FormData();
      fd.set("file", await shrinkPhoto(file, "image/png", 900));
      const r = await uploadPhoto(fd);
      if (r.url) setLogo(r.url); else setError(r.error ?? "");
    } catch { setError("That file couldn't be read. Use a PNG or JPG."); }
    setBusy(false);
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="mt-6 grid max-w-2xl gap-6 rounded-xl bg-white p-5 sm:p-7">
      <label className="field">Phone number for calls<input name="phone" type="tel" defaultValue={settings.phone} required maxLength={20} className="input" /></label>
      <label className="field">WhatsApp number<input name="whatsapp" type="tel" defaultValue={settings.whatsapp} required maxLength={20} className="input" /></label>
      <fieldset className="grid gap-4 border-t border-line pt-6">
        <legend className="sr-only">Location</legend>
        <h2 className="text-lg font-semibold">Where buyers find you</h2>
        <label className="field">Address<textarea name="address" rows={2} maxLength={300} defaultValue={settings.address} placeholder="Street, area, city" className="input" /></label>
        <label className="field">Opening days and hours<textarea name="hours" rows={2} maxLength={300} defaultValue={settings.hours} placeholder="Monday to Saturday, 8am to 6pm" className="input" /></label>
        <label className="field">Google Maps link<input name="map_url" type="url" maxLength={500} defaultValue={settings.map_url} placeholder="Optional, https://maps.app.goo.gl/..." className="input" /></label>
      </fieldset>
      <fieldset className="grid gap-4 border-t border-line pt-6">
        <legend className="sr-only">Promise to buyers</legend>
        <h2 className="text-lg font-semibold">Your promise to buyers</h2>
        <p className="-mt-2 text-sm text-slate">Shows on the home page and on every car. Only write what you really offer, or leave it empty.</p>
        <label className="field">Title<input name="promise_title" maxLength={80} defaultValue={settings.promise_title} placeholder="Every car is inspected" className="input" /></label>
        <label className="field">Details<textarea name="promise_text" rows={2} maxLength={300} defaultValue={settings.promise_text} className="input" /></label>
      </fieldset>
      <input type="hidden" name="logo_url" value={logo} />
      <fieldset className="border-t border-line pt-6">
        <legend className="sr-only">Logo</legend>
        <h2 className="text-lg font-semibold">Logo</h2>
        <div className="mt-2 grid h-40 place-items-center rounded-lg bg-ink p-4"><Image src={logo || "/brand/logo.png"} alt="Current logo" width={300} height={120} unoptimized className="max-h-28 w-auto object-contain" /></div>
        <p className="mt-2 text-sm text-slate">A PNG with a transparent background looks best, because it sits on dark areas.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <label className="btn btn-line cursor-pointer focus-within:outline-3 focus-within:outline-blue">{busy ? "Uploading" : "Choose new logo"}<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} /></label>
          {logo && <button type="button" onClick={() => setLogo("")} className="btn">Use original logo</button>}
        </div>
      </fieldset>
      {(state.error || error) && <p role="alert" className="text-alert">{state.error || error}</p>}
      <div className="flex items-center gap-4"><button className="btn btn-blue" disabled={pending || busy}>{pending ? "Saving" : "Save settings"}</button>{state.ok && !pending && <p role="status">Settings saved</p>}</div>
    </form>
  );
}
