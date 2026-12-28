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
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { ProjectMediaDevice, ProjectMediaItem } from "@/lib/projects/types";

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
  const desktopItems = useMemo(() => media.filter((item) => item.device === "desktop"), [media]);
  const mobileItems = useMemo(() => media.filter((item) => item.device === "mobile"), [media]);
  const hasDesktop = desktopItems.length > 0;
  const hasMobile = mobileItems.length > 0;
  const hasBoth = hasDesktop && hasMobile;

  const [mounted, setMounted] = useState(false);
  const [activeDevice, setActiveDevice] = useState<ProjectMediaDevice>(
    hasDesktop ? "desktop" : "mobile",
  );
  const [desktopIndex, setDesktopIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [swapState, setSwapState] = useState<{ id: string; dir: 1 | -1; nonce: number } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timerKey, setTimerKey] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeDevice === "desktop" && !hasDesktop && hasMobile) setActiveDevice("mobile");
    if (activeDevice === "mobile" && !hasMobile && hasDesktop) setActiveDevice("desktop");
  }, [activeDevice, hasDesktop, hasMobile]);

  const currentItems = activeDevice === "desktop" ? desktopItems : mobileItems;
  const rawIndex = activeDevice === "desktop" ? desktopIndex : mobileIndex;
  const activeIndex =
    currentItems.length > 0
      ? ((rawIndex % currentItems.length) + currentItems.length) % currentItems.length
      : 0;
  const isStacked = currentItems.length > 1;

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
      setTimerKey((k) => k + 1);
    },
    [activeDevice, activeIndex, currentItems],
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
  }, [autoPlayRunning, timerKey, activeDevice, activeIndex, handleNext]);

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

  if (!media.length) return null;

  const activeItem = currentItems[activeIndex];

  const orderedStack = currentItems.map((_, offset) => {
    const idx = (activeIndex + offset) % currentItems.length;
    return { item: currentItems[idx], originalIndex: idx, depth: offset };
  });

  const visibleStack = orderedStack.slice(0, Math.min(3, orderedStack.length)).reverse();

  const desktopAspect = compact
    ? "aspect-[16/10]"
    : hero
      ? "aspect-[16/9] md:aspect-[16/8.6]"
      : "aspect-[16/9.5] sm:aspect-[16/9]";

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
                {activeDevice === "desktop" ? "Desktop UI" : "Mobile UI"}
                {isStacked ? ` · ${activeIndex + 1} / ${currentItems.length}` : ""}
                <span className="hidden sm:inline"> · Press Esc to close</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {hasBoth && (
                <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => setActiveDevice("desktop")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                      activeDevice === "desktop"
                        ? "bg-primary text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    <Monitor size={13} />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDevice("mobile")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                      activeDevice === "mobile"
                        ? "bg-primary text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    <Smartphone size={13} />
                    <span>Mobile</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-primary hover:bg-primary"
              >
                <X size={18} />
              </button>
            </div>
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
                key={`${activeDevice}-${activeItem.id}`}
                src={activeItem.url}
                alt={activeItem.alt || activeItem.caption || projectName}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                onClick={(event) => event.stopPropagation()}
                className={`max-h-[82vh] max-w-[92vw] rounded-xl border border-white/10 bg-zinc-950 object-contain shadow-2xl ${
                  activeDevice === "mobile" ? "max-w-[540px]" : ""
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
              {currentItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx, idx >= activeIndex ? 1 : -1)}
                  aria-label={`Jump to screenshot ${idx + 1}`}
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
        {/* Top bar: Desktop/Mobile switcher and/or Stack slideshow controls */}
        {(hasBoth || isStacked) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hasBoth ? (
              <div
                role="tablist"
                aria-label={`${projectName} preview layout`}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/70 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDevice === "desktop"}
                  onClick={() => {
                    setActiveDevice("desktop");
                    setTimerKey((k) => k + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-all ${
                    activeDevice === "desktop"
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Monitor size={13} />
                  <span>Desktop</span>
                  {desktopItems.length > 1 && (
                    <span className="opacity-80">({desktopItems.length})</span>
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDevice === "mobile"}
                  onClick={() => {
                    setActiveDevice("mobile");
                    setTimerKey((k) => k + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-all ${
                    activeDevice === "mobile"
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Smartphone size={13} />
                  <span>Mobile</span>
                  {mobileItems.length > 1 && (
                    <span className="opacity-80">({mobileItems.length})</span>
                  )}
                </button>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                {activeDevice === "desktop" ? <Monitor size={12} className="text-primary" /> : <Smartphone size={12} className="text-primary" />}
                <span>
                  {activeDevice === "desktop" ? "Desktop UI" : "Mobile UI"}
                  {isStacked ? ` · ${currentItems.length} views` : ""}
                </span>
              </span>
            )}

            {isStacked && (
              <div className="flex items-center gap-1.5">
                <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                  <Layers size={12} className="text-primary" />
                  {activeIndex + 1}/{currentItems.length}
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
        )}

        {/* Viewport stage */}
        <AnimatePresence mode="wait">
          {activeDevice === "desktop" ? (
            <motion.div
              key="desktop-stage"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className={`relative w-full ${isStacked ? (compact ? "pb-6 pt-2" : "pb-8 pt-3") : ""}`}
            >
              <div className={`relative w-full ${desktopAspect}`}>
                {visibleStack.map(({ item, depth }) => {
                  const isFront = depth === 0;
                  const translateY = depth * (compact ? 11 : 16);
                  const scale = 1 - depth * 0.042;
                  const rotateZ = depth === 0 ? 0 : depth === 1 ? 1.25 : -1.25;
                  const opacity = isFront ? 1 : depth === 1 ? 0.6 : 0.32;
                  const isSwappingBack = swapState?.id === item.id && swapState.dir === 1 && !isFront;
                  const isSwappingFront = swapState?.id === item.id && swapState.dir === -1 && isFront;
                  const swapArc = compact ? 96 : 138;

                  return (
                    <motion.div
                      key={`${item.id}-${isSwappingBack || isSwappingFront ? swapState?.nonce : 0}`}
                      animate={{
                        opacity,
                        x: isSwappingBack ? [0, swapArc, 0] : isSwappingFront ? [0, -swapArc, 0] : 0,
                        y: isSwappingBack
                          ? [0, -18, translateY]
                          : isSwappingFront
                            ? [26, -14, 0]
                            : translateY,
                        scale: isSwappingBack
                          ? [1, 0.96, scale]
                          : isSwappingFront
                            ? [0.91, 1.015, 1]
                            : scale,
                        rotate: isSwappingBack
                          ? [0, 5.5, rotateZ]
                          : isSwappingFront
                            ? [-4, -5.5, 0]
                            : rotateZ,
                        zIndex: 30 - depth * 10,
                      }}
                      transition={{
                        duration: isSwappingBack || isSwappingFront ? SWAP_DURATION_S : 0.56,
                        ease: [0.22, 0.85, 0.28, 1],
                      }}
                      className={`group/frame absolute inset-0 flex flex-col overflow-hidden rounded-xl border bg-card shadow-xl ${
                        isFront
                          ? "border-border shadow-primary/10 hover:border-primary/60"
                          : "cursor-pointer border-border/70"
                      }`}
                      onClick={!isFront ? handleNext : undefined}
                    >
                      {/* Window chrome bar */}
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

                      {/* Auto-swap progress bar */}
                      {isFront && isStacked && (
                        <div className="h-[2px] w-full shrink-0 overflow-hidden bg-border/50">
                          {autoPlayRunning ? (
                            <motion.div
                              key={`progress-${activeDevice}-${activeIndex}-${timerKey}`}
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

                      {/* Image canvas with left/right edge click zones + center fullscreen click */}
                      <div className="relative min-h-0 flex-1 overflow-hidden bg-zinc-950">
                        <img
                          src={item.url}
                          alt={item.alt || item.caption || `${projectName} screenshot`}
                          loading="lazy"
                          onClick={isFront ? () => setLightboxOpen(true) : undefined}
                          className={`h-full w-full cursor-pointer object-cover object-top transition-transform duration-500 ${
                            isFront ? "group-hover/frame:scale-[1.015]" : "brightness-75"
                          }`}
                        />

                        {isFront && isStacked && (
                          <>
                            {/* Left edge -> Previous */}
                            <button
                              type="button"
                              aria-label={`Previous ${projectName} screenshot`}
                              onClick={(event) => {
                                event.stopPropagation();
                                handlePrev();
                              }}
                              className="group/edge-l absolute inset-y-0 left-0 z-20 flex w-[20%] items-center justify-start bg-gradient-to-r from-black/45 via-black/15 to-transparent pl-2.5 opacity-65 transition-opacity duration-200 sm:opacity-0 sm:group-hover/frame:opacity-75 hover:!opacity-100 focus-visible:!opacity-100 sm:pl-3.5"
                            >
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-md backdrop-blur-sm transition-transform group-hover/edge-l:scale-105 group-hover/edge-l:border-primary group-hover/edge-l:bg-primary">
                                <ChevronLeft size={16} />
                              </span>
                            </button>

                            {/* Right edge -> Next */}
                            <button
                              type="button"
                              aria-label={`Next ${projectName} screenshot`}
                              onClick={(event) => {
                                event.stopPropagation();
                                handleNext();
                              }}
                              className="group/edge-r absolute inset-y-0 right-0 z-20 flex w-[20%] items-center justify-end bg-gradient-to-l from-black/45 via-black/15 to-transparent pr-2.5 opacity-65 transition-opacity duration-200 sm:opacity-0 sm:group-hover/frame:opacity-75 hover:!opacity-100 focus-visible:!opacity-100 sm:pr-3.5"
                            >
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-md backdrop-blur-sm transition-transform group-hover/edge-r:scale-105 group-hover/edge-r:border-primary group-hover/edge-r:bg-primary">
                                <ChevronRight size={16} />
                              </span>
                            </button>
                          </>
                        )}

                        {isFront && (
                          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex justify-center opacity-0 transition-opacity duration-200 group-hover/frame:opacity-100">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] text-white backdrop-blur-sm">
                              <Expand size={10} />
                              <span>
                                {isStacked
                                  ? "Click center for fullscreen · edges to swap"
                                  : "Click to view fullscreen"}
                              </span>
                            </span>
                          </div>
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
              transition={{ duration: 0.22 }}
              className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/35 ${
                compact ? "py-5" : "py-8"
              }`}
            >
              {/* Left & right stage edge zones for mobile deck */}
              {isStacked && (
                <>
                  <button
                    type="button"
                    aria-label={`Previous ${projectName} mobile screenshot`}
                    onClick={handlePrev}
                    className="group/mob-l absolute inset-y-0 left-0 z-20 flex w-[24%] items-center justify-start pl-3 sm:pl-5"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/85 text-foreground opacity-70 shadow transition-all group-hover/mob-l:border-primary group-hover/mob-l:bg-primary group-hover/mob-l:text-white group-hover/mob-l:opacity-100">
                      <ChevronLeft size={16} />
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Next ${projectName} mobile screenshot`}
                    onClick={handleNext}
                    className="group/mob-r absolute inset-y-0 right-0 z-20 flex w-[24%] items-center justify-end pr-3 sm:pr-5"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/85 text-foreground opacity-70 shadow transition-all group-hover/mob-r:border-primary group-hover/mob-r:bg-primary group-hover/mob-r:text-white group-hover/mob-r:opacity-100">
                      <ChevronRight size={16} />
                    </span>
                  </button>
                </>
              )}

              <div
                className={`relative ${
                  compact ? "h-[304px] w-[172px]" : "h-[430px] w-[236px] sm:h-[468px] sm:w-[258px]"
                }`}
              >
                {visibleStack.map(({ item, depth }) => {
                  const isFront = depth === 0;
                  const translateX = depth * 22;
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
                        x: isSwappingBack
                          ? [0, 108, translateX]
                          : isSwappingFront
                            ? [translateX, -108, 0]
                            : translateX,
                        y: isSwappingBack
                          ? [0, -14, translateY]
                          : isSwappingFront
                            ? [16, -12, 0]
                            : translateY,
                        scale: isSwappingBack
                          ? [1, 0.95, scale]
                          : isSwappingFront
                            ? [0.9, 1.02, 1]
                            : scale,
                        rotate: isSwappingBack
                          ? [0, 9, rotateZ]
                          : isSwappingFront
                            ? [4, -8, 0]
                            : rotateZ,
                        zIndex: 30 - depth * 10,
                      }}
                      transition={{
                        duration: isSwappingBack || isSwappingFront ? SWAP_DURATION_S : 0.54,
                        ease: [0.22, 0.85, 0.28, 1],
                      }}
                      onClick={isFront ? () => setLightboxOpen(true) : handleNext}
                      className={`group/phone absolute inset-0 flex cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border-[3px] bg-[#141a22] shadow-2xl ${
                        isFront
                          ? "border-zinc-700 hover:border-primary dark:border-zinc-600"
                          : "border-zinc-800"
                      }`}
                    >
                      <div className="flex shrink-0 items-center justify-center bg-zinc-950 py-1.5">
                        <span className="h-1.5 w-12 rounded-full bg-zinc-800" />
                      </div>
                      {isFront && isStacked && (
                        <div className="h-[2px] w-full shrink-0 overflow-hidden bg-zinc-800">
                          {autoPlayRunning ? (
                            <motion.div
                              key={`progress-${activeDevice}-${activeIndex}-${timerKey}`}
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
                      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#141a22]">
                        <img
                          src={item.url}
                          alt={item.alt || item.caption || `${projectName} mobile screenshot`}
                          loading="lazy"
                          className={`h-full w-full object-contain object-center transition-transform duration-500 ${
                            isFront ? "group-hover/phone:scale-[1.02]" : "brightness-75"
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
