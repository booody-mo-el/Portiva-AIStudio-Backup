import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useStudio } from '../../context/StudioContext';
import { PortivaLogo, PortivaMark } from '../common/PortivaLogo';
import {
  EDITORIAL_CURTAIN_EASE,
  EDITORIAL_SETTLE_EASE,
  WordCurtainWipe,
} from './WordCurtainWipe';

type IntroStage = 'opening' | 'typography' | 'statement' | 'curtainOut' | 'done';

const INTRO_SESSION_KEY = 'portiva_intro_seen_v1';
let introShownInMemory = false;

export function hasSeenPortivaIntro(): boolean {
  if (introShownInMemory) return true;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markPortivaIntroSeen(): void {
  introShownInMemory = true;
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage access errors in private/restricted iframes
  }
}

interface PortivaIntroProps {
  onComplete: () => void;
}

class IntroErrorBoundary extends React.Component<
  { onFail: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    markPortivaIntroSeen();
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * PortivaIntro
 *
 * Four-stage editorial opening powered by WordCurtainWipe:
 * Stage A — Archival Paper opening + Portiva wordmark curtain reveal
 * Stage B — Oversized typography reveal (YOUR WORK. / YOUR IDENTITY. / YOUR NEXT CHAPTER.)
 * Stage C — Editorial Ink sheet wipe + brand statement & tagline
 * Stage D — Continuous upward curtain wipe unveiling the live landing page
 */
function PortivaIntroInner({ onComplete }: PortivaIntroProps) {
  const { t, isRtl } = useStudio();
  const shouldReduce = useReducedMotion();
  const [stage, setStage] = useState<IntroStage>('opening');
  const [skipping, setSkipping] = useState(false);
  const completedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    markPortivaIntroSeen();
    setStage('done');
    onComplete();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    if (completedRef.current) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (shouldReduce) {
      finishIntro();
      return;
    }
    setSkipping(true);
    setStage('curtainOut');
    const exitId = window.setTimeout(finishIntro, 300);
    timersRef.current.push(exitId);
  }, [finishIntro, shouldReduce]);

  // Prevent background scrolling while intro overlay is mounted
  useEffect(() => {
    if (stage === 'done') return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [stage]);

  // Escape key support for quick accessible dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  // Choreographed multi-stage timeline with deterministic safety fallback
  useEffect(() => {
    if (shouldReduce) {
      const reducedFade = window.setTimeout(() => setStage('curtainOut'), 650);
      const reducedDone = window.setTimeout(finishIntro, 950);
      timersRef.current = [reducedFade, reducedDone];
      return () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
      };
    }

    const tTypography = window.setTimeout(() => setStage('typography'), 950);
    const tStatement = window.setTimeout(() => setStage('statement'), 2450);
    const tCurtainOut = window.setTimeout(() => setStage('curtainOut'), 4150);
    const tDone = window.setTimeout(finishIntro, 4850);
    // Hard safety net so the app is never blocked even if main thread stalls
    const tSafety = window.setTimeout(finishIntro, 5400);

    timersRef.current = [tTypography, tStatement, tCurtainOut, tDone, tSafety];

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [finishIntro, shouldReduce]);

  if (stage === 'done') {
    return null;
  }

  const isDarkSheet = stage === 'statement' || stage === 'curtainOut';
  const stageBLines = t.intro.stageBLines;

  if (shouldReduce) {
    return (
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={t.brand}
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 'curtainOut' ? 0 : 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="fixed inset-0 z-[70] bg-[#FAF8F4] text-[#141518] flex flex-col justify-between p-6 sm:p-10 overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E2DFD7] pb-4">
          <PortivaLogo label={t.brand} size="md" />
          <span className="text-[11px] font-mono text-[#4B5058] hidden sm:inline">
            {t.intro.edition}
          </span>
        </div>

        <div className="max-w-4xl mx-auto w-full space-y-5 my-auto">
          <p className="text-xs font-mono font-semibold text-[#C83E26]">
            {t.brand}
          </p>
          <h1
            className="font-extrabold tracking-tight leading-[1.05] text-[#141518]"
            style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4.4rem)' }}
          >
            {t.intro.statement}
          </h1>
          <p className="text-base sm:text-xl font-medium text-[#4B5058]">
            {t.intro.tagline}
          </p>
        </div>

        <div className="flex justify-end border-t border-[#E2DFD7] pt-4">
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#E2DFD7] bg-[#FFFFFF] text-xs font-mono font-semibold text-[#141518] hover:border-[#141518] transition-colors cursor-pointer"
          >
            <span>{t.intro.skip}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t.brand}
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={
        stage === 'curtainOut'
          ? { clipPath: 'inset(0% 0% 100% 0%)' }
          : { clipPath: 'inset(0% 0% 0% 0%)' }
      }
      transition={{
        duration: skipping ? 0.28 : 0.65,
        ease: EDITORIAL_CURTAIN_EASE,
      }}
      className="fixed inset-0 z-[70] h-[100dvh] w-full overflow-hidden bg-[#FAF8F4] text-[#141518] select-none"
    >
      {/* Subtle 4-Column Architectural Swiss Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 max-w-7xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4"
      >
        <div className="border-s border-[#E2DFD7]/70 h-full" />
        <div className="border-s border-[#E2DFD7]/70 h-full hidden sm:block" />
        <div className="border-s border-[#E2DFD7]/70 h-full hidden sm:block" />
        <div className="border-x border-[#E2DFD7]/70 h-full" />
      </div>

      {/* Leading-edge Signal Vermilion wipe rule visible during Stage D final reveal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[#C83E26] z-50"
      />

      {/* Stage A & B Surface (Archival Paper #FAF8F4 + Soft Stone frame accents) */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-10 py-6 sm:py-8 flex flex-col justify-between">
        {/* Top Editorial Masthead */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E2DFD7] pb-4">
          <motion.div
            initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.2 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_CURTAIN_EASE }}
          >
            <PortivaLogo label={t.brand} size="md" />
          </motion.div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="text-[11px] font-mono text-[#4B5058] hidden sm:inline"
          >
            {t.intro.edition}
          </motion.span>
        </div>

        {/* Center Stage Content (Stage A Opening -> Stage B Typography Reveal) */}
        <div className="relative flex-1 flex items-center">
          <AnimatePresence mode="wait">
            {stage === 'opening' && (
              <motion.div
                key="stage-a"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: EDITORIAL_SETTLE_EASE }}
                className="w-full flex flex-col items-start gap-6"
              >
                <div className="relative inline-flex items-center gap-4 overflow-hidden">
                  <motion.div
                    initial={{ scale: 0.88, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.48, ease: EDITORIAL_SETTLE_EASE }}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-md border border-[#E2DFD7] bg-[#FFFFFF] flex items-center justify-center shadow-sm"
                  >
                    <PortivaMark className="w-7 h-7 text-[#141518]" />
                  </motion.div>

                  <div>
                    <div className="text-[11px] font-mono font-semibold text-[#C83E26] mb-1">
                      01 / 03
                    </div>
                    <WordCurtainWipe
                      text={t.brand}
                      delay={0.08}
                      duration={0.55}
                      curtainColor="#141518"
                      isRtl={isRtl}
                      className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#141518]"
                    />
                  </div>
                </div>

                {/* Architectural curtain divider rule */}
                <motion.div
                  initial={{ scaleX: 0, originX: isRtl ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: EDITORIAL_CURTAIN_EASE }}
                  className="w-full max-w-md h-px bg-[#141518]/25"
                />
              </motion.div>
            )}

            {stage === 'typography' && (
              <motion.div
                key="stage-b"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="w-full space-y-3 sm:space-y-4"
              >
                {stageBLines.map((line, idx) => {
                  const words = line.trim().split(/\s+/);
                  const isFinalLine = idx === stageBLines.length - 1;
                  return (
                    <div
                      key={line}
                      className="flex items-baseline gap-4 sm:gap-6 border-b border-[#E2DFD7]/80 pb-2.5 sm:pb-3"
                    >
                      <span className="text-[11px] font-mono font-semibold tabular-nums text-[#4B5058] shrink-0">
                        0{idx + 1}
                      </span>
                      <div
                        className="font-extrabold tracking-tight leading-[0.98] text-[#141518]"
                        style={{
                          fontSize: 'clamp(2.15rem, 6.8vw, 5.4rem)',
                        }}
                      >
                        <WordCurtainWipe
                          text={line}
                          delay={idx * 0.22}
                          wordStagger={0.06}
                          duration={0.55}
                          curtainColor={isFinalLine ? '#C83E26' : '#141518'}
                          accentWordIndex={isFinalLine ? words.length - 1 : undefined}
                          accentClassName="text-[#C83E26]"
                          isRtl={isRtl}
                        />
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Masthead Rule */}
        <div className="flex items-center justify-between border-t border-[#E2DFD7] pt-4 text-xs text-[#4B5058]">
          <span className="font-mono text-[11px]">{t.intro.tagline}</span>
          <span aria-hidden="true" className="w-24" />
        </div>
      </div>

      {/* Stage C & D Editorial Ink Sheet Wipes Over Stage B -> Then Wipes Away to Reveal Landing */}
      <motion.div
        aria-hidden={!isDarkSheet}
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={
          isDarkSheet
            ? { clipPath: 'inset(0% 0% 0% 0%)' }
            : { clipPath: 'inset(100% 0% 0% 0%)' }
        }
        transition={{
          duration: 0.62,
          ease: EDITORIAL_CURTAIN_EASE,
        }}
        className="absolute inset-0 z-20 bg-[#141518] text-[#FAF8F4] flex flex-col justify-between px-6 sm:px-10 py-6 sm:py-8"
      >
        {/* Subtle Soft Stone grid hairlines over Editorial Ink */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 max-w-7xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4"
        >
          <div className="border-s border-[#FAF8F4]/10 h-full" />
          <div className="border-s border-[#FAF8F4]/10 h-full hidden sm:block" />
          <div className="border-s border-[#FAF8F4]/10 h-full hidden sm:block" />
          <div className="border-x border-[#FAF8F4]/10 h-full" />
        </div>

        {/* Top Folio Bar inside Stage C */}
        <div className="relative z-10 max-w-7xl mx-auto w-full flex items-center justify-between border-b border-[#FAF8F4]/15 pb-4">
          <span className="inline-flex items-center gap-2.5 text-[#FAF8F4]">
            <PortivaMark className="w-6 h-6 text-[#FAF8F4]" />
            <span className="text-lg font-extrabold tracking-tight">{t.brand}</span>
          </span>
          <span className="text-[11px] font-mono text-[#C83E26] font-semibold">
            {t.intro.edition}
          </span>
        </div>

        {/* Stage C — Brand Statement + Tagline revealed via WordCurtainWipe */}
        {isDarkSheet && (
          <div className="relative z-10 max-w-7xl mx-auto w-full my-auto">
            <div className="max-w-4xl space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[#C83E26] font-semibold">
                <span className="inline-block w-5 h-px bg-[#C83E26]" />
                <span>{t.brand}</span>
              </div>

              <h1
                className="font-extrabold tracking-tight leading-[1.04] text-[#FAF8F4]"
                style={{ fontSize: 'clamp(2.25rem, 5.2vw, 4.35rem)' }}
              >
                <WordCurtainWipe
                  text={t.intro.statement}
                  delay={0.18}
                  wordStagger={0.05}
                  duration={0.5}
                  curtainColor="#C83E26"
                  accentWordIndex={
                    t.intro.statement.trim().split(/\s+/).length - 1
                  }
                  accentClassName={
                    isRtl
                      ? 'text-[#E65A41]'
                      : '[font-family:var(--font-serif)] italic font-normal text-[#FAF8F4]'
                  }
                  isRtl={isRtl}
                />
              </h1>

              <div className="pt-2">
                <WordCurtainWipe
                  text={t.intro.tagline}
                  delay={0.5}
                  wordStagger={0.035}
                  duration={0.42}
                  curtainColor="#F2EFE9"
                  isRtl={isRtl}
                  className="text-base sm:text-xl font-medium text-[#D5D2CA]"
                />
              </div>
            </div>
          </div>
        )}

        <div className="relative z-10 max-w-7xl mx-auto w-full flex items-center justify-between border-t border-[#FAF8F4]/15 pt-4 text-xs text-[#A3A6AE]">
          <span className="font-mono text-[11px] text-[#A3A6AE]">
            PORTIVA PRESS
          </span>
          <span aria-hidden="true" className="w-24" />
        </div>
      </motion.div>

      {/* Discreet Skip Intro Control — adapts contrast across light/dark curtains */}
      <button
        type="button"
        onClick={handleSkip}
        aria-label={t.intro.skip}
        className={`group fixed bottom-5 end-6 sm:bottom-7 sm:end-10 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-md border text-xs font-mono font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26] cursor-pointer whitespace-nowrap ${
          isDarkSheet
            ? 'border-[#FAF8F4]/25 bg-[#141518]/90 text-[#FAF8F4] hover:border-[#C83E26] hover:text-[#FAF8F4]'
            : 'border-[#E2DFD7] bg-[#FFFFFF]/95 text-[#4B5058] hover:border-[#141518] hover:text-[#141518]'
        }`}
      >
        <span>{t.intro.skip}</span>
        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
      </button>
    </motion.div>
  );
}

export function PortivaIntro({ onComplete }: PortivaIntroProps) {
  return (
    <IntroErrorBoundary onFail={onComplete}>
      <PortivaIntroInner onComplete={onComplete} />
    </IntroErrorBoundary>
  );
}

export default PortivaIntro;
