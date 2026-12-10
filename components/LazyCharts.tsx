"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps, type ComponentType } from "react";

const box = (h: number) => () => <div className="card animate-pulse bg-slate-50" style={{ height: h }} aria-hidden />;

const WinPctInner = dynamic(() => import("./Charts").then((m) => m.WinPctChart), { ssr: false, loading: box(300) });
const GroupedBarsInner = dynamic(() => import("./Charts").then((m) => m.GroupedBars), { ssr: false, loading: box(360) });

/**
 * Recharts is large. Charts are downloaded and rendered only when they come near the viewport,
 * so they do not compete with the rest of the page while it loads.
 */
function whenVisible<P extends object>(Inner: ComponentType<P>, height: number) {
  function Visible(props: P) {
    const ref = useRef<HTMLDivElement>(null);
    const [show, setShow] = useState(false);
    useEffect(() => {
      const el = ref.current;
      if (!el || show) return;
      if (!("IntersectionObserver" in window)) { setShow(true); return; }
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { setShow(true); io.disconnect(); }
      }, { rootMargin: "200px" });
      io.observe(el);
      return () => io.disconnect();
    }, [show]);
    return <div ref={ref} style={{ minHeight: height }}>{show ? <Inner {...props} /> : box(height)()}</div>;
  }
  return Visible;
}

export const WinPctChart = whenVisible(WinPctInner as ComponentType<ComponentProps<typeof WinPctInner>>, 300);
export const GroupedBars = whenVisible(GroupedBarsInner as ComponentType<ComponentProps<typeof GroupedBarsInner>>, 360);
