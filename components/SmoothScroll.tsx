"use client";
import "lenis/dist/lenis.css";
import { MotionConfig, useReducedMotion } from "motion/react";
import { ReactLenis } from "lenis/react";

/** Smooth wheel scrolling on computers. Phones keep their own natural scrolling. */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const still = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      {!still && <ReactLenis root options={{ lerp: 0.11, anchors: { offset: -80 } }} />}
      {children}
    </MotionConfig>
  );
}
