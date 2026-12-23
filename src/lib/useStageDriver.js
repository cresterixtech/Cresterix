import { useEffect } from "react";
import Lenis from "lenis";
import {
  stage,
  clamp,
  clamp01,
  damp,
  lerp,
  CHAPTERS,
  detectQuality,
  isTouchOnly,
} from "./stage";

/* ------------------------------------------------------------------
   Drives the shared stage from real scroll + pointer input.

   A single rAF loop owns everything. Nothing here touches React
   state, so a 60fps scroll costs zero renders.
   ------------------------------------------------------------------ */

/** Home registers the element that spans the cinematic journey. */
export function setJourneyElement(el) {
  stage.journeyEl = el;
  stage.chapters = null; // re-measured on the next frame
  if (!el) {
    stage.mode = "ambient";
    stage.progress = 0;
  } else {
    stage.mode = "journey";
  }
}

/** Measure each [data-chapter] section once per layout change. */
function measureChapters(root) {
  const out = [];
  for (const c of CHAPTERS) {
    const el = root.querySelector(`[data-chapter="${c.id}"]`);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + window.scrollY;
    out.push({ ...c, top, height: el.offsetHeight });
  }
  return out.length ? out : null;
}

/**
 * Map scroll position to journey progress through the chapter anchors,
 * so each scene plays over the section it describes.
 */
function chapterProgress(chapters, anchor) {
  const first = chapters[0];
  const last = chapters[chapters.length - 1];
  if (anchor <= first.top) return 0;
  if (anchor >= last.top + last.height) return 1;

  for (let i = 0; i < chapters.length; i++) {
    const c = chapters[i];
    const end = c.top + c.height;
    if (anchor < end) {
      const t = clamp01((anchor - c.top) / Math.max(c.height, 1));
      return lerp(c.from, c.to, t);
    }
    // In the gap between two measured chapters, hold the boundary.
    const next = chapters[i + 1];
    if (next && anchor < next.top) return c.to;
  }
  return 1;
}

export function useStageDriver() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.reduced = reduced;

    // Backdrop blurs re-read the moving canvas on every frame. Only the
    // high tier can afford them; see [data-fx="lite"] in ui.css.
    const quality = detectQuality();
    if (quality !== "high") document.documentElement.dataset.fx = "lite";

    // Lenis scrolls from the main thread. That is smooth when there are
    // frames to spare and stutters when there are not, so slow machines
    // keep native scrolling. Touch never used it: it only eases wheels.
    let lenis = null;
    if (!reduced && quality !== "low" && !isTouchOnly()) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      stage.lenis = lenis;
    }

    let raf = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();

    const onPointer = (e) => {
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    // Pointer parallax is a desktop affordance; skip it on touch.
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

    // Chapter positions move when the viewport resizes, and also when a
    // late font or image changes the page height. Being told beats
    // reading scrollHeight every frame, which forces a layout each time.
    const remeasure = () => {
      stage.chapters = null;
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    window.addEventListener("resize", remeasure);

    const tick = (time) => {
      raf = requestAnimationFrame(tick);
      if (lenis) lenis.raf(time);

      const now = performance.now();
      const dt = Math.min((now - lastT) / 1000, 0.05) || 0.016;
      lastT = now;

      const y = window.scrollY;
      const vh = window.innerHeight;

      // Normalised scroll velocity, clamped so a flick doesn't blow out.
      const raw = (y - lastY) / vh / Math.max(dt, 0.001);
      lastY = y;
      stage.velocity = damp(stage.velocity, clamp(raw * 0.09, -1, 1), 6, dt);

      const el = stage.journeyEl;
      if (el) {
        stage.mode = "journey";

        if (!stage.chapters) stage.chapters = measureChapters(el);

        if (stage.chapters) {
          // Anchor on the viewport's upper third: the scene should turn
          // over as a section's headline arrives, not once it has left.
          stage.progress = chapterProgress(stage.chapters, y + vh * 0.34);
        } else {
          const rect = el.getBoundingClientRect();
          const total = rect.height - vh;
          stage.progress = total > 0 ? clamp01(-rect.top / total) : 0;
        }
      } else {
        stage.mode = "ambient";
      }

      stage.eased = stage.reduced
        ? stage.progress
        : damp(stage.eased, stage.progress, 5.5, dt);

      stage.pointerEased.x = damp(stage.pointerEased.x, stage.pointer.x, 3.2, dt);
      stage.pointerEased.y = damp(stage.pointerEased.y, stage.pointer.y, 3.2, dt);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", remeasure);
      if (fine) window.removeEventListener("pointermove", onPointer);
      if (lenis) lenis.destroy();
      stage.lenis = null;
    };
  }, []);
}
