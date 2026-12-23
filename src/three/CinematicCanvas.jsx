import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import CrestField from "./CrestField";
import CameraRig from "./CameraRig";
import {
  stage,
  detectQuality,
  prefersReducedMotion,
  densityScale,
  PARTICLES,
  DPR,
} from "../lib/stage";

/* ------------------------------------------------------------------
   The cinematic layer sits behind the entire document, fixed and
   non-interactive. Think of the 3D environment as a cinematic layer
   behind a highly usable website — not a replacement for it (§17).
   ------------------------------------------------------------------ */

function Environment() {
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.FogExp2("#05070a", 0.036);
    return () => {
      scene.fog = null;
    };
  }, [scene]);
  return null;
}

/** Dev-only handle on the renderer, for inspecting the scene from the
 *  console. Stripped from production builds. */
function DevHandle() {
  const state = useThree();
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__cx = { state, stage };
    return () => {
      delete window.__cx;
    };
  }, [state]);
  return null;
}

/** Render one frame and stop — the reduced-motion path. */
function StaticRenderer() {
  const { invalidate } = useThree();
  useEffect(() => {
    const ids = [0, 60, 200, 500].map((t) => setTimeout(() => invalidate(), t));
    return () => ids.forEach(clearTimeout);
  }, [invalidate]);
  return null;
}

/** Frames below this gap count as smooth; above it the device is behind.
 *  24ms is ~42fps. Phones that cap themselves at 30fps to save battery
 *  land here too, and doing less work for them is the right answer. */
const SLOW_MS = 24;
/** Under ~20fps with every saving already made, stop drawing. */
const HOPELESS_MS = 50;
const LAST_STEP = 3;

/* Decides when the scene draws, and notices when it costs too much.

   Rate: full speed while something is moving. At rest the field only
   drifts, slowly enough that 30fps looks the same for half the work, so
   the GPU gets the other half back while someone is reading. The upper
   cap keeps 120-240Hz screens from drawing the scene 2-4x as often.

   Cost: tier detection is a guess from core count and memory. This
   measures the real frame gap and, after two slow windows in a row,
   asks for the next cheaper step. It never steps back up, because
   flipping between looks is worse than staying on the cheaper one. */
function FrameGovernor({ quality, step, onSlow, onHopeless }) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const maxFps = quality === "low" || step >= LAST_STEP ? 30 : 75;
    let raf = 0;
    let drawn = 0;
    let prev = 0;
    let sum = 0;
    let n = 0;
    let slowWindows = 0;
    // Ignore start-up: shader compile and first layout are always slow.
    const settled = performance.now() + 2500;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);

      const gap = now - prev;
      prev = now;
      // Gaps over 250ms are a tab switch or a one-off, not a frame rate.
      if (now > settled && gap < 250) {
        sum += gap;
        n += 1;
        if (sum > 1500) {
          const avg = sum / n;
          sum = 0;
          n = 0;
          slowWindows = avg > SLOW_MS ? slowWindows + 1 : 0;
          if (slowWindows >= 2) {
            slowWindows = 0;
            if (step < LAST_STEP) onSlow();
            else if (avg > HOPELESS_MS) onHopeless();
          }
        }
      }

      const moving =
        Math.abs(stage.velocity) > 0.002 ||
        Math.abs(stage.progress - stage.eased) > 0.001 ||
        Math.abs(stage.pointer.x - stage.pointerEased.x) > 0.004 ||
        Math.abs(stage.pointer.y - stage.pointerEased.y) > 0.004;
      const fps = moving ? maxFps : 30;
      // The slack lets a frame through on the refresh nearest its slot.
      if (now - drawn < 1000 / fps - 2.5) return;
      drawn = now;
      invalidate();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [quality, step, onSlow, onHopeless, invalidate]);

  return null;
}

export default function CinematicCanvas() {
  // Both are resolved during render so the canvas mounts once, at the
  // right quality tier, instead of mounting then re-mounting.
  const [quality] = useState(detectQuality);
  const [reduced, setReduced] = useState(prefersReducedMotion);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [webglFailed, setWebglFailed] = useState(false);
  // 0 as detected, 1 lower resolution, 2 no bloom or blurs, 3 30fps.
  const [step, setStep] = useState(0);
  const onSlow = useCallback(() => setStep((s) => s + 1), []);
  const onHopeless = useCallback(() => setWebglFailed(true), []);
  const holder = useRef();

  useEffect(() => {
    stage.quality = quality;
    stage.reduced = reduced;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      stage.reduced = mq.matches;
    };
    mq.addEventListener("change", apply);

    // A hidden tab should stop rendering outright. Fading the field to
    // zero while still running the loop costs the same GPU and makes
    // the scene reappear from nothing on return.
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);

    return () => {
      mq.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [quality, reduced]);

  useEffect(() => {
    if (step >= 2) document.documentElement.dataset.fx = "lite";
  }, [step]);

  const [count] = useState(() =>
    Math.round((PARTICLES[quality] ?? PARTICLES.medium) * densityScale())
  );
  const dpr = step >= 1 ? 1 : (DPR[quality] ?? DPR.medium);
  const heavyFx = quality === "high" && !reduced && step < 2;

  const glProps = useMemo(
    () => ({
      antialias: false, // bloom + additive points; AA buys little here
      alpha: false,
      powerPreference: "high-performance",
      stencil: false,
      depth: true,
    }),
    []
  );

  if (webglFailed) {
    // Graceful, still on-brand: the site reads perfectly without WebGL.
    return <div className="cine cine--fallback" aria-hidden="true" />;
  }

  return (
    <div className="cine" ref={holder} aria-hidden="true">
      <Canvas
        dpr={dpr}
        gl={glProps}
        // FrameGovernor asks for each frame; nothing draws on its own.
        frameloop="demand"
        // A phone's URL bar resizes the viewport as it slides away, and
        // each resize reallocates the framebuffer. Wait for it to settle.
        resize={{ scroll: false, debounce: { scroll: 0, resize: 160 } }}
        camera={{ fov: 50, near: 0.1, far: 120, position: [0, 0.2, 17.5] }}
        onCreated={({ gl }) => {
          gl.setClearColor("#05070a", 1);
        }}
        fallback={null}
        onError={() => setWebglFailed(true)}
      >
        <Environment />
        <DevHandle />
        <CameraRig />
        <Suspense fallback={null}>
          <CrestField count={count} lite={quality !== "high"} />
        </Suspense>
        {reduced && <StaticRenderer />}
        {!reduced && !hidden && (
          <FrameGovernor
            quality={quality}
            step={step}
            onSlow={onSlow}
            onHopeless={onHopeless}
          />
        )}

        {heavyFx && (
          <EffectComposer multisampling={0} enableNormalPass={false}>
            {/* With mipmapBlur the blur is a mip chain, and `levels`
                is what sets its cost: each level is a downsample and
                an upsample pass over the frame. The default of 8 was
                sixteen passes for a halo wider than any particle
                needs; 5 keeps the glow and drops six of them.
                (kernelSize is ignored on the mipmap path, so the
                LARGE it used to declare was doing nothing.) */}
            <Bloom
              intensity={0.72}
              luminanceThreshold={0.16}
              luminanceSmoothing={0.32}
              levels={5}
              mipmapBlur
            />
            <Vignette
              offset={0.28}
              darkness={0.72}
              blendFunction={BlendFunction.NORMAL}
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
