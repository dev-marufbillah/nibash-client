"use client";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

interface LenisHandle {
  stop: () => void;
  start: () => void;
  scrollTo: (target: number, options?: { immediate?: boolean }) => void;
}

declare global {
  interface Window {
    __nibashLenis?: LenisHandle;
  }
}

function RouteScroller() {
  const pathname = usePathname();
  const lenis = useLenis();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname, lenis]);
  return null;
}

/** Lenis smooth scrolling, disabled for reduced-motion visitors. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    if (lenisRef.current?.lenis) window.__nibashLenis = lenisRef.current.lenis as unknown as LenisHandle;
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ lerp: 0.09, smoothWheel: !reduce, syncTouch: false }}
    >
      <Suspense fallback={null}>
        <RouteScroller />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
