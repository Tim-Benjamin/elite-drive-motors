"use client";
import { motion } from "motion/react";
import type { Car } from "@/lib/types";
import { CarCard, type Contact } from "./CarCard";

/** Cards roll in from the left, one after another, the first time they are seen. */
export function CarGrid({ cars, contact, narrow }: { cars: Car[]; contact: Contact; narrow?: boolean }) {
  return (
    <ul className={`grid gap-5 sm:grid-cols-2 lg:gap-6 ${narrow ? "2xl:grid-cols-3" : "xl:grid-cols-3"}`}>
      {cars.map((car, i) => (
        <motion.li key={car.id} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, delay: (i % 3) * 0.08, ease: [0.16, 0.84, 0.24, 1] }}>
          <CarCard car={car} contact={contact} eager={i < 2} />
        </motion.li>
      ))}
    </ul>
  );
}
