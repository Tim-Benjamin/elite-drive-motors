"use client";
import { motion } from "motion/react";
import { bento } from "@/lib/bento";
import type { Car } from "@/lib/types";
import { CarCard, type Contact } from "./CarCard";

/** Bento layout: tiles of different sizes. They roll in from the left the first time they are seen. */
export function CarGrid({ cars, contact, columns = 4 }: { cars: Car[]; contact: Contact; columns?: 3 | 4 }) {
  const tiles = bento(cars.length, columns);
  return (
    <ul className={`grid grid-cols-2 gap-3 sm:gap-5 ${columns === 3 ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
      {tiles.map((tile, i) => (
        <motion.li key={cars[i].id} className={`min-w-0 ${tile.span}`} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.16, 0.84, 0.24, 1] }}>
          <CarCard car={cars[i]} contact={contact} tile={tile} eager={i < 3} />
        </motion.li>
      ))}
    </ul>
  );
}
