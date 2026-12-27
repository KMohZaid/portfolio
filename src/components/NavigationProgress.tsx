"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(100);
    const clear = window.setTimeout(() => setProgress(0), 250);
    return () => window.clearTimeout(clear);
  }, [pathname]);

  useEffect(() => {
    let advanceTimer: number | undefined;
    const start = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.href === window.location.href || link.target === "_blank" || link.hasAttribute("download")) return;
      setProgress(35);
      if (advanceTimer) window.clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(() => setProgress((value) => value ? Math.max(value, 75) : 0), 250);
    };
    document.addEventListener("click", start, true);
    return () => { document.removeEventListener("click", start, true); if (advanceTimer) window.clearTimeout(advanceTimer); };
  }, []);

  return <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-0.5"><div className="h-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/.8)] transition-[width,opacity] duration-200" style={{ width: `${progress}%`, opacity: progress ? 1 : 0 }} /></div>;
}
