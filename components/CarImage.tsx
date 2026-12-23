import Image from "next/image";
import { ImageOff } from "lucide-react";

/** A car photo that fills its box. */
export function CarImage({ src, alt, sizes, eager, className = "" }: { src?: string; alt: string; sizes: string; eager?: boolean; className?: string }) {
  if (!src) return <div className={`absolute inset-0 grid place-items-center bg-line text-slate ${className}`} role="img" aria-label={`${alt}, no photo yet`}><ImageOff /></div>;
  return <Image src={src} alt={alt} fill sizes={sizes} unoptimized={src.startsWith("data:")} loading={eager ? "eager" : "lazy"} className={`bg-line object-cover ${className}`} />;
}
