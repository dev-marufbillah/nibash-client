"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { brandConfig } from "@/config/brand";

const SEEN_KEY = "nibash-preloader-seen";

/**
 * Short first-visit intro. It never renders on the server and dismisses
 * itself on a timer, so page content is never trapped behind it.
 */
export function Preloader() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (reduce) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const frame = window.requestAnimationFrame(() => setShow(true));
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      setShow(false);
      root.style.overflow = previousOverflow;
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* private mode — simply show it again next visit */
      }
    }, 1500);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      root.style.overflow = previousOverflow;
    };
  }, [reduce]);

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.65, 0, 0.35, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-paper"
          aria-hidden="true"
        >
          <svg viewBox="0 0 72 72" className="h-20 w-20" fill="none">
            <motion.path
              d="M12 21 L36 8 L60 21"
              stroke="var(--bronze)"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.05 }}
            />
            <motion.path
              d="M20 58 V35 a16 16 0 0 1 32 0 V58"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.25 }}
            />
            <motion.path
              d="M27.5 58 V34 L44.5 58 V34"
              stroke="var(--bronze)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.45 }}
            />
          </svg>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
            className="mt-5 font-display text-sm tracking-[0.42em] uppercase"
          >
            {brandConfig.name}
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.75 }}
            className="mt-2 text-[9px] font-semibold tracking-[0.6em] text-bronze uppercase"
          >
            {brandConfig.descriptor}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: "easeOut" }}
            className="absolute bottom-8 left-8 font-display text-4xl font-light uppercase leading-none tracking-[0.08em] sm:left-12 sm:text-6xl"
          >
            {brandConfig.name}
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
