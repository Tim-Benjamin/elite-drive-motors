"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { carName, cedis } from "@/lib/format";
import type { Car } from "@/lib/types";
import { WhatsAppIcon } from "./icons";

const SECONDS = 6;
export type Slide = Pick<Car, "id" | "slug" | "make" | "model" | "year" | "price" | "photos"> & { chat: string };

/** Big photos fill the hero. Small photos, or ones cut out on white, look better in a frame. */
async function suitsFullWidth(src: string) {
  const img = new window.Image();
  img.src = src;
  await img.decode();
  if (img.naturalWidth < Math.min(1000, window.innerWidth)) return false;
  const c = document.createElement("canvas");
  c.width = c.height = 8;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return true;
  g.drawImage(img, 0, 0, 8, 8);
  const white = (x: number, y: number) => g.getImageData(x, y, 1, 1).data.slice(0, 3).every((v) => v > 236);
  return !(white(0, 0) && white(7, 0) && white(0, 7));
}

function Photo({ slide, first }: { slide: Slide; first: boolean }) {
  const [fit, setFit] = useState<"full" | "frame" | null>(null);
  const ref = useRef<HTMLImageElement>(null);
  const src = slide.photos[0];
  useEffect(() => {
    let live = true;
    const el = ref.current;
    const decide = async () => {
      const full = await suitsFullWidth(el?.currentSrc || src).catch(() => false);
      if (live) setFit(full ? "full" : "frame");
    };
    if (el?.complete) decide();
    else el?.addEventListener("load", decide, { once: true });
    return () => { live = false; el?.removeEventListener("load", decide); };
  }, [src]);
  const frame = fit === "frame";
  return (
    <div className={`absolute transition-opacity duration-700 ${fit ? "opacity-100" : "opacity-0"} ${frame
      ? "inset-x-4 top-[4.5rem] h-[14.5rem] overflow-hidden rounded-xl bg-white sm:inset-x-auto sm:left-1/2 sm:w-[24rem] sm:-translate-x-1/2 lg:left-auto lg:right-[5vw] lg:top-[47%] lg:aspect-[3/2] lg:h-auto lg:w-[min(46vw,42rem)] lg:-translate-y-1/2 lg:translate-x-0"
      : "inset-x-0 top-14 h-[22rem] lg:inset-y-0 lg:left-[20%] lg:right-0 lg:top-0 lg:h-full"}`}>
      <Image ref={ref} src={src} alt={`${slide.year} ${carName(slide)}`} fill draggable={false} loading="eager" fetchPriority={first ? "high" : "auto"}
        sizes="100vw" unoptimized={src.startsWith("data:")} className={`select-none object-cover ${frame ? "" : "object-[72%_50%]"}`} />
      {fit === "full" && <div className="absolute inset-0 bg-linear-to-b from-night via-transparent via-20% to-night lg:bg-linear-to-r lg:from-night lg:from-0% lg:via-night/45 lg:via-22% lg:to-transparent lg:to-48%" />}
      {fit === "full" && <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-night/90 to-transparent" />}
    </div>
  );
}

export function Hero({ slides }: { slides: Slide[] }) {
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const startX = useRef<number | null>(null);
  const many = slides.length > 1;
  const running = many && !paused && !hover && !still;
  const car = slides[index % slides.length];
  const go = (d: number) => setIndex((i) => (i + d + slides.length) % slides.length);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => !document.hidden && setIndex((i) => (i + 1) % slides.length), SECONDS * 1000);
    return () => clearInterval(t);
  }, [running, slides.length, index]);

  return (
    <section aria-roledescription={many ? "carousel" : undefined} aria-label="Featured cars"
      className="relative flex min-h-[43rem] touch-pan-y flex-col justify-end overflow-hidden bg-night text-white lg:h-[min(50rem,calc(100svh-2rem))] lg:min-h-[38rem]"
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        const moved = e.clientX - (startX.current ?? e.clientX);
        startX.current = null;
        if (many && Math.abs(moved) > 45) go(moved < 0 ? 1 : -1);
      }}>
      <AnimatePresence>
        {car?.photos[0] && (
          <motion.div key={car.id} className="absolute inset-0" initial={{ opacity: still ? 1 : 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={still ? { duration: 0 } : { opacity: { duration: 0.9 }, scale: { duration: 1.6, ease: [0.16, 0.84, 0.24, 1] } }}>
            <Photo slide={car} first={index === 0} />
          </motion.div>
        )}
      </AnimatePresence>
      {/* A streak of light, borrowed from the sweep in the logo */}
      {!still && car && (
        <svg key={car.id} viewBox="0 0 1200 500" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <motion.path d="M-40 470 C380 440 780 330 1240 40" fill="none" stroke="#7FB2FF" strokeWidth="2.5" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0.22, pathOffset: -0.22, opacity: 0.85 }} animate={{ pathOffset: 1, opacity: 0 }}
            transition={{ pathOffset: { duration: 1.1, ease: [0.4, 0, 0.3, 1] }, opacity: { delay: 0.8, duration: 0.3 } }} />
        </svg>
      )}

      <div className="shell relative pb-20 lg:pb-28">
        <h1 className="wide max-w-[7.2em] text-[clamp(2.15rem,9vw,2.6rem)] leading-[1.03] lg:text-[clamp(3rem,4.4vw,4.1rem)]">Find your next drive.</h1>
        {car ? (
          <div className="mt-5 flex flex-wrap items-end justify-between gap-5 lg:mt-8">
            <div className="min-w-0" aria-live={running ? "off" : "polite"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={car.id} initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.28 }}>
                  <p className="font-medium lg:text-lg">{car.year} {carName(car)}</p>
                  <p className="wide mt-1 text-2xl lg:text-3xl">{cedis(car.price)}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href={`/cars/${car.slug}`} className="btn btn-blue">View this car</Link>
                    <a href={car.chat} target="_blank" rel="noopener" className="btn btn-glass"><WhatsAppIcon /> <span><span className="max-sm:sr-only">Ask on </span>WhatsApp</span></a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            {many && (
              <div className="flex shrink-0 items-center rounded-lg bg-night/65" onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={() => setHover(false)}>
                <button onClick={() => go(-1)} aria-label="Previous car" className="grid size-12 place-items-center"><ChevronLeft /></button>
                <span className="min-w-12 text-center font-semibold tabular-nums">{index + 1} of {slides.length}</span>
                <button onClick={() => go(1)} aria-label="Next car" className="grid size-12 place-items-center"><ChevronRight /></button>
                {!still && <button onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="grid size-12 place-items-center">{paused ? <Play size={18} /> : <Pause size={18} />}</button>}
              </div>
            )}
          </div>
        ) : <p className="mt-4 max-w-[34ch] text-lg text-mist">New cars are on the way. Tell us what you want and we&apos;ll look for it.</p>}
      </div>
    </section>
  );
}
