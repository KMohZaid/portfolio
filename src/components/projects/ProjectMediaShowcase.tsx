"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Layers, Monitor, Smartphone, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ProjectMediaDevice, ProjectMediaItem } from "@/lib/projects/types";

interface ProjectMediaShowcaseProps {
  projectName: string;
  media: ProjectMediaItem[];
  compact?: boolean;
}

export function ProjectMediaShowcase({
  projectName,
  media,
  compact = false,
}: ProjectMediaShowcaseProps) {
  const desktopItems = useMemo(() => media.filter((item) => item.device === "desktop"), [media]);
  const mobileItems = useMemo(() => media.filter((item) => item.device === "mobile"), [media]);
  const hasDesktop = desktopItems.length > 0;
  const hasMobile = mobileItems.length > 0;
  const hasBoth = hasDesktop && hasMobile;

  const [activeDevice, setActiveDevice] = useState<ProjectMediaDevice>(
    hasDesktop ? "desktop" : "mobile",
  );
  const [desktopIndex, setDesktopIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [swapState, setSwapState] = useState<{ id: string; dir: 1 | -1; nonce: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (activeDevice === "desktop" && !hasDesktop && hasMobile) setActiveDevice("mobile");
    if (activeDevice === "mobile" && !hasMobile && hasDesktop) setActiveDevice("desktop");
  }, [activeDevice, hasDesktop, hasMobile]);

  const currentItems = activeDevice === "desktop" ? desktopItems : mobileItems;
  const rawIndex = activeDevice === "desktop" ? desktopIndex : mobileIndex;
  const activeIndex = currentItems.length > 0 ? ((rawIndex % currentItems.length) + currentItems.length) % currentItems.length : 0;

  const setActiveIndex = useCallback(
    (next: number, direction: 1 | -1) => {
      if (currentItems.length <= 1) return;
      const wrapped = ((next % currentItems.length) + currentItems.length) % currentItems.length;
      const movingId = direction > 0 ? currentItems[activeIndex]?.id : currentItems[wrapped]?.id;
      if (movingId) {
        setSwapState((prev) => ({ id: movingId, dir: direction, nonce: (prev?.nonce ?? 0) + 1 }));
      }
      if (activeDevice === "desktop") setDesktopIndex(wrapped);
      else setMobileIndex(wrapped);
    },
    [activeDevice, activeIndex, currentItems],
  );

  const handleNext = useCallback(() => {
    setActiveIndex(activeIndex + 1, 1);
  }, [activeIndex, setActiveIndex]);

  const handlePrev = useCallback(() => {
    setActiveIndex(activeIndex - 1, -1);
  }, [activeIndex, setActiveIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      else if (event.key === "ArrowRight") handleNext();
      else if (event.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, handleNext, handlePrev]);

  if (!media.length) return null;

  const activeItem = currentItems[activeIndex];
  const isStacked = currentItems.length > 1;

  // Order cards from front (0) to back (n - 1) so the stack visually sits behind the active image
  const orderedStack = currentItems.map((_, offset) => {
    const idx = (activeIndex + offset) % currentItems.length;
    return { item: currentItems[idx], originalIndex: idx, depth: offset };
  });

  const visibleStack = orderedStack.slice(0, Math.min(3, orderedStack.length)).reverse();

  return (
    <>
      <div className="relative flex flex-col gap-3">
        {/* Top bar: Desktop/Mobile switcher and/or Stack info */}
        {(hasBoth || isStacked) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hasBoth ? (
              <div
                role="tablist"
                aria-label={`${projectName} preview layout`}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-background/90 p-1 backdrop-blur-sm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDevice === "desktop"}
                  onClick={() => setActiveDevice("desktop")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-all ${
                    activeDevice === "desktop"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Monitor size={13} />
                  <span>Desktop</span>
                  {desktopItems.length > 1 && (
                    <span className="opacity-75">({desktopItems.length})</span>
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDevice === "mobile"}
                  onClick={() => setActiveDevice("mobile")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-all ${
                    activeDevice === "mobile"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Smartphone size={13} />
                  <span>Mobile</span>
                  {mobileItems.length > 1 && (
                    <span className="opacity-75">({mobileItems.length})</span>
                  )}
                </button>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                {activeDevice === "desktop" ? <Monitor size={12} /> : <Smartphone size={12} />}
                <span>
                  {activeDevice === "desktop" ? "Desktop UI" : "Mobile UI"}
                  {isStacked ? ` · ${currentItems.length} views` : ""}
                </span>
              </span>
            )}

            {isStacked && (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                  <Layers size={12} className="text-primary" />
                  {activeIndex + 1}/{currentItems.length}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={`Previous ${projectName} screenshot`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={`Next ${projectName} screenshot`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Viewport stage */}
        <AnimatePresence mode="wait">
          {activeDevice === "desktop" ? (
            <motion.div
              key="desktop-stage"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={`relative w-full ${isStacked ? (compact ? "pb-5 pt-2" : "pb-7 pt-3") : ""}`}
            >
              <div
                className={`relative w-full ${
                  compact ? "aspect-[16/10]" : "aspect-[16/9.5] sm:aspect-[16/9]"
                }`}
              >
                {visibleStack.map(({ item, depth }) => {
                  const isFront = depth === 0;
                  const translateY = depth * (compact ? 10 : 14);
                  const scale = 1 - depth * 0.045;
                  const rotateZ = depth === 0 ? 0 : depth === 1 ? 1.2 : -1.2;
                  const opacity = isFront ? 1 : depth === 1 ? 0.62 : 0.34;
                  const isSwappingBack = swapState?.id === item.id && swapState.dir === 1 && !isFront;
                  const isSwappingFront = swapState?.id === item.id && swapState.dir === -1 && isFront;

                  return (
                    <motion.div
                      key={`${item.id}-${isSwappingBack || isSwappingFront ? swapState?.nonce : 0}`}
                      animate={{
                        opacity,
                        x: isSwappingBack ? [0, 96, 0] : isSwappingFront ? [0, -96, 0] : 0,
                        y: isSwappingBack ? [0, -14, translateY] : isSwappingFront ? [24, -10, 0] : translateY,
                        scale: isSwappingBack ? [1, 0.96, scale] : isSwappingFront ? [0.92, 1.02, 1] : scale,
                        rotate: isSwappingBack ? [0, 4.5, rotateZ] : isSwappingFront ? [-4, -4.5, 0] : rotateZ,
                        zIndex: 30 - depth * 10,
                      }}
                      transition={{
                        duration: isSwappingBack || isSwappingFront ? 0.48 : 0.36,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={isFront ? () => setLightboxOpen(true) : handleNext}
                      className={`group/frame absolute inset-0 flex flex-col overflow-hidden rounded-xl border bg-card shadow-xl ${
                        isFront
                          ? "cursor-pointer border-border/90 shadow-primary/10 hover:border-primary/60"
                          : "cursor-pointer border-border/70"
                      }`}
                    >
                      {/* Window chrome bar */}
                      <div className="flex shrink-0 items-center justify-between border-b border-border/80 bg-secondary/70 px-3 py-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-terminal-red/85" />
                          <span className="h-2.5 w-2.5 rounded-full bg-terminal-yellow/85" />
                          <span className="h-2.5 w-2.5 rounded-full bg-terminal-green/85" />
                        </div>
                        <span className="max-w-[65%] truncate font-mono text-[10px] text-muted-foreground">
                          {item.caption || projectName}
                        </span>
                        <span className="inline-flex items-center text-muted-foreground opacity-60 transition-opacity group-hover/frame:opacity-100">
                          <Expand size={11} />
                        </span>
                      </div>

                      {/* Image canvas */}
                      <div className="relative min-h-0 flex-1 overflow-hidden bg-zinc-950">
                        <img
                          src={item.url}
                          alt={item.alt || item.caption || `${projectName} screenshot`}
                          loading="lazy"
                          className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                            isFront ? "group-hover/frame:scale-[1.02]" : "brightness-75"
                          }`}
                        />
                        {isFront && (
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/55 to-transparent opacity-0 transition-opacity duration-300 group-hover/frame:opacity-100" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="mobile-stage"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-gradient-to-br from-primary/10 via-card to-accent/10 ${
                compact ? "py-5" : "py-7"
              }`}
            >
              <div
                className={`relative ${
                  compact ? "h-[280px] w-[150px]" : "h-[360px] w-[192px] sm:h-[390px] sm:w-[208px]"
                }`}
              >
                {visibleStack.map(({ item, depth }) => {
                  const isFront = depth === 0;
                  const translateX = depth * 18;
                  const translateY = depth * 6;
                  const scale = 1 - depth * 0.06;
                  const rotateZ = depth === 0 ? 0 : depth === 1 ? 3.5 : 6.5;
                  const opacity = isFront ? 1 : depth === 1 ? 0.6 : 0.3;
                  const isSwappingBack = swapState?.id === item.id && swapState.dir === 1 && !isFront;
                  const isSwappingFront = swapState?.id === item.id && swapState.dir === -1 && isFront;

                  return (
                    <motion.div
                      key={`${item.id}-${isSwappingBack || isSwappingFront ? swapState?.nonce : 0}`}
                      animate={{
                        opacity,
                        x: isSwappingBack ? [0, 84, translateX] : isSwappingFront ? [translateX, -84, 0] : translateX,
                        y: isSwappingBack ? [0, -10, translateY] : isSwappingFront ? [14, -8, 0] : translateY,
                        scale: isSwappingBack ? [1, 0.95, scale] : isSwappingFront ? [0.9, 1.02, 1] : scale,
                        rotate: isSwappingBack ? [0, 8, rotateZ] : isSwappingFront ? [4, -7, 0] : rotateZ,
                        zIndex: 30 - depth * 10,
                      }}
                      transition={{
                        duration: isSwappingBack || isSwappingFront ? 0.46 : 0.34,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={isFront ? () => setLightboxOpen(true) : handleNext}
                      className={`group/phone absolute inset-0 flex cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border-[3px] bg-zinc-950 shadow-2xl ${
                        isFront
                          ? "border-zinc-700 hover:border-primary/80 dark:border-zinc-600"
                          : "border-zinc-800"
                      }`}
                    >
                      {/* Phone top notch pill */}
                      <div className="flex shrink-0 items-center justify-center bg-zinc-950 py-1.5">
                        <span className="h-1.5 w-12 rounded-full bg-zinc-800" />
                      </div>
                      <div className="relative min-h-0 flex-1 overflow-hidden bg-zinc-950">
                        <img
                          src={item.url}
                          alt={item.alt || item.caption || `${projectName} mobile screenshot`}
                          loading="lazy"
                          className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                            isFront ? "group-hover/phone:scale-[1.03]" : "brightness-75"
                          }`}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom caption + deck step dots */}
        {(activeItem?.caption || isStacked) && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <p className="truncate font-mono text-xs text-muted-foreground">
              {activeItem?.caption || `${projectName} preview`}
            </p>
            {isStacked && (
              <div className="flex items-center gap-1.5">
                {currentItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View screenshot ${idx + 1}: ${item.caption || projectName}`}
                    onClick={() => setActiveIndex(idx, idx >= activeIndex ? 1 : -1)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-5 bg-primary"
                        : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/70"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm md:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(event) => event.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-semibold text-foreground">
                    {projectName}
                    {activeItem.caption ? ` · ${activeItem.caption}` : ""}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {activeDevice === "desktop" ? "Desktop view" : "Mobile view"}
                    {isStacked ? ` · ${activeIndex + 1} of ${currentItems.length}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isStacked && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous image"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next image"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close lightbox"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-zinc-950 p-3 sm:p-5">
                <img
                  src={activeItem.url}
                  alt={activeItem.alt || activeItem.caption || projectName}
                  className={`max-h-[75vh] w-auto rounded-lg object-contain ${
                    activeDevice === "mobile" ? "max-w-[360px]" : "max-w-full"
                  }`}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
