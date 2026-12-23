"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize, X } from "lucide-react";
import { CarImage } from "./CarImage";

export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [[i, dir], set] = useState([0, 1]);
  const [full, setFull] = useState(false);
  const startX = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const n = photos.length;
  const go = (d: number) => n > 1 && set(([x]) => [(x + d + n) % n, d]);
  const keys = (e: React.KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
  const swipe = {
    onPointerDown: (e: React.PointerEvent) => { startX.current = e.clientX; },
    onPointerUp: (e: React.PointerEvent) => { const m = e.clientX - (startX.current ?? e.clientX); startX.current = null; if (Math.abs(m) > 45) go(m < 0 ? 1 : -1); },
  };
  useEffect(() => {
    if (!full) return;
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [full]);
  const alt = n > 1 ? `${name}, photo ${i + 1} of ${n}` : name;
  const arrows = (dark: boolean) => n > 1 && (
    <div className={`flex items-center rounded-lg ${dark ? "bg-white/12 text-white" : "bg-ink text-white"}`} onPointerDown={(e) => e.stopPropagation()}>
      <button onClick={() => go(-1)} aria-label="Previous photo" className="grid size-12 place-items-center"><ChevronLeft /></button>
      <span className="min-w-12 text-center text-sm font-semibold tabular-nums">{i + 1} of {n}</span>
      <button onClick={() => go(1)} aria-label="Next photo" className="grid size-12 place-items-center"><ChevronRight /></button>
    </div>
  );
  return (
    <div className={`grid gap-3 ${n > 1 ? "lg:grid-cols-[1fr_15.5rem]" : "lg:max-w-[64rem]"}`}>
      <div role="group" aria-label={`Photos of ${name}`} onKeyDown={keys} {...swipe} className="relative aspect-[4/3] touch-pan-y select-none overflow-hidden bg-line sm:aspect-[16/10] sm:rounded-xl">
        <AnimatePresence initial={false} custom={dir}>
          <motion.div key={i} custom={dir} className="absolute inset-0" initial="in" animate="show" exit="out" transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            variants={{ in: (d: number) => ({ x: `${d * 100}%` }), show: { x: 0 }, out: (d: number) => ({ x: `${d * -40}%`, opacity: 0.4 }) }}>
            <CarImage src={photos[i]} alt={alt} eager sizes="(min-width: 1024px) 70vw, 100vw" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between lg:inset-x-4 lg:bottom-4">
          {arrows(false) || <span />}
          {n > 0 && <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setFull(true)} aria-label="View full screen" className="btn btn-line !min-h-12 !border-0 !px-3.5 sm:!px-4"><Maximize size={18} /> <span className="max-sm:hidden">Full screen</span></button>}
        </div>
      </div>
      {n > 1 && (
        <ul className="flex gap-2.5 overflow-x-auto px-4 pb-1 pt-1 sm:px-1 lg:grid lg:grid-rows-5 lg:gap-3 lg:overflow-visible lg:p-0">
          {photos.map((p, x) => (
            <li key={p} className={`shrink-0 ${x > 4 ? "lg:hidden" : ""}`}>
              <button onClick={() => set(([o]) => [x, x >= o ? 1 : -1])} aria-label={`Photo ${x + 1}`} aria-current={x === i}
                className="relative block h-16 w-24 overflow-hidden rounded-lg ring-blue ring-offset-2 transition-shadow aria-[current=true]:ring-[3px] max-lg:ring-offset-0 max-lg:ring-inset lg:h-full lg:w-full">
                <CarImage src={p} alt="" sizes="250px" className="-z-10" />
                {x === 4 && n > 5 && <span className="absolute inset-0 hidden place-items-center bg-ink/65 text-lg font-semibold text-white lg:grid">+{n - 5} more</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {full && (
        <dialog ref={dialog} aria-label={`Photos of ${name}`} data-lenis-prevent onClose={() => setFull(false)} onKeyDown={keys} {...swipe}
          className="m-0 h-dvh max-h-none w-screen max-w-none touch-pan-y select-none bg-night p-0 backdrop:bg-night">
          <Image key={i} src={photos[i]} alt={alt} fill sizes="100vw" unoptimized={photos[i].startsWith("data:")} draggable={false} className="object-contain py-20" />
          <button onPointerDown={(e) => e.stopPropagation()} onClick={() => dialog.current?.close()} aria-label="Close full screen" className="absolute right-3 top-3 grid size-12 place-items-center rounded-lg bg-white/12 text-white"><X /></button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center">{arrows(true)}</div>
        </dialog>
      )}
    </div>
  );
}
