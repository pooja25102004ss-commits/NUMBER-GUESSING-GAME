import { useEffect, useRef, useState } from "react";

export default function AnimatedCounter({ value, decimals = 0, suffix = "", duration = 700 }) {
  const [display, setDisplay] = useState(typeof value === "number" ? value : 0);
  const prevRef = useRef(typeof value === "number" ? 0 : 0);

  useEffect(() => {
    if (typeof value !== "number" || Number.isNaN(value)) {
      return undefined;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplay(value);
      prevRef.current = value;
      return undefined;
    }

    const start = prevRef.current;
    const end = value;
    const diff = end - start;
    if (diff === 0) {
      setDisplay(end);
      return undefined;
    }

    let rafId;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(start + diff * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = end;
      }
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  if (value === null || value === undefined || typeof value !== "number") {
    return "—";
  }

  return `${display.toFixed(decimals)}${suffix}`;
}
