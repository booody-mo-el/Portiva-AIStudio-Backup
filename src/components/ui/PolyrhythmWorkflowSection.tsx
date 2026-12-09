import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useStudio } from '../../context/StudioContext';
import { OrbitWorkflowStage } from '../../video/PolyrhythmOrbitComposition';
import { PortivaMark } from '../common/PortivaLogo';
import { ScrollReveal } from '../common/MotionPrimitives';

const LazyPolyrhythmPlayerViewport = lazy(
  () => import('./PolyrhythmPlayerViewport')
);

class PlayerErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Static editorial orbital infographic fallback.
 * Rendered while the Remotion player bundle lazy-loads, when
 * prefers-reduced-motion is active, or if browser playback fails.
 */
function StaticWorkflowFallback({
  stages,
  brandLabel,
  isRtl,
}: {
  stages: ReadonlyArray<OrbitWorkflowStage>;
  brandLabel: string;
  isRtl: boolean;
}) {
  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#141518] p-6 sm:p-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Static Concentric Orbital Schematic */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <svg
              viewBox="0 0 280 280"
              className="w-full h-full"
              aria-hidden="true"
            >
              {[44, 70, 96, 122].map((r, i) => (
                <circle
                  key={r}
                  cx="140"
                  cy="140"
                  r={r}
                  fill="none"
                  className={
                    i === 0
                      ? 'stroke-[#C83E26] dark:stroke-[#E65A41]'
                      : 'stroke-[#E2DFD7] dark:stroke-[#2C3037]'
                  }
                  strokeWidth={i === 0 ? 1.5 : 1}
                />
              ))}
              {/* Fixed orbital nodes on static schematic */}
              {[
                { x: 184, y: 140, label: '01', active: true },
                { x: 140, y: 70, label: '02', active: false },
                { x: 44, y: 140, label: '03', active: false },
                { x: 140, y: 262, label: '04', active: false },
              ].map((n) => (
                <g key={n.label}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r="13"
                    className={
                      n.active
                        ? 'fill-[#C83E26] dark:fill-[#E65A41]'
                        : 'fill-[#FFFFFF] dark:fill-[#191B1F] stroke-[#141518] dark:stroke-[#F5F3EE]'
                    }
                    strokeWidth={n.active ? 0 : 1.25}
                  />
                  <text
                    x={n.x}
                    y={n.y + 3.5}
                    textAnchor="middle"
                    className={
                      n.active
                        ? 'fill-white text-[10px] font-mono font-bold'
                        : 'fill-[#141518] dark:fill-[#F5F3EE] text-[10px] font-mono font-bold'
                    }
                  >
                    {n.label}
                  </text>
                </g>
              ))}
            </svg>

            <div className="absolute w-16 h-16 rounded-full border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] flex flex-col items-center justify-center shadow-sm">
              <PortivaMark className="w-5 h-5 text-[#141518] dark:text-[#F5F3EE]" />
              <span className="sr-only">{brandLabel}</span>
            </div>
          </div>
        </div>

        {/* 4 Editorial Stage Cards */}
        <div className="lg:col-span-7 space-y-3">
          {stages.map((st, idx) => (
            <div
              key={st.step}
              className={`rounded-md border p-4 transition-colors ${
                idx === 0
                  ? 'border-[#141518] dark:border-[#F5F3EE] bg-[#FFFFFF] dark:bg-[#191B1F]'
                  : 'border-[#E2DFD7] dark:border-[#2C3037] bg-[#F2EFE9]/75 dark:bg-[#191B1F]/70'
              }`}
            >
              <div className="flex items-center gap-3 mb-1">
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    idx === 0
                      ? 'text-[#C83E26] dark:text-[#E65A41]'
                      : 'text-[#4B5058] dark:text-[#A3A6AE]'
                  }`}
                >
                  {st.step}
                </span>
                <span className="text-sm font-extrabold tracking-wide text-[#141518] dark:text-[#F5F3EE]">
                  {st.label}
                </span>
              </div>
              <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * PolyrhythmWorkflowSection
 *
 * Dedicated landing page section ("From first idea to your portfolio.")
 * housing the Remotion PolyrhythmOrbitComposition via lazy @remotion/player
 * with viewport-triggered loading, off-screen auto-pause, mobile aspect adaptation,
 * and static fallback.
 */
export const PolyrhythmWorkflowSection = React.memo(function PolyrhythmWorkflowSection() {
  const { t, theme, isRtl } = useStudio();
  const shouldReduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isTabActive, setIsTabActive] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [isCompact, setIsCompact] = useState(false);

  // Lazy-activate Remotion player chunk once section approaches viewport,
  // and continuously track active viewport visibility to pause offscreen playback.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldReduce) return;

    const preloadIo = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setHasLoaded(true);
          preloadIo.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    preloadIo.observe(el);

    const activeIo = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(Boolean(entry?.isIntersecting));
      },
      { rootMargin: '40px 0px', threshold: 0.02 }
    );
    activeIo.observe(el);

    return () => {
      preloadIo.disconnect();
      activeIo.disconnect();
    };
  }, [shouldReduce]);

  useEffect(() => {
    const onVisibilityChange = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Switch between 1200x680 desktop and 720x920 compact composition aspect ratio
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const wf = t.landing.orbitWorkflow;
  const fallbackNode = useMemo(
    () => (
      <StaticWorkflowFallback
        stages={wf.stages}
        brandLabel={t.brand}
        isRtl={isRtl}
      />
    ),
    [wf.stages, t.brand, isRtl]
  );

  return (
    <section
      id="workflow"
      className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-16 lg:py-24 bg-[#FAF8F4] dark:bg-[#111214]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <ScrollReveal className="max-w-2xl mb-10">
          <p className="text-xs font-mono font-semibold text-[#C83E26] dark:text-[#E65A41] mb-3">
            {wf.eyebrow}
          </p>
          <h2
            className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-[#141518] dark:text-[#F5F3EE] mb-3"
            style={{ textWrap: 'balance' }}
          >
            {wf.heading}
          </h2>
          <p className="text-base sm:text-lg text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
            {wf.subheading}
          </p>
        </ScrollReveal>

        <div ref={containerRef}>
          {shouldReduce || !hasLoaded ? (
            fallbackNode
          ) : (
            <PlayerErrorBoundary fallback={fallbackNode}>
              <Suspense fallback={fallbackNode}>
                <LazyPolyrhythmPlayerViewport
                  stages={wf.stages}
                  brandLabel={t.brand}
                  isRtl={isRtl}
                  isCompact={isCompact}
                  themeMode={theme}
                  playLabel={wf.playLabel}
                  pauseLabel={wf.pauseLabel}
                  fallback={fallbackNode}
                  isViewportActive={isVisible && isTabActive}
                />
              </Suspense>
            </PlayerErrorBoundary>
          )}
        </div>
      </div>
    </section>
  );
});

export default PolyrhythmWorkflowSection;
