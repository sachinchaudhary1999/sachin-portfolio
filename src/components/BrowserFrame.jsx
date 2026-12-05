import { useEffect, useRef, useState } from "react";
import { FiMaximize2, FiPause, FiPlay } from "react-icons/fi";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";

// A screenshot inside a minimal browser window.
//  - normal images: fixed-ratio crop (cards) with a gentle hover zoom
//  - full-page (tall) images: on cards they slowly pan down on hover; with `scroll` (case-study page)
//    the whole page is shown in a scrollable window so visitors can read it top to bottom.
export default function BrowserFrame({ src, alt, url, className = "", priority = false, tall: tallHint = false, scroll = false, autoScroll = false, fillHeight = false, onEnlarge }) {
  const [detected, setDetected] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(autoScroll);
  const viewportRef = useRef(null);
  const pauseUntilRef = useRef(0);
  const focusedRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const tall = tallHint || detected;
  const host = url ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!scroll || !autoScroll || !autoPlaying || !tall || prefersReducedMotion || !viewport) return undefined;

    let frame = 0;
    let previous = 0;
    let endPause = 0;
    const startAt = performance.now() + 900;
    const tick = (now) => {
      const elapsed = previous ? Math.min(now - previous, 40) : 0;
      previous = now;
      const maxScroll = viewport.scrollHeight - viewport.clientHeight;

      if (maxScroll > 0 && now >= startAt && now >= pauseUntilRef.current && !focusedRef.current) {
        if (viewport.scrollTop >= maxScroll - 1) {
          if (!endPause) endPause = now + 1000;
          if (now >= endPause) {
            viewport.scrollTop = 0;
            endPause = 0;
            pauseUntilRef.current = now + 500;
          }
        } else {
          endPause = 0;
          viewport.scrollTop = Math.min(maxScroll, viewport.scrollTop + elapsed * 0.038);
        }
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoPlaying, autoScroll, prefersReducedMotion, scroll, tall]);

  const pauseForInput = () => {
    pauseUntilRef.current = performance.now() + 4000;
  };

  const onLoad = (e) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    if (w && h / w > 1.5) setDetected(true);
  };

  const imgProps = { src, alt, loading: priority ? "eager" : "lazy", decoding: "async", onLoad };

  return (
    <figure className={`group/frame relative w-full min-w-0 overflow-hidden rounded-xl border border-line bg-surface ${fillHeight ? "lg:flex lg:h-full lg:min-h-[32rem] lg:flex-col" : ""} ${className}`}>
      <div className={`flex shrink-0 items-center gap-3 border-b border-line px-3 py-2 ${onEnlarge ? (autoScroll ? "pr-20" : "pr-12") : ""}`}>
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-line" />
          <i className="h-2.5 w-2.5 rounded-full bg-line" />
          <i className="h-2.5 w-2.5 rounded-full bg-line" />
        </span>
        {host && <span className="min-w-0 flex-1 truncate rounded bg-bg px-2.5 py-0.5 text-xs text-muted">{host}</span>}
        {autoScroll && tall && (
          <button
            type="button"
            onClick={() => setAutoPlaying((playing) => !playing)}
            disabled={prefersReducedMotion}
            aria-label={prefersReducedMotion ? "Automatic scrolling is disabled by your reduced-motion preference" : autoPlaying ? "Pause automatic screenshot scroll" : "Resume automatic screenshot scroll"}
            title={prefersReducedMotion ? "Automatic scrolling disabled for reduced motion" : autoPlaying ? "Pause preview" : "Resume preview"}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-bg hover:text-ink focus-visible:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {autoPlaying && !prefersReducedMotion ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
          </button>
        )}
      </div>

      {onEnlarge && (
        <button type="button" onClick={onEnlarge} aria-label="Enlarge image" className="absolute right-2 top-1 z-10 flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-bg hover:text-ink">
          <FiMaximize2 aria-hidden="true" />
        </button>
      )}

      {!src ? (
        <div className={`flex aspect-[1600/760] w-full items-center justify-center bg-bg text-sm text-muted ${fillHeight ? "lg:min-h-0 lg:flex-1" : ""}`}>Screenshot coming soon</div>
      ) : scroll && tall ? (
        <div
          ref={viewportRef}
          tabIndex={0}
          role="region"
          aria-label={`${alt} (full-page screenshot, scroll to read)`}
          onWheel={pauseForInput}
          onTouchStart={pauseForInput}
          onPointerDown={pauseForInput}
          onKeyDown={pauseForInput}
          onFocus={() => { focusedRef.current = true; }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              focusedRef.current = false;
              pauseForInput();
            }
          }}
          className="max-h-[75vh] overflow-y-auto overscroll-contain scroll-pt-2"
        >
          <img {...imgProps} className="block h-auto w-full" />
          <p className="sticky bottom-0 bg-gradient-to-t from-surface to-transparent px-3 pb-2 pt-6 text-center text-xs text-muted">Scroll inside the window to see the whole page</p>
        </div>
      ) : fillHeight ? (
        <div className="project-preview relative aspect-[1600/760] w-full overflow-hidden lg:aspect-auto lg:min-h-0 lg:flex-1">
          <img
            {...imgProps}
            onClick={onEnlarge && !tall ? onEnlarge : undefined}
            className={`absolute inset-0 h-full w-full object-cover object-top ${onEnlarge && !tall ? "cursor-zoom-in" : ""} ${
              tall
                ? "transition-[object-position] duration-[16000ms] ease-linear group-hover/frame:object-bottom"
                : "transition-transform duration-700 ease-out group-hover/frame:scale-[1.04]"
            }`}
          />
        </div>
      ) : (
        <img
          {...imgProps}
          onClick={onEnlarge && !tall ? onEnlarge : undefined}
          className={`aspect-[1600/760] w-full object-cover object-top ${onEnlarge && !tall ? "cursor-zoom-in" : ""} ${
            tall
              ? "transition-[object-position] duration-[9000ms] ease-linear group-hover/frame:object-bottom"
              : "transition-transform duration-700 ease-out group-hover/frame:scale-[1.04]"
          }`}
        />
      )}
    </figure>
  );
}
