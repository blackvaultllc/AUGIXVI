/**
 * THE SANDBOX MATRIX — the canvas half (owner order
 * 2026-12-07 13:17 CST): the rain from the Matrix Rain
 * Sandbox, painted the sandbox's own way — one flat canvas,
 * gold and red streams on black, heads near-white with a
 * glow, trails fading toward black, his code spelling down
 * the streams. It stands as the LOGIN background, as the
 * STAGE background, inside the Captain's Office, and inside
 * the Command Deck's Osiris box and Matrix window — the same
 * rain everywhere he looks (the model — glyphs, words,
 * palettes, column math — lives in sandboxRain.ts, ported
 * from the sandbox value for value).
 *
 * The construct's performance law rides it, as it rides
 * every wall: the canvas paints at most at devicePixelRatio
 * 2, pauses when off-screen or when the page is hidden, and
 * stands as one still frame under reduced motion. His rain
 * settings (rainSettings.ts — density, speed, pause, set per
 * side in his operator panel) ride this rain the way they
 * rode the wall: the sandbox's standing density and speed
 * are the base, his multipliers bend them.
 *
 * Pure dress: aria-hidden, pointer-events none. It carries
 * no reading and invents nothing.
 *
 * HER PRIORITY RIDES IT (owner order 2026-12-09: her motion
 * "still runs rough" — she must be the fastest moving thing
 * in the system): while Ma'at herself is in real motion —
 * waking, a judged action, the working gesture — every rain
 * surface stands at the governor ladder's loosest step, so
 * the frame's budget is hers first (rainPriority.ts holds
 * the signal; sandboxRain.ts carries the standing law). The
 * governor freezes under the hold and resumes, patient as
 * ever, when she rests. The rain's design never changes.
 *
 * REAL DATA RIDES IT NOW (owner order 2026-12-08): on the
 * INSIDE surfaces only, a share of the word streams carry
 * the signed-in user's OWN records — gathered server-side
 * behind his own verified door (rainData.server.ts) and
 * turned into tokens by rainData.ts. The rain itself does
 * not change: same glyphs, same palettes, same speeds, the
 * same share of worded streams — a data token only occupies
 * a word slot the rain already had. The front door (outside)
 * never asks and never carries data. A signed-in account
 * with no records yet, or a surface whose core store does
 * not stand (the hosted Worker), gets no tokens: the
 * standing rain, whole.
 */
import { useEffect, useRef, useState } from "react";
import {
  SANDBOX_DENSITY,
  SANDBOX_FONT_SIZE,
  SANDBOX_GOLD,
  SANDBOX_RED,
  SANDBOX_SPEED_LEVEL,
  SANDBOX_SPEED_STEPS,
  makeSandboxColumn,
  rainPhoneTrim,
  rainStandingDprCap,
  rainStandingPaintMs,
  rainStandingTier,
  rainTierDprCap,
  rainTierStep,
  sandboxColumnGlyphs,
  sandboxFadeAlpha,
  sandboxWakeRoll,
  stepSandboxColumn,
  makeRainWave,
  nextRainWaveDelay,
  rainWaveLift,
  stepRainWave,
  type RainWave,
  type SandboxColumn,
} from "./sandboxRain";
import {
  loadRainSettings,
  subscribeRainSettings,
  type RainSettings,
  type RainSurface,
} from "./rainSettings";
import { rainPriorityHeld, subscribeRainPriority } from "./rainPriority";
import { applyRainDataToken } from "./rainData";
import { getRainData } from "./rainData.server";
import { getOperatorAccessToken } from "./trustedDevice";
import "./phone-fix-pass.css";

/** The standing rain settings for one surface, heard live — the wall's own hook, kept. */
function useRainSettings(surface: RainSurface): RainSettings {
  const [settings, setSettings] = useState<RainSettings>(() => loadRainSettings(surface));
  useEffect(() => {
    setSettings(loadRainSettings(surface));
    return subscribeRainSettings(surface, () => setSettings(loadRainSettings(surface)));
  }, [surface]);
  return settings;
}

const NO_TOKENS: readonly string[] = [];

/**
 * One shared read for every inside rain on the page (the
 * stage, the Office, the Deck's two boxes ask together, not
 * four times): the signed-in user's own rain tokens, from
 * his own door. Cached a minute; a failed read leaves the
 * last good set standing, and no set at all leaves the
 * standing rain whole.
 */
let rainDataCache: { at: number; tokens: readonly string[] } | null = null;
let rainDataInflight: Promise<readonly string[]> | null = null;

function loadRainDataTokens(): Promise<readonly string[]> {
  if (rainDataCache && Date.now() - rainDataCache.at < 60_000) {
    return Promise.resolve(rainDataCache.tokens);
  }
  rainDataInflight ??= (async () => {
    try {
      const accessToken = await getOperatorAccessToken();
      if (!accessToken) return rainDataCache?.tokens ?? NO_TOKENS;
      const view = await getRainData({ data: { accessToken } });
      if (!view.signedIn) return rainDataCache?.tokens ?? NO_TOKENS;
      rainDataCache = { at: Date.now(), tokens: view.tokens };
      return view.tokens;
    } catch {
      return rainDataCache?.tokens ?? NO_TOKENS;
    } finally {
      rainDataInflight = null;
    }
  })();
  return rainDataInflight;
}

/**
 * The signed-in user's rain tokens, kept in a ref the canvas
 * loop reads without ever restarting the rain for them: a
 * fresh set simply starts riding the streams as they are
 * born and reborn. The OUTSIDE rain never asks — the front
 * door carries no one's data.
 */
function useRainDataTokens(surface: RainSurface) {
  const ref = useRef<readonly string[]>(NO_TOKENS);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (surface !== "inside") return;
    let live = true;
    const load = () => {
      void loadRainDataTokens().then((tokens) => {
        if (!live) return;
        ref.current = tokens;
        setCount(tokens.length);
      });
    };
    load();
    const timer = window.setInterval(load, 90_000);
    return () => {
      live = false;
      window.clearInterval(timer);
    };
  }, [surface]);
  return { ref, count };
}

export function SandboxRain({
  surface,
  variant = "fill",
  fontSize = SANDBOX_FONT_SIZE,
  weave = false,
}: {
  /** Which side's rain settings bend this rain: the front door is "outside", everything signed-in is "inside". */
  surface: RainSurface;
  /** "page" stands fixed behind a whole page (the login); "stage" takes the stage's background layer; "fill" fills its box (the Office, the Deck). */
  variant?: "page" | "stage" | "fill";
  /** The glyph measure — the sandbox's 12 on full surfaces, smaller inside the Deck's boxes. */
  fontSize?: number;
  /**
   * The front door's cover marker: the LANDING rain only wears
   * data-weave — the cover belongs to the front alone, and the
   * secure screens inside the door stand in the plain rain
   * (the standing gate law, kept with the new rain).
   */
  weave?: boolean;
}) {
  const settings = useRainSettings(surface);
  const dataTokens = useRainDataTokens(surface);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null; // a canvas that cannot hand out a context simply never rains
    }
    if (!ctx) return;

    const density = Math.min(1, Math.max(0.05, SANDBOX_DENSITY * settings.density));
    const speedStep = (SANDBOX_SPEED_STEPS[SANDBOX_SPEED_LEVEL] ?? 1.1) * settings.speed;
    const headBlur = 16 * (fontSize / SANDBOX_FONT_SIZE);
    const bodyBlur = 6 * (fontSize / SANDBOX_FONT_SIZE);
    // THE PHONE TRIM (sandboxRain.ts carries the law): read
    // live, so a rotation or a move between screens re-decides
    // it — a phone paints this same rain at backing 1 and at
    // most every ~33ms; a desktop paints it whole.
    const phoneTrimNow = () =>
      rainPhoneTrim(
        window.innerWidth,
        typeof window.matchMedia === "function" &&
          window.matchMedia("(pointer: coarse)").matches,
      );
    let lastPaint = 0;

    // THE DESKTOP EASE (sandboxRain.ts carries the law): the
    // governor's standing — which tier this surface paints
    // at, how many paints it has served there, and the two
    // smoothed measures it listens to (the paint's own cost,
    // the frame's rhythm). The tier stands on the wrap's
    // data, where a measuring eye can read it.
    let tier = 0;
    let paintsAtTier = 0;
    let tierSince = 0;
    let paintEma: number | null = null;
    let frameEma: number | null = null;
    let lastFrameAt = 0;
    let appliedDpr = 0;
    let cssWidth = 0;
    let cssHeight = 0;
    wrap.dataset["rainTier"] = "0";
    // HER PRIORITY (rainPriority.ts carries the hold;
    // sandboxRain.ts the standing law): while Ma'at herself
    // is in real motion, this surface stands at the ladder's
    // loosest step — the frame's budget is hers first. The
    // governor's own tier never moves under the hold; it
    // stands frozen, and when she rests its settle spell
    // starts fresh, so the walk back up stays patient.
    let priority = rainPriorityHeld();
    const effectiveDprCap = () => rainStandingDprCap(tier, phoneTrimNow(), priority);
    const showStandingTier = () => {
      wrap.dataset["rainTier"] = String(rainStandingTier(tier, priority));
    };
    const unsubscribePriority = subscribeRainPriority(() => {
      priority = rainPriorityHeld();
      showStandingTier();
      // A hold or a release can move the standing cap; the
      // backing follows it, the streams never restart.
      if (cssWidth > 0 && Math.min(window.devicePixelRatio || 1, effectiveDprCap()) !== appliedDpr) {
        applyBacking();
      }
      if (!priority) {
        paintsAtTier = 0;
        tierSince = 0;
      }
    });
    showStandingTier();

    let columns: SandboxColumn[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let lastTime = 0;
    let visible = true;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // THE INVISIBLE WAVE (owner order 2026-12-14 ~16:27
    // CST — sandboxRain.ts carries the law): the standing
    // wave state for this surface. The first wave is
    // scheduled from the rain's birth on a drawn delay;
    // each wave that leaves draws the next wait fresh.
    // Under reduced motion the loop never runs and the
    // still rain stands waveless, as the law holds.
    let wave: RainWave | null = null;
    let nextWaveAt = performance.now() + nextRainWaveDelay(Math.random);

    const paintColumn = (column: SandboxColumn) => {
      if (!ctx) return;
      const headRow = Math.floor(column.y);
      const px = column.x;
      const py = headRow * fontSize;
      if (py <= -fontSize || py >= height + fontSize) return;
      const palette = column.red ? SANDBOX_RED : SANDBOX_GOLD;
      const glyphs = sandboxColumnGlyphs(column, headRow);
      // The wave's lift, per glyph — each glyph is lifted
      // by its own distance from the front, so a stream
      // rises onto the wave and falls off it glyph by
      // glyph. Beyond the front's reach the lift is a
      // constant zero (the cost cap in the model).
      const liftAt = (glyphY: number) => (wave ? rainWaveLift(wave, glyphY) : 0);
      /* Bright head glyph with glow */
      ctx.shadowColor = `rgba(${palette.body}, 0.9)`;
      ctx.shadowBlur = headBlur;
      ctx.fillStyle = `rgb(${palette.head})`;
      ctx.fillText(glyphs.head, px, py - liftAt(py));
      /* Body glyph just above the head, full color */
      ctx.shadowBlur = bodyBlur;
      ctx.fillStyle = `rgba(${palette.body}, 0.95)`;
      ctx.fillText(glyphs.body, px, py - fontSize - liftAt(py - fontSize));
      /* A second body glyph, dimmer, for depth */
      if (column.token || Math.random() < 0.7) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(${palette.body}, 0.55)`;
        ctx.fillText(glyphs.body2, px, py - fontSize * 2 - liftAt(py - fontSize * 2));
      }
      ctx.shadowBlur = 0;
    };

    const paintStill = () => {
      if (!ctx) return;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `700 ${fontSize}px 'Courier New', 'MS Gothic', monospace`;
      ctx.textBaseline = "top";
      for (const column of columns) if (column.active) paintColumn(column);
    };

    // The canvas backing, at the cap the standing law gives
    // (the phone trim's, or the governor tier's). Re-applying
    // it never touches the streams: their measure is CSS
    // pixels, which do not move when the backing does — so a
    // tier step eases the surface without restarting the rain.
    const applyBacking = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, effectiveDprCap());
      appliedDpr = dpr;
      const pxWidth = Math.floor(cssWidth * dpr);
      const pxHeight = Math.floor(cssHeight * dpr);
      if (canvas.width !== pxWidth) canvas.width = pxWidth;
      if (canvas.height !== pxHeight) canvas.height = pxHeight;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (ctx) {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, cssWidth, cssHeight);
      }
      width = cssWidth;
      height = cssHeight;
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(2, Math.floor(rect.width));
      const h = Math.max(2, Math.floor(rect.height));
      const sizeChanged = w !== cssWidth || h !== cssHeight;
      cssWidth = w;
      cssHeight = h;
      applyBacking();
      if (sizeChanged) {
        const colCount = Math.ceil(cssWidth / fontSize) + 1;
        columns = [];
        for (let i = 0; i < colCount; i++) {
          const column = makeSandboxColumn(i * fontSize, Math.random, density);
          // A newborn word stream may take one of the user's own
          // records (inside surfaces only — the ref stands empty
          // everywhere else, and the standing rain stands whole).
          applyRainDataToken(column, dataTokens.ref.current);
          columns.push(column);
        }
      }
      if (reduced || settings.paused) paintStill();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const visibility =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
            },
            { threshold: 0.02 },
          )
        : null;
    visibility?.observe(wrap);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // The governor's ear for the frame's rhythm: a delta is
      // folded in capped at 100ms — a tab switch or a seizure
      // counts as a laboring frame, never as more than one.
      if (lastFrameAt > 0) {
        const delta = now - lastFrameAt;
        if (delta > 0) {
          const sample = Math.min(delta, 100);
          frameEma = frameEma === null ? sample : frameEma * 0.95 + sample * 0.05;
        }
      }
      lastFrameAt = now;
      if (!ctx || !visible || document.hidden || settings.paused) {
        lastTime = now;
        return;
      }
      // The standing paint interval — the phone trim's ~33ms,
      // or the governor tier's. lastTime is left standing on
      // a skipped frame, so the paint that lands advances the
      // streams by the whole elapsed span: the fall keeps its
      // true speed at any cadence, and the fade (reckoned by
      // elapsed time, sandboxFadeAlpha) keeps the trails
      // their true length with it.
      const trim = phoneTrimNow();
      const paintMs = rainStandingPaintMs(tier, trim, priority);
      if (paintMs > 0 && now - lastPaint < paintMs) {
        return;
      }
      lastPaint = now;
      const dt = Math.min((now - lastTime) / 16.667, 4) || 1;
      lastTime = now;
      // The wave's own advance, on the same clock: a wave
      // standing travels; a wave gone draws the next wait;
      // a wait run out births the next wave. The wave moves
      // in seconds, not in paints, so its pace is the same
      // at any cadence.
      if (wave) {
        if (stepRainWave(wave, (dt * 16.667) / 1000, height)) {
          wave = null;
          nextWaveAt = now + nextRainWaveDelay(Math.random);
        }
      } else if (now >= nextWaveAt) {
        wave = makeRainWave(Math.random, height);
      }
      const paintStart = performance.now();
      /* Fade previous frame toward black -> long glowing trails */
      ctx.fillStyle = `rgba(0, 0, 0, ${sandboxFadeAlpha(dt)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `700 ${fontSize}px 'Courier New', 'MS Gothic', monospace`;
      ctx.textBaseline = "top";
      for (const column of columns) {
        if (!column.active) {
          if (sandboxWakeRoll(Math.random, density)) column.active = true;
          else continue;
        }
        const fellFrom = column.y;
        stepSandboxColumn(column, column.speed * speedStep * dt, height, fontSize, Math.random, density);
        // A stream reborn at the top (its head wrapped from the
        // bottom back above the surface) may take a data token,
        // the same as a newborn — the data rides the rain's own
        // births, never a stream mid-fall.
        if (column.y < fellFrom) applyRainDataToken(column, dataTokens.ref.current);
        paintColumn(column);
      }
      // The governor's other ear: what this paint cost,
      // smoothed. Under the phone trim the law is fixed and
      // the governor stands down; everywhere else it steps
      // the tier by the model's law, and a step that moves
      // the backing cap re-applies the backing — the streams
      // themselves never restart for it.
      const cost = performance.now() - paintStart;
      paintEma = paintEma === null ? cost : paintEma * 0.9 + cost * 0.1;
      paintsAtTier++;
      if (tierSince === 0) tierSince = now;
      // Under her priority the governor stands frozen: the
      // surface already stands at the ladder's loosest step,
      // and her motion is not a signal for it to answer.
      if (!trim && !priority) {
        const next = rainTierStep(tier, paintEma, frameEma ?? 0, paintsAtTier, now - tierSince);
        if (next !== tier) {
          tier = next;
          paintsAtTier = 0;
          tierSince = now;
          showStandingTier();
          if (Math.min(window.devicePixelRatio || 1, rainTierDprCap(tier, false)) !== appliedDpr) {
            applyBacking();
          }
        }
      }
    };
    if (!reduced && !settings.paused) {
      raf = requestAnimationFrame((t) => {
        lastTime = t;
        raf = requestAnimationFrame(frame);
      });
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      visibility?.disconnect();
      unsubscribePriority();
    };
  }, [surface, fontSize, settings.density, settings.speed, settings.paused]);

  return (
    <div
      ref={wrapRef}
      className={`sandbox-rain sandbox-rain--${variant}`}
      data-rain-surface={surface}
      data-rain-data-tokens={dataTokens.count > 0 ? dataTokens.count : undefined}
      data-weave={weave ? "true" : undefined}
      data-full-cover={variant === "page" ? "true" : undefined}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="sandbox-rain__canvas" aria-hidden="true" />
    </div>
  );
}
