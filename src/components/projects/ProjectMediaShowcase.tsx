"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Layers,
  Monitor,
  Pause,
  Play,
  Smartphone,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ProjectMediaItem } from "@/lib/projects/types";

interface ProjectMediaShowcaseProps {
  projectName: string;
  media: ProjectMediaItem[];
  compact?: boolean;
  /** Showcase prominently across top of a full project card */
  hero?: boolean;
}

const SLIDESHOW_INTERVAL_MS = 5500;
const SWAP_DURATION_S = 0.82;

export function ProjectMediaShowcase({
  projectName,
  media,
  compact = false,
  hero = false,
}: ProjectMediaShowcaseProps) {
  const [mounted, setMounted] = useState(false);
  const [rawIndex, setRawIndex] = useState(0);
  const [swapState, setSwapState] = useState<{ id: string; dir: 1 | -1; nonce: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timerKey, setTimerKey] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const total = media.length;
  const activeIndex = total > 0 ? ((rawIndex % total) + total) % total : 0;
  const isStacked = total > 1;

  const setActiveIndex = useCallback(
    (next: number, direction: 1 | -1) => {
      if (total <= 1) return;
      const wrapped = ((next % total) + total) % total;
      const movingId = direction > 0 ? media[activeIndex]?.id : media[wrapped]?.id;
      if (movingId) {
        setSwapState((prev) => ({ id: movingId, dir: direction, nonce: (prev?.nonce ?? 0) + 1 }));
      }
      setRawIndex(wrapped);
      setTimerKey((k) => k + 1);
    },
    [activeIndex, media, total],
  );

  const handleNext = useCallback(() => {
    setActiveIndex(activeIndex + 1, 1);
  }, [activeIndex, setActiveIndex]);

  const handlePrev = useCallback(() => {
    setActiveIndex(activeIndex - 1, -1);
  }, [activeIndex, setActiveIndex]);

  // Auto-swap slideshow timer (pauses on hover, manual pause, or fullscreen lightbox)
  const autoPlayRunning = isStacked && !isHovered && !isPaused && !lightboxOpen;
  useEffect(() => {
    if (!autoPlayRunning) return;
    const id = window.setTimeout(() => {
      handleNext();
    }, SLIDESHOW_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [autoPlayRunning, timerKey, activeIndex, handleNext]);

  // Keyboard & body scroll lock for fullscreen page lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      else if (event.key === "ArrowRight") handleNext();
      else if (event.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, handleNext, handlePrev]);

  if (!total) return null;

  const activeItem = media[activeIndex];
  const hasDesktop = media.some((item) => item.device === "desktop");
  const hasMobile = media.some((item) => item.device === "mobile");
  const isMixed = hasDesktop && hasMobile;

  const orderedStack = media.map((_, offset) => {
    const idx = (activeIndex + offset) % total;
    return { item: media[idx], originalIndex: idx, depth: offset };
  });

  const visibleStack = orderedStack.slice(0, Math.min(3, orderedStack.length)).reverse();

  // Consistent stage height so mixed Desktop + Mobile slides never jump the layout
  const stageHeightClass = compact
    ? hasMobile
      ? "h-[340px] sm:h-[372px]"
      : "h-[260px] sm:h-[290px]"
    : hero
      ? hasMobile
        ? "h-[468px] sm:h-[548px] md:h-[584px]"
        : "h-[360px] sm:h-[460px] md:h-[500px]"
      : hasMobile
        ? "h-[430px] sm:h-[490px]"
        : "h-[340px] sm:h-[410px]";

  const mobileFrameSizeClass = compact
    ? "h-[312px] w-[160px] sm:h-[344px] sm:w-[176px]"
    : hero
      ? "h-[436px] w-[224px] sm:h-[516px] sm:w-[264px] md:h-[552px] md:w-[282px]"
      : "h-[400px] w-[206px] sm:h-[460px] sm:w-[236px]";

  const desktopFrameSizeClass = compact
    ? "w-full max-w-[490px] aspect-[16/10]"
    : hero
      ? "w-full max-w-[900px] aspect-[16/9]"
      : "w-full max-w-[760px] aspect-[16/9.2]";

  const lightboxNode = (
    <AnimatePresence>
      {lightboxOpen && activeItem && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} full screen preview`}
          className="fixed inset-0 z-[200] flex h-screen w-screen flex-col bg-black/92 backdrop-blur-md"
        >
          {/* Fullscreen top bar */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-black/60 px-4 py-3.5 sm:px-6"
          >
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-semibold text-white sm:text-base">
                {projectName}
                {activeItem.caption ? (
                  <span className="font-normal text-white/65"> · {activeItem.caption}</span>
                ) : null}
              </p>
              <p className="font-mono text-xs text-white/55">
                {activeItem.device === "desktop" ? "Desktop UI" : "Mobile UI"}
                {isStacked ? ` · ${activeIndex + 1} / ${total}` : ""}
                <span className="hidden sm:inline"> · Press Esc to close</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen preview"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-primary hover:bg-primary"
            >
              <X size={18} />
            </button>
          </div>

          {/* Fullscreen image canvas with edge click navigation */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8">
            {isStacked && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handlePrev();
                }}
                aria-label="Previous screenshot"
                className="group/lb-prev absolute inset-y-0 left-0 z-20 flex w-16 items-center justify-start pl-3 sm:w-28 sm:pl-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-all group-hover/lb-prev:scale-105 group-hover/lb-prev:border-primary group-hover/lb-prev:bg-primary">
                  <ChevronLeft size={22} />
                </span>
              </button>
            )}

            <AnimatePresence mode="wait">
              <motion.img
                key={activeItem.id}
                src={activeItem.url}
                alt={activeItem.alt || activeItem.caption || projectName}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                onClick={(event) => event.stopPropagation()}
                className={`max-h-[84vh] max-w-[92vw] rounded-xl border border-white/10 bg-zinc-950 object-contain shadow-2xl ${
                  activeItem.device === "mobile" ? "max-w-[520px]" : ""
                }`}
              />
            </AnimatePresence>

            {isStacked && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleNext();
                }}
                aria-label="Next screenshot"
                className="group/lb-next absolute inset-y-0 right-0 z-20 flex w-16 items-center justify-end pr-3 sm:w-28 sm:pr-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-all group-hover/lb-next:scale-105 group-hover/lb-next:border-primary group-hover/lb-next:bg-primary">
                  <ChevronRight size={22} />
                </span>
              </button>
            )}
          </div>

          {/* Fullscreen dot strip */}
          {isStacked && (
            <div
              onClick={(event) => event.stopPropagation()}
              className="flex shrink-0 items-center justify-center gap-2 pb-5"
            >
              {media.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx, idx >= activeIndex ? 1 : -1)}
                  aria-label={`Jump to screenshot ${idx + 1}: ${item.caption || projectName}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeIndex ? "w-7 bg-primary" : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div
        className="relative flex flex-col gap-3"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Top bar: Active viewport indicator + unified slideshow controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 font-mono text-[11px] text-foreground">
              {activeItem.device === "desktop" ? (
                <Monitor size={12} className="text-primary" />
              ) : (
                <Smartphone size={12} className="text-primary" />
              )}
              <span>{activeItem.device === "desktop" ? "Desktop UI" : "Mobile UI"}</span>
            </span>
            {isMixed && (
              <span className="hidden items-center gap-1 font-mono text-[11px] text-muted-foreground sm:inline-flex">
                <span>Desktop &amp; Mobile in one deck</span>
              </span>
            )}
          </div>

          {isStacked && (
            <div className="flex items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                <Layers size={12} className="text-primary" />
                {activeIndex + 1}/{total}
              </span>
              <button
                type="button"
                onClick={() => setIsPaused((value) => !value)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                title={isPaused ? "Resume auto-swap" : "Pause auto-swap"}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {isPaused ? <Play size={12} /> : <Pause size={12} />}
              </button>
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

        {/* Unified Showcase Stage (Desktop & Mobile cards flow together in one deck) */}
        <div
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/30 px-3 sm:px-6 ${stageHeightClass}`}
        >
          {/* Full-height left & right edge click zones for prev/next */}
          {isStacked && (
            <>
              <button
                type="button"
                aria-label={`Previous ${projectName} screenshot`}
                onClick={handlePrev}
                className="group/edge-l absolute inset-y-0 left-0 z-40 flex w-[18%] items-center justify-start pl-2.5 sm:w-[16%] sm:pl-4"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground opacity-75 shadow-md backdrop-blur-sm transition-all group-hover/edge-l:scale-105 group-hover/edge-l:border-primary group-hover/edge-l:bg-primary group-hover/edge-l:text-white group-hover/edge-l:opacity-100">
                  <ChevronLeft size={17} />
                </span>
              </button>
              <button
                type="button"
                aria-label={`Next ${projectName} screenshot`}
                onClick={handleNext}
                className="group/edge-r absolute inset-y-0 right-0 z-40 flex w-[18%] items-center justify-end pr-2.5 sm:w-[16%] sm:pr-4"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground opacity-75 shadow-md backdrop-blur-sm transition-all group-hover/edge-r:scale-105 group-hover/edge-r:border-primary group-hover/edge-r:bg-primary group-hover/edge-r:text-white group-hover/edge-r:opacity-100">
                  <ChevronRight size={17} />
                </span>
              </button>
            </>
          )}

          {/* Stacked deck items */}
          {visibleStack.map(({ item, depth }) => {
            const isFront = depth === 0;
            const isMobileCard = item.device === "mobile";
            const frontIsMobile = activeItem.device === "mobile";
            const isMismatchedBack = !isFront && isMobileCard !== frontIsMobile;

            const baseX = isMobileCard ? depth * (compact ? 22 : 30) : 0;
            const baseY = isMobileCard ? depth * 6 : depth * (compact ? 10 : 14);
            const baseScale = isMismatchedBack
              ? isMobileCard
                ? 0.84
                : 0.72
              : 1 - depth * (isMobileCard ? 0.055 : 0.042);
            const baseRotate = isFront
              ? 0
              : isMobileCard
                ? depth === 1
                  ? 3.5
                  : 6.5
                : depth === 1
                  ? 1.25
                  : -1.25;
            const baseOpacity = isFront
              ? 1
              : isMismatchedBack
                ? depth === 1
                  ? 0.34
                  : 0.16
                : depth === 1
                  ? 0.58
                  : 0.3;

            const isSwappingBack = swapState?.id === item.id && swapState.dir === 1 && !isFront;
            const isSwappingFront = swapState?.id === item.id && swapState.dir === -1 && isFront;
            const swapArc = compact ? 92 : 136;

            return (
              <motion.div
                key={`${item.id}-${isSwappingBack || isSwappingFront ? swapState?.nonce : 0}`}
                animate={{
                  opacity: baseOpacity,
                  x: isSwappingBack
                    ? [0, swapArc, baseX]
                    : isSwappingFront
                      ? [baseX, -swapArc, 0]
                      : baseX,
                  y: isSwappingBack
                    ? [0, -16, baseY]
                    : isSwappingFront
                      ? [20, -14, 0]
                      : baseY,
                  scale: isSwappingBack
                    ? [1, 0.95, baseScale]
                    : isSwappingFront
                      ? [0.9, 1.02, 1]
                      : baseScale,
                  rotate: isSwappingBack
                    ? [0, isMobileCard ? 8 : 5, baseRotate]
                    : isSwappingFront
                      ? [4, isMobileCard ? -8 : -5, 0]
                      : baseRotate,
                  zIndex: 30 - depth * 10,
                }}
                transition={{
                  duration: isSwappingBack || isSwappingFront ? SWAP_DURATION_S : 0.56,
                  ease: [0.22, 0.85, 0.28, 1],
                }}
                onClick={isFront ? () => setLightboxOpen(true) : handleNext}
                className={`absolute flex cursor-pointer flex-col overflow-hidden shadow-2xl ${
                  isMobileCard
                    ? `group/phone rounded-[1.85rem] border-[3px] bg-zinc-950 ${mobileFrameSizeClass} ${
                        isFront
                          ? "border-zinc-700 hover:border-primary dark:border-zinc-600"
                          : "border-zinc-800"
                      }`
                    : `group/frame rounded-xl border bg-card ${desktopFrameSizeClass} ${
                        isFront
                          ? "border-border shadow-primary/10 hover:border-primary/60"
                          : "border-border/70"
                      }`
                }`}
              >
                {isMobileCard ? (
                  <>
                    {/* Phone top speaker bar */}
                    <div className="flex shrink-0 items-center justify-center bg-zinc-950 py-1.5">
                      <span className="h-1.5 w-12 rounded-full bg-zinc-800" />
                    </div>
                    {isFront && isStacked && (
                      <div className="h-[2px] w-full shrink-0 overflow-hidden bg-zinc-800">
                        {autoPlayRunning ? (
                          <motion.div
                            key={`progress-${activeIndex}-${timerKey}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: SLIDESHOW_INTERVAL_MS / 1000, ease: "linear" }}
                            className="h-full origin-left bg-gradient-to-r from-primary to-accent"
                          />
                        ) : (
                          <div className="h-full w-full bg-primary/35" />
                        )}
                      </div>
                    )}
                    <div className="relative min-h-0 flex-1 overflow-hidden bg-zinc-950">
                      <img
                        src={item.url}
                        alt={item.alt || item.caption || `${projectName} mobile screenshot`}
                        loading="lazy"
                        className={`h-full w-full object-contain object-center transition-transform duration-500 ${
                          isFront ? "group-hover/phone:scale-[1.015]" : "brightness-75"
                        }`}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Desktop window chrome bar */}
                    <div className="flex shrink-0 items-center justify-between border-b border-border bg-secondary/60 px-3.5 py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-terminal-red" />
                        <span className="h-2.5 w-2.5 rounded-full bg-terminal-yellow" />
                        <span className="h-2.5 w-2.5 rounded-full bg-terminal-green" />
                      </div>
                      <span className="max-w-[65%] truncate font-mono text-[11px] text-muted-foreground">
                        {item.caption || projectName}
                      </span>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setLightboxOpen(true);
                        }}
                        aria-label="Open full screen preview"
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:bg-primary/15 hover:text-primary"
                      >
                        <Expand size={11} />
                      </button>
                    </div>

                    {isFront && isStacked && (
                      <div className="h-[2px] w-full shrink-0 overflow-hidden bg-border/50">
                        {autoPlayRunning ? (
                          <motion.div
                            key={`progress-${activeIndex}-${timerKey}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: SLIDESHOW_INTERVAL_MS / 1000, ease: "linear" }}
                            className="h-full origin-left bg-gradient-to-r from-primary to-accent"
                          />
                        ) : (
                          <div className="h-full w-full bg-primary/30" />
                        )}
                      </div>
                    )}

                    <div className="relative min-h-0 flex-1 overflow-hidden bg-[#09090d]">
                      <img
                        src={item.url}
                        alt={item.alt || item.caption || `${projectName} screenshot`}
                        loading="lazy"
                        className={`h-full w-full object-contain object-center transition-transform duration-500 ${
                          isFront ? "group-hover/frame:scale-[1.015]" : "brightness-75"
                        }`}
                      />
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Bottom caption + unified deck step dots */}
        {(activeItem?.caption || isStacked) && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <p className="truncate font-mono text-xs text-muted-foreground">
              {activeItem?.caption || `${projectName} preview`}
            </p>
            {isStacked && (
              <div className="flex items-center gap-1.5">
                {media.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    title={`${item.device === "desktop" ? "Desktop" : "Mobile"}: ${item.caption || projectName}`}
                    aria-label={`View screenshot ${idx + 1}: ${item.caption || projectName}`}
                    onClick={() => setActiveIndex(idx, idx >= activeIndex ? 1 : -1)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-6 bg-primary"
                        : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/70"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Render Fullscreen Page Lightbox via Portal directly on document.body */}
      {mounted ? createPortal(lightboxNode, document.body) : null}
    </>
  );
}
