import React, { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Globe, Moon, Plus, Sun } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { useStudio } from '../../context/StudioContext';
import { STUDIO_IMAGES } from '../../data/templates';
import { MagneticLink, StudioButton, useFinePointer } from '../common/MotionPrimitives';
import { PortivaMark } from '../common/PortivaLogo';

/* ============================================================================
 * Single requestAnimationFrame read-then-write scroll engine
 * Adapted from the reference's intersection-gated rAF architecture so
 * geometry reads never interleave with style writes and 60Hz/120Hz feel equal.
 * ========================================================================== */

type Scene = {
  read?: () => void;
  write: (now: number, dt: number) => boolean;
  onActive?: (active: boolean) => void;
};

type Entry = { scene: Scene; active: boolean };

const entries = new Set<Entry>();
let raf = 0;
let last = 0;
let listening = false;

function tick(now: number) {
  raf = 0;
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
  last = now;
  let again = false;
  for (const e of entries) if (e.active) e.scene.read?.();
  for (const e of entries) if (e.active && e.scene.write(now, dt)) again = true;
  if (again) raf = requestAnimationFrame(tick);
  else last = 0;
}

function wake() {
  if (raf) return;
  for (const e of entries) {
    if (e.active) {
      raf = requestAnimationFrame(tick);
      return;
    }
  }
}

function unlisten() {
  if (!listening || entries.size > 0) return;
  listening = false;
  window.removeEventListener('scroll', wake);
  window.removeEventListener('resize', wake);
  if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  last = 0;
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', wake, { passive: true });
}

function addScene(el: Element, scene: Scene, margin = '50% 0px'): () => void {
  listen();
  const entry: Entry = { scene, active: false };
  entries.add(entry);
  const io = new IntersectionObserver(
    ([e]) => {
      entry.active = !!e?.isIntersecting;
      scene.onActive?.(entry.active);
      if (entry.active) wake();
    },
    { rootMargin: margin }
  );
  io.observe(el);
  return () => {
    io.disconnect();
    entries.delete(entry);
    unlisten();
  };
}

const styleCache = new WeakMap<HTMLElement | SVGElement, Record<string, string>>();

function put(el: HTMLElement | SVGElement, prop: string, value: string) {
  let c = styleCache.get(el);
  if (!c) styleCache.set(el, (c = {}));
  if (c[prop] === value) return;
  c[prop] = value;
  el.style.setProperty(prop, value);
}

function follow(current: number, target: number, dt: number, tau: number) {
  const next = current + (target - current) * (1 - Math.exp(-dt / tau));
  return Math.abs(target - next) < 2e-5 ? target : next;
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const easeOut = (u: number) => 1 - Math.pow(1 - u, 3);
const smooth = (u: number) => u * u * (3 - 2 * u);
const easeOutQuart = (u: number) => 1 - Math.pow(1 - u, 4);

function monotoneCurve(
  points: ReadonlyArray<readonly [number, number]>,
  endSlopeZero = false
): (x: number) => number {
  const n = points.length;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = endSlopeZero ? 0 : d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

/* Static archival paper/film grain tile generated once on mount at DPR scale */
function grainTile(size = 128, strength = 10): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < size * size; i++) {
    const v = Math.random() < 0.5 ? 0 : 255;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
    d[i * 4 + 3] = Math.random() * strength;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

/* Continuous monotone camera curve: progress (0..1) -> normalized timeline t (0..10) */
const CAMERA_DRIVE = monotoneCurve(
  [
    [0.0, 0.0],
    [0.07, 0.65],
    [0.2, 2.1],
    [0.36, 4.2],
    [0.5, 5.75],
    [0.66, 7.45],
    [0.82, 8.95],
    [0.93, 9.75],
    [1.0, 10.0],
  ],
  true
);

/* Aperture zoom curve: 0.92 at rest -> sweeps past lens (3.9x) at t=4.2 */
const APERTURE_SCALE = monotoneCurve([
  [0.0, 0.92],
  [1.2, 1.05],
  [2.5, 1.58],
  [4.0, 3.25],
  [5.2, 4.3],
  [10.0, 4.3],
]);

type BeatId = 'cold' | 'craft' | 'rise' | 'final';

type BeatSpec = {
  in: readonly [number, number];
  out?: readonly [number, number];
  rise?: boolean;
  after?: readonly [number, number];
  interactive?: boolean;
};

const BEATS: Record<BeatId, BeatSpec> = {
  cold: { in: [-1, 0], out: [0.055, 0.135], interactive: true },
  craft: { in: [0.16, 0.245], out: [0.36, 0.44] },
  rise: { in: [0.47, 0.595], rise: true, after: [0.565, 0.625], out: [0.71, 0.785] },
  final: { in: [0.805, 0.895], interactive: true },
};

const WORD_STAGGER = 0.0055;
const CHAR_STAGGER = 0.0011;
const STAGGER = 0.0085;
const RISE = { depth: 0.24, stagger: 0.011 };
const TAU = 0.12;

type WordNode = {
  el: HTMLElement;
  k: number;
  n: number;
  char: boolean;
  t0: number;
  dur: number;
};

type LineNode = {
  el: HTMLElement;
  j: number;
  delay: number;
  rise: number;
  words: WordNode[];
};

function cine(w: WordNode, e: number, isRtl: boolean) {
  const inv = 1 - e;
  const mid = (w.n - 1) / 2;
  const dir = isRtl ? -1 : 1;
  const dx = w.char ? (w.k - mid) * 0.14 * inv * dir : (w.k - mid) * 0.15 * inv * dir;
  const dy = w.char ? 0 : 0.26 * inv;
  put(w.el, 'opacity', Math.pow(e, 1.25).toFixed(3));
  put(
    w.el,
    'transform',
    inv < 0.002 ? 'none' : `translate3d(${dx.toFixed(3)}em, ${dy.toFixed(3)}em, 0)`
  );
  // Avoid allocating Gaussian blur GPU layers on per-character spans; quantize word blur
  if (w.char) return;
  const rawBlur = inv * 6;
  const qBlur = Math.round(rawBlur * 2) / 2;
  put(w.el, 'filter', e >= 0.94 || qBlur < 0.5 ? 'none' : `blur(${qBlur.toFixed(1)}px)`);
}

function SplitWords({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => {
        const accent = w.length > 2 && w.startsWith('*') && w.endsWith('*');
        const clean = accent ? w.slice(1, -1) : w;
        return (
          <Fragment key={`${w}-${i}`}>
            <span
              data-w=""
              className={
                accent
                  ? 'inline-block italic font-normal text-[#F5F3EE]'
                  : 'inline-block'
              }
              style={
                accent
                  ? {
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.08em',
                      lineHeight: 0.92,
                    }
                  : undefined
              }
            >
              {clean}
            </span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        );
      })}
    </>
  );
}

function TrackedLabel({ text, isRtl }: { text: string; isRtl: boolean }) {
  if (isRtl) {
    // Keep Arabic connected script intact without character splitting or letter-spacing
    return (
      <p
        data-l=""
        className="text-xs font-semibold text-[#E65A41] mb-3.5"
      >
        <span data-w="" className="inline-block">
          {text}
        </span>
      </p>
    );
  }

  return (
    <p
      data-l=""
      className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#E65A41] mb-3.5"
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {Array.from(text).map((c, i) => (
          <span key={i} data-w="" className="ef-c inline-block">
            {c === ' ' ? '\u00a0' : c}
          </span>
        ))}
      </span>
    </p>
  );
}

function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

interface EditorialFolioHeroProps {
  onCreateClick: () => void;
}

function FolioStillHero({ onCreateClick }: EditorialFolioHeroProps) {
  const { t, theme, toggleTheme, language, toggleLanguage } = useStudio();
  const seq = t.landing.heroSequence;

  return (
    <section className="relative overflow-hidden bg-[#141518] text-[#F5F3EE] border-b border-[#E2DFD7] dark:border-[#2C3037]">
      <img
        src={STUDIO_IMAGES.heroStudio}
        alt={t.landing.heroCaptionLeft}
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#111214] via-[#141518]/80 to-[#141518]/65"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs font-mono font-semibold text-[#E65A41]">
            {seq.coldLabel}
          </p>
          <h1
            className="font-extrabold tracking-tight leading-[1.06] text-[#F5F3EE]"
            style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4rem)', textWrap: 'balance' }}
          >
            {t.landing.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#D5D2CA] leading-relaxed max-w-[56ch]">
            {t.landing.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onCreateClick}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {t.landing.primaryCta}
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold border border-[#3B4049] bg-[#1D1F23]/90 text-[#F5F3EE] hover:bg-[#282B31] transition-colors whitespace-nowrap"
            >
              {t.landing.secondaryCta}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#2C3037] bg-[#191B1F]/90 text-xs font-semibold text-[#F5F3EE] hover:bg-[#22252A] transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#E65A41]" />
                  {t.controls.themeLight}
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#E65A41]" />
                  {t.controls.themeDark}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#2C3037] bg-[#191B1F]/90 text-xs font-semibold text-[#F5F3EE] hover:bg-[#22252A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#E65A41]" />
              {language === 'en' ? t.controls.langAr : t.controls.langEn}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-lg border border-[#2C3037] bg-[#191B1F] p-4 shadow-2xl">
            <div className="aspect-[4/3] rounded overflow-hidden border border-[#2C3037]">
              <img
                src={STUDIO_IMAGES.projectBrand}
                alt={t.landing.heroCaptionRight}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="pt-3 flex items-center justify-between text-xs font-mono text-[#A3A6AE]">
              <span>{t.landing.heroCaptionLeft}</span>
              <span>{t.landing.heroCaptionRight}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScrollFolioHero({ onCreateClick }: EditorialFolioHeroProps) {
  const { t, theme, toggleTheme, language, toggleLanguage, isRtl } = useStudio();
  const seq = t.landing.heroSequence;
  const isFinePointer = useFinePointer();

  const runRef = useRef<HTMLElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameStrokeRef = useRef<HTMLDivElement>(null);

  // Scroll-driven visual layers
  const bgPlateRef = useRef<HTMLDivElement>(null);
  const apertureRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const widePlateRef = useRef<HTMLDivElement>(null);
  const horizonPlinthRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLButtonElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Paused automatically once scroll advances past the cold-open aperture
  const apActiveRef = useRef(true);

  // Interactive 3D perspective motion values for the layered hero folio specimen
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);
  const rawSheenOp = useMotionValue(0);

  const folioSpringConfig = { stiffness: 220, damping: 24, mass: 0.55 };
  const rotateX = useSpring(rawTiltX, folioSpringConfig);
  const rotateY = useSpring(rawTiltY, folioSpringConfig);
  const sheenX = useSpring(rawSheenX, { stiffness: 200, damping: 28 });
  const sheenY = useSpring(rawSheenY, { stiffness: 200, damping: 28 });
  const sheenOpacity = useSpring(rawSheenOp, { stiffness: 240, damping: 26 });
  const sheenBackground = useMotionTemplate`radial-gradient(280px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.16), transparent 70%)`;

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFinePointer || !apActiveRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawTiltX.set(-ny * 10); // subtle ±5deg pitch
    rawTiltY.set(nx * 14); // subtle ±7deg yaw
    rawSheenX.set(((e.clientX - rect.left) / rect.width) * 100);
    rawSheenY.set(((e.clientY - rect.top) / rect.height) * 100);
    rawSheenOp.set(1);
  };

  const resetFolioTilt = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
    rawSheenOp.set(0);
  };

  useEffect(() => {
    const run = runRef.current;
    const outroEl = outroRef.current;
    const stage = stageRef.current;
    const frameStroke = frameStrokeRef.current;
    const bgPlate = bgPlateRef.current;
    const aperture = apertureRef.current;
    const gallery = galleryRef.current;
    const widePlate = widePlateRef.current;
    const horizonPlinth = horizonPlinthRef.current;
    const grain = grainRef.current;
    const cue = cueRef.current;
    const progressBar = progressBarRef.current;

    if (
      !run ||
      !outroEl ||
      !stage ||
      !frameStroke ||
      !bgPlate ||
      !aperture ||
      !gallery ||
      !widePlate ||
      !horizonPlinth ||
      !grain ||
      !cue ||
      !progressBar
    ) {
      return;
    }

    // Generate static DPR-scaled paper grain once
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const tile = grainTile(128, 10);
    if (tile) {
      grain.style.backgroundImage = `url(${tile})`;
      grain.style.backgroundSize = `${128 / dpr}px ${128 / dpr}px`;
    }

    // Parse all editorial beats, lines, and word/letter spans
    const beatNodes = Array.from(stage.querySelectorAll<HTMLElement>('[data-beat]')).map((el) => {
      let riseIdx = 0;
      let clock = 0;
      const lines: LineNode[] = Array.from(el.querySelectorAll<HTMLElement>('[data-l]')).map(
        (line, j) => {
          const spans = Array.from(line.querySelectorAll<HTMLElement>('[data-w]'));
          const words: WordNode[] = spans.map((w, k) => {
            const char = w.classList.contains('ef-c');
            const node: WordNode = {
              el: w,
              k,
              n: spans.length,
              char,
              t0: clock,
              dur: char ? 950 : 1450,
            };
            clock += char ? 28 : 130;
            return node;
          });
          clock = j === 0 ? 180 : clock + 160;
          return {
            el: line,
            j,
            delay: line.dataset.delay ? Number(line.dataset.delay) : j,
            rise: line.hasAttribute('data-rise') ? riseIdx++ : -1,
            words,
          };
        }
      );
      return { el, id: el.dataset.beat as BeatId, lines };
    });

    const riseBeat = beatNodes.find((b) => b.id === 'rise');

    let cur = 0;
    let outro = 0;
    let first = true;
    const introStart = performance.now();

    let runTop = run.getBoundingClientRect().top;
    let runHeight = Math.max(1, run.offsetHeight);
    let stageW = Math.max(1, stage.clientWidth);
    let stageH = Math.max(1, stage.clientHeight);
    let outroPx = Math.max(1, outroEl.offsetHeight);
    let riseBox = { y: 0, h: 1 };
    let plinthBaseTop = Math.max(1, stageH - horizonPlinth.offsetHeight);

    const measure = () => {
      runHeight = Math.max(1, run.offsetHeight);
      stageW = Math.max(1, stage.clientWidth);
      stageH = Math.max(1, stage.clientHeight);
      outroPx = Math.max(1, outroEl.offsetHeight);
      plinthBaseTop = Math.max(1, stageH - horizonPlinth.offsetHeight);
      if (riseBeat) {
        riseBox = {
          y: riseBeat.el.offsetTop,
          h: Math.max(1, riseBeat.el.offsetHeight),
        };
      }
      const aspect = stageW / stageH;
      const narrow = stageW <= 640 || aspect < 0.82;
      const finalSide = narrow ? 16 : Math.min(56, Math.max(24, stageW * 0.035));
      const finalTop = narrow ? 76 : 92;
      const finalBottom = stageH * (narrow ? 0.09 : 0.08);
      put(
        frameStroke,
        'inset',
        `${finalTop.toFixed(1)}px ${finalSide.toFixed(1)}px ${finalBottom.toFixed(1)}px`
      );
    };

    measure();
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(stage);
    ro.observe(run);

    const read = () => {
      runTop = run.getBoundingClientRect().top;
    };

    const write = (now: number, dt: number) => {
      const span = Math.max(1, runHeight - stageH - outroPx);
      const target = clamp(-runTop / span);
      const outroTarget = clamp((-runTop - span) / outroPx);

      if (first) {
        cur = target;
        outro = outroTarget;
        first = false;
      }

      cur = follow(cur, target, dt, TAU);
      outro = follow(outro, outroTarget, dt, 0.08);

      const p = cur;
      const t = CAMERA_DRIVE(p); // 0..10
      const o = smooth(outro);

      // Subtle timeline hairline indicator inside the stage
      put(progressBar, 'transform', `scaleX(${Math.max(0.02, p).toFixed(4)})`);

      // 1) Outer desk/studio plate pushes softly & fades as camera passes through the aperture
      const bgScale = 1.01 + 0.14 * smooth(clamp(t / 4.8));
      const bgOp = 1 - smooth(clamp((t - 2.6) / 1.9));
      if (bgOp > 0.005) {
        put(bgPlate, 'visibility', 'visible');
        put(bgPlate, 'transform', `translate3d(0, 0, 0) scale(${bgScale.toFixed(4)})`);
        put(bgPlate, 'opacity', bgOp.toFixed(3));
      } else {
        put(bgPlate, 'opacity', '0');
        put(bgPlate, 'visibility', 'hidden');
      }

      // 2) Architectural Folio Aperture expands past camera lens ("through the frame")
      const apScale = APERTURE_SCALE(t);
      const apOp = 1 - smooth(clamp((t - 3.65) / 1.15));
      apActiveRef.current = apOp >= 0.35;
      if (apOp >= 0.005) {
        const apDriftX = (isRtl ? 1 : -1) * smooth(clamp(t / 4.5)) * 4.5;
        put(aperture, 'visibility', 'visible');
        put(
          aperture,
          'transform',
          `translate3d(${apDriftX.toFixed(2)}%, 0, 0) scale(${apScale.toFixed(4)})`
        );
        put(aperture, 'opacity', apOp.toFixed(3));
      } else {
        put(aperture, 'opacity', '0');
        put(aperture, 'visibility', 'hidden');
      }

      // 3) Exhibition gallery spread appears inside the aperture & transitions to wide context
      const galReveal = smooth(clamp((t - 1.2) / 2.2));
      const galScale = 1.05 - 0.05 * smooth(clamp((t - 2.0) / 5.5));
      const galExit = smooth(clamp((t - 6.6) / 1.9));
      const galOp = galReveal * (1 - galExit);
      if (galOp >= 0.005) {
        put(gallery, 'visibility', 'visible');
        put(
          gallery,
          'transform',
          `translate3d(0, 0, 0) scale(${galScale.toFixed(4)})`
        );
        put(gallery, 'opacity', galOp.toFixed(3));
      } else {
        put(gallery, 'opacity', '0');
        put(gallery, 'visibility', 'hidden');
      }

      // 4) Horizon plinth sweeps across the mid-lower third for the clipped "rise" beat
      const plinthIn = smooth(clamp((t - 4.1) / 1.2));
      const plinthOut = smooth(clamp((t - 7.3) / 1.4));
      const plinthOp = plinthIn * (1 - plinthOut);
      const plinthY = (1 - plinthIn) * 14 + plinthOut * 10;
      const plinthTop = plinthBaseTop + (plinthY / 100) * stageH;
      if (plinthOp >= 0.005) {
        put(horizonPlinth, 'visibility', 'visible');
        put(horizonPlinth, 'transform', `translate3d(0, ${plinthY.toFixed(2)}vh, 0)`);
        put(horizonPlinth, 'opacity', plinthOp.toFixed(3));
      } else {
        put(horizonPlinth, 'opacity', '0');
        put(horizonPlinth, 'visibility', 'hidden');
      }

      // 5) Final wide framed plate with continuous subtle pull-back settle + outro recede
      const wideIn = smooth(clamp((t - 6.8) / 1.6));
      if (wideIn >= 0.005) {
        const settle = smooth(clamp((p - 0.8) / 0.2));
        const wideScale = (1 + 0.032 * (1 - settle)) * (1 - 0.028 * o);
        put(widePlate, 'visibility', 'visible');
        put(widePlate, 'opacity', wideIn.toFixed(3));
        put(widePlate, 'transform', `translate3d(0, 0, 0) scale(${wideScale.toFixed(4)})`);
      } else {
        put(widePlate, 'opacity', '0');
        put(widePlate, 'visibility', 'hidden');
      }

      // 6) Signature Outro: Stage releases screen edges via clip-path: inset(...)
      //    and frameStroke fades/scales cleanly with zero layout writes
      const narrow = stageW <= 640 || stageW / stageH < 0.82;
      const side = (narrow ? 16 : Math.min(56, Math.max(24, stageW * 0.035))) * o;
      const top = (narrow ? 76 : 92) * o;
      const bottom = stageH * (narrow ? 0.09 : 0.08) * o;
      const insetVal =
        o < 0.001
          ? 'none'
          : `inset(${top.toFixed(1)}px ${side.toFixed(1)}px ${bottom.toFixed(1)}px round 6px)`;
      put(stage, 'clip-path', insetVal);
      if (o < 0.001) {
        put(frameStroke, 'opacity', '0');
        put(frameStroke, 'visibility', 'hidden');
      } else {
        put(frameStroke, 'visibility', 'visible');
        put(frameStroke, 'opacity', o.toFixed(3));
        put(frameStroke, 'transform', `scale(${(1 + 0.04 * (1 - o)).toFixed(4)})`);
      }

      // 7) Cinematic Typography Choreography (skip offscreen beats completely)
      const since = now - introStart;
      let introLeft = false;

      for (const b of beatNodes) {
        const beat = BEATS[b.id];

        // Soft out-of-focus exit (final beat leaves as outro starts)
        const x =
          b.id === 'final'
            ? smooth(clamp(outro / 0.42))
            : beat.out
            ? smooth(clamp((p - beat.out[0]) / (beat.out[1] - beat.out[0])))
            : 0;
        const op = 1 - x;

        const beforeBeat = b.id !== 'cold' && p < beat.in[0] - 0.015;
        if (op < 0.008 || beforeBeat) {
          put(b.el, 'opacity', '0');
          put(b.el, 'visibility', 'hidden');
          put(b.el, 'filter', 'none');
          if (beat.interactive) put(b.el, 'pointer-events', 'none');
          continue;
        }

        let visible = 0;
        let rising = false;

        for (const line of b.lines) {
          if (line.rise >= 0 && beat.rise) {
            const [a, z] = beat.in;
            const u = clamp(
              (p - a - line.rise * RISE.stagger) / (z - a - 2 * RISE.stagger)
            );
            const e = easeOut(u);
            if (e < 1) rising = true;
            visible = Math.max(visible, e);
            put(line.el, 'opacity', Math.min(1, e * 6).toFixed(3));
            put(
              line.el,
              'transform',
              `translate3d(0, ${((1 - e) * RISE.depth * stageH).toFixed(2)}px, 0)`
            );
            continue;
          }

          for (const w of line.words) {
            let e: number;
            if (b.id === 'cold') {
              e = easeOutQuart(clamp((since - w.t0) / w.dur));
              if (e < 1) introLeft = true;
            } else {
              const [a, z] = beat.rise && beat.after ? beat.after : beat.in;
              const lineStart = beat.rise ? 0 : line.delay * STAGGER;
              const step = w.char ? CHAR_STAGGER : WORD_STAGGER;
              e = easeOutQuart(clamp((p - a - lineStart - w.k * step) / (z - a)));
            }
            visible = Math.max(visible, e);
            cine(w, e, isRtl);
          }
        }

        put(b.el, 'opacity', op.toFixed(3));
        put(
          b.el,
          'transform',
          x < 0.002
            ? 'none'
            : `translate3d(0, ${(-x * 10).toFixed(2)}px, 0) scale(${(1 + 0.015 * x).toFixed(4)})`
        );
        const exitBlur = Math.round(x * 5 * 2) / 2;
        put(
          b.el,
          'filter',
          x < 0.04 || op < 0.02 || exitBlur < 0.5 ? 'none' : `blur(${exitBlur.toFixed(1)}px)`
        );
        const isVis = b.id === 'cold' ? op >= 0.01 : op >= 0.01 && visible >= 0.01;
        put(b.el, 'visibility', isVis ? 'visible' : 'hidden');
        if (beat.interactive) {
          const canClick = b.id === 'cold' ? op >= 0.25 : op >= 0.25 && visible >= 0.25;
          put(b.el, 'pointer-events', canClick ? 'auto' : 'none');
        }

        // Clipped rising headline behind the architectural horizon plinth edge
        if (beat.rise) {
          if (rising && visible > 0.01) {
            const relTop = clamp(plinthTop - riseBox.y - 2, -200, stageH);
            put(
              b.el,
              'clip-path',
              `inset(-120px -80px ${Math.max(0, riseBox.h - relTop).toFixed(1)}px -80px)`
            );
          } else {
            put(b.el, 'clip-path', 'none');
          }
        }
      }

      // Scroll cue fades in cleanly after intro typography, fades out on first scroll
      const cueIn = easeOut(clamp((since - 1400) / 900));
      if (cueIn < 1) introLeft = true;
      const cueOut = smooth(clamp((p - 0.005) / 0.03));
      const cueOp = cueIn * (1 - cueOut) * 0.88;
      put(cue, 'opacity', cueOp.toFixed(3));
      put(cue, 'pointer-events', cueOp > 0.2 ? 'auto' : 'none');

      return cur !== target || outro !== outroTarget || introLeft;
    };

    const removeScene = addScene(run, { read, write });
    wake();

    return () => {
      ro.disconnect();
      removeScene();
    };
  }, [isRtl, language]);

  const handleScrollNext = () => {
    window.scrollBy({
      top: Math.round(window.innerHeight * 0.88),
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={runRef}
      aria-label={seq.coldLabel}
      className="relative bg-[#FAF8F4] dark:bg-[#111214]"
      style={{ height: '335svh' }}
    >
      {/* Invisible outro scroll-span marker */}
      <div
        ref={outroRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 start-0 w-px"
        style={{ height: '54svh' }}
      />

      {/* Sticky Cinematic Editorial Stage */}
      <div
        ref={stageRef}
        onPointerMove={isFinePointer ? handleStagePointerMove : undefined}
        onPointerLeave={isFinePointer ? resetFolioTilt : undefined}
        className="sticky top-0 h-[100svh] overflow-hidden bg-[#141518] text-[#F5F3EE] isolate"
        style={{ contain: 'layout paint' }}
      >
        {/* Layer 1: Intimate Studio Desk Frame */}
        <div
          ref={bgPlateRef}
          className="absolute inset-0 will-change-transform pointer-events-none"
        >
          <img
            src={STUDIO_IMAGES.heroStudio}
            alt=""
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#111214]/95 via-[#141518]/78 to-[#141518]/45 rtl:bg-gradient-to-tl" />
        </div>

        {/* Layer 2: Architectural Open Folio Aperture (3D layered deck responsive to pointer) */}
        <div
          ref={apertureRef}
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-end rtl:justify-start px-6 sm:px-14 lg:px-20 pointer-events-none will-change-transform"
        >
          <motion.div
            style={{
              transformPerspective: 1200,
              transformStyle: 'preserve-3d',
              rotateX: isFinePointer ? rotateX : 0,
              rotateY: isFinePointer ? rotateY : 0,
            }}
            className="relative w-[min(46vw,520px)] max-md:w-[min(82vw,380px)] aspect-[4/3] will-change-transform"
          >
            {/* Depth Layer 1 (Back): Archival Index Folio Sheet */}
            <div
              className="hidden sm:flex absolute inset-0 rounded-md border border-[#F5F3EE]/16 bg-[#191B1F]/90 shadow-xl items-end justify-between p-3.5"
              style={{
                transform: 'translate3d(-14px, 14px, -28px)',
              }}
            >
              <span className="text-[10px] font-mono text-[#A3A6AE] tracking-wider">
                PORTIVA ARCHIVE
              </span>
              <span className="text-[10px] font-mono text-[#E65A41]">
                02 / 05
              </span>
            </div>

            {/* Depth Layer 2 (Primary): Framed Folio Showcase Card */}
            <div
              className="relative w-full h-full rounded-md border border-[#F5F3EE]/30 bg-[#191B1F]/75 shadow-2xl overflow-hidden"
              style={{ transform: 'translateZ(0px)' }}
            >
              {/* Folded Folio Corner Accent */}
              <div className="absolute top-0 end-0 z-20 w-8 h-8 bg-[#141518] border-b border-s border-[#F5F3EE]/25">
                <span className="block w-full h-full bg-[#E65A41]/85" />
              </div>
              <img
                src={STUDIO_IMAGES.projectBrand}
                alt=""
                decoding="async"
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111214]/82 via-transparent to-[#111214]/25" />

              {/* Subtle coated-stock pointer light sheen */}
              {isFinePointer && (
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: sheenBackground,
                    opacity: sheenOpacity,
                  }}
                />
              )}

              <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[11px] font-mono text-[#F5F3EE]/85">
                <span>{t.landing.heroCaptionLeft}</span>
                <span className="text-[#E65A41]">01 / 05</span>
              </div>
            </div>

            {/* Depth Layer 3 (Front): Floating Editorial Metadata Plate */}
            <div
              className="hidden sm:flex absolute -top-3.5 -start-4 z-30 items-center gap-2 rounded border border-[#F5F3EE]/25 bg-[#141518]/92 px-3 py-1.5 shadow-xl"
              style={{
                transform: 'translateZ(26px)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#E65A41]" />
              <span className="text-[10px] font-mono font-semibold tracking-wider text-[#F5F3EE]">
                EDITION · LTR / RTL
              </span>
            </div>
          </motion.div>
        </div>

        {/* Layer 3: Inside Exhibition Spread */}
        <div
          ref={galleryRef}
          aria-hidden="true"
          className="absolute inset-0 opacity-0 pointer-events-none will-change-transform"
        >
          <img
            src={STUDIO_IMAGES.projectFintech}
            alt=""
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111214]/92 via-[#141518]/74 to-[#111214]/45 rtl:bg-gradient-to-l" />

          {/* Architectural Swiss Grid Overlay Lines */}
          <div className="absolute inset-0 max-w-7xl mx-auto px-6 grid grid-cols-4 pointer-events-none">
            <div className="border-s border-[#F5F3EE]/10 h-full" />
            <div className="border-s border-[#F5F3EE]/10 h-full" />
            <div className="border-s border-[#F5F3EE]/10 h-full" />
            <div className="border-x border-[#F5F3EE]/10 h-full" />
          </div>
        </div>

        {/* Layer 4: Architectural Plinth Horizon (foreground edge for clipped rising headline) */}
        <div
          ref={horizonPlinthRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[50svh] sm:h-[48svh] opacity-0 pointer-events-none will-change-transform z-10"
        >
          <div className="max-w-7xl mx-auto h-full px-6">
            <div className="relative h-full rounded-t-lg border-t border-x border-[#F5F3EE]/25 bg-[#191B1F] overflow-hidden shadow-2xl">
              <div className="px-5 py-3 border-b border-[#2C3037] bg-[#141518] flex items-center justify-between text-[11px] font-mono text-[#A3A6AE]">
                <span className="flex items-center gap-2">
                  <PortivaMark className="w-4 h-4 text-[#F5F3EE]" />
                  <span>portiva.press / architecture</span>
                </span>
                <span className="text-[#E65A41]">RTL · LTR · 1440px</span>
              </div>
              <img
                src={STUDIO_IMAGES.projectSpatial}
                alt=""
                decoding="async"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111214]/85 via-transparent to-transparent" />
            </div>
          </div>
        </div>

        {/* Layer 5: Settled Wide Publication Composition */}
        <div
          ref={widePlateRef}
          aria-hidden="true"
          className="absolute inset-0 opacity-0 pointer-events-none will-change-transform z-10"
        >
          <img
            src={STUDIO_IMAGES.projectBrand}
            alt=""
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111214]/94 via-[#141518]/72 to-[#141518]/55" />
          {/* Inset Specimen Preview Card */}
          <div className="hidden lg:flex absolute end-16 bottom-16 w-[380px] rounded-lg border border-[#F5F3EE]/20 bg-[#191B1F]/92 p-4 flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#A3A6AE]">
              <span>{t.landing.heroCaptionRight}</span>
              <span className="text-[#E65A41]">PDF · HTML · ZIP · JSON</span>
            </div>
            <div className="aspect-[16/10] rounded overflow-hidden border border-[#2C3037]">
              <img
                src={STUDIO_IMAGES.heroStudio}
                alt=""
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Static DPR Paper/Film Grain Overlay */}
        <div
          ref={grainRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-repeat z-20"
          style={{ imageRendering: 'pixelated', transform: 'translateZ(0)' }}
        />

        {/* Hairline Frame Stroke highlighted during the outro inset */}
        <div
          ref={frameStrokeRef}
          aria-hidden="true"
          className="absolute pointer-events-none rounded-[6px] border border-[#C83E26]/40 dark:border-[#E65A41]/45 opacity-0 z-30"
        />

        {/* Subtle Scroll Sequence Progress Rule inside stage bottom */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-[2px] bg-[#F5F3EE]/10 z-30 pointer-events-none"
        >
          <div
            ref={progressBarRef}
            className="h-full bg-[#E65A41] origin-left rtl:origin-right will-change-transform"
            style={{ transform: 'scaleX(0.02)' }}
          />
        </div>

        {/* Typography Copy Beats */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          <div className="relative max-w-7xl mx-auto h-full px-6">
            {/* Beat 1: Cold Open (Immediate Load + Interactive CTAs) */}
            <div
              data-beat="cold"
              className="absolute start-6 end-6 sm:end-auto top-24 sm:top-28 max-w-2xl"
            >
              <TrackedLabel text={seq.coldLabel} isRtl={isRtl} />

              <h1
                className="font-extrabold tracking-tight leading-[1.04] text-[#F5F3EE] mb-5"
                style={{ fontSize: 'clamp(2.3rem, 4.6vw, 4.15rem)' }}
              >
                <span data-l="" className="block">
                  <SplitWords text={seq.coldLine1} />
                </span>
                <span data-l="" className="block">
                  <SplitWords text={seq.coldLine2} />
                </span>
              </h1>

              <p
                data-l=""
                data-delay="3"
                className="text-sm sm:text-base text-[#D5D2CA] leading-relaxed max-w-[52ch] mb-6"
              >
                <SplitWords text={t.tagline} />
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-5">
                <StudioButton
                  onClick={onCreateClick}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] dark:hover:bg-[#D44B33] transition-colors cursor-pointer whitespace-nowrap shadow-lg"
                >
                  <Plus className="w-4 h-4 transition-transform duration-150 group-hover:rotate-90" />
                  {t.landing.primaryCta}
                </StudioButton>
                <MagneticLink
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold border border-[#F5F3EE]/25 bg-[#191B1F]/92 text-[#F5F3EE] hover:bg-[#22252A] transition-colors whitespace-nowrap"
                >
                  {t.landing.secondaryCta}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </MagneticLink>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#F5F3EE]/20 bg-[#141518]/80 text-xs font-semibold text-[#F5F3EE] hover:bg-[#22252A] hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E65A41] transition-all duration-150 cursor-pointer whitespace-nowrap"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#E65A41]" />
                      {t.controls.themeLight}
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#E65A41]" />
                      {t.controls.themeDark}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#F5F3EE]/20 bg-[#141518]/80 text-xs font-semibold text-[#F5F3EE] hover:bg-[#22252A] hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E65A41] transition-all duration-150 cursor-pointer whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5 text-[#E65A41]" />
                  {language === 'en' ? t.controls.langAr : t.controls.langEn}
                </button>
              </div>
            </div>

            {/* Beat 2: Inside the Press */}
            <div
              data-beat="craft"
              className="absolute start-6 end-6 sm:end-auto top-28 sm:top-32 max-w-xl opacity-0 invisible"
            >
              <TrackedLabel text={seq.craftLabel} isRtl={isRtl} />
              <h2
                className="font-extrabold tracking-tight leading-[1.06] text-[#F5F3EE] mb-4"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}
              >
                <span data-l="" className="block">
                  <SplitWords text={seq.craftTitle} />
                </span>
              </h2>
              <p
                data-l=""
                data-delay="2"
                className="text-sm sm:text-base text-[#D5D2CA] leading-relaxed max-w-[46ch]"
              >
                <SplitWords text={seq.craftSub} />
              </p>
            </div>

            {/* Beat 3: Clipped Rising Headline (rises behind the folio plinth edge) */}
            <div
              data-beat="rise"
              className="absolute start-6 end-6 sm:start-auto sm:end-12 top-[23svh] sm:top-[25svh] max-w-lg opacity-0 invisible"
            >
              <TrackedLabel text={seq.riseLabel} isRtl={isRtl} />
              <h2
                className="font-extrabold tracking-tight leading-[1.02] text-[#F5F3EE]"
                style={{ fontSize: 'clamp(2.35rem, 4.5vw, 3.9rem)' }}
              >
                {seq.riseLines.map((lineText) => (
                  <span key={lineText} data-l="" data-rise="" className="block will-change-transform">
                    {lineText}
                  </span>
                ))}
              </h2>
            </div>

            {/* Beat 4: Wide Publication Statement + Direct CTA */}
            <div
              data-beat="final"
              className="absolute start-6 end-6 sm:end-auto top-24 sm:top-28 max-w-xl opacity-0 invisible"
            >
              <TrackedLabel text={seq.finalLabel} isRtl={isRtl} />
              <h2
                className="font-extrabold tracking-tight leading-[1.04] text-[#F5F3EE] mb-4"
                style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)' }}
              >
                <span data-l="" data-delay="1" className="block">
                  <SplitWords text={seq.finalLine1} />
                </span>
                <span data-l="" data-delay="2" className="block">
                  <SplitWords text={seq.finalLine2} />
                </span>
              </h2>
              <p
                data-l=""
                data-delay="4"
                className="text-sm sm:text-base text-[#D5D2CA] leading-relaxed max-w-[48ch] mb-6"
              >
                <SplitWords text={seq.finalNote} />
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <StudioButton
                  onClick={onCreateClick}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 transition-transform duration-150 group-hover:rotate-90" />
                  {t.landing.primaryCta}
                </StudioButton>
                <a
                  href="#templates"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold border border-[#F5F3EE]/25 bg-[#191B1F]/80 text-[#F5F3EE] hover:bg-[#22252A] hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E65A41] transition-all duration-150 whitespace-nowrap"
                >
                  {t.nav.templates}
                </a>
              </div>
            </div>

            {/* Bottom Scroll Cue */}
            <button
              ref={cueRef}
              type="button"
              onClick={handleScrollNext}
              className="absolute bottom-7 start-6 inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-[#F5F3EE]/85 hover:text-[#E65A41] transition-colors cursor-pointer opacity-0"
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#E65A41]" />
              <span>{seq.scrollCue}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export const EditorialFolioHero = React.memo(function EditorialFolioHero({
  onCreateClick,
}: EditorialFolioHeroProps) {
  const reduced = useReducedMotionPref();
  return reduced ? (
    <FolioStillHero onCreateClick={onCreateClick} />
  ) : (
    <ScrollFolioHero onCreateClick={onCreateClick} />
  );
});

export default EditorialFolioHero;
