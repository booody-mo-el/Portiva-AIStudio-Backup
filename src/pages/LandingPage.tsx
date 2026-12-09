import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Monitor,
  Plus,
  Smartphone,
  Tablet,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  FolioTilt3D,
  MagneticLink,
  MOTION_TIMING,
  PageTransition,
  ParallaxLayer,
  ReadingProgressRule,
  ScrollReveal,
  STUDIO_EASE,
  StudioButton,
} from '../components/common/MotionPrimitives';
import { PortivaLogo } from '../components/common/PortivaLogo';
import { CreatePortfolioModal } from '../components/modals/CreatePortfolioModal';
import {
  PortfolioRenderer,
  PreviewViewport,
} from '../components/templates/PortfolioRenderer';
import { EditorialFolioHero } from '../components/ui/EditorialFolioHero';
import { PolyrhythmWorkflowSection } from '../components/ui/PolyrhythmWorkflowSection';
import {
  hasSeenPortivaIntro,
  PortivaIntro,
} from '../components/ui/PortivaIntro';
import { useStudio } from '../context/StudioContext';
import {
  createPortfolioFromTemplate,
  TEMPLATE_CATALOG,
} from '../data/templates';
import { savePortfolio } from '../db/portfolioDb';
import { PortfolioLanguage, TemplateId } from '../types/portfolio';

const EditorialProcessSection = React.memo(function EditorialProcessSection() {
  const { t } = useStudio();
  const shouldReduce = useReducedMotion();
  const [activeStage, setActiveStage] = useState<number>(0);

  return (
    <section
      id="process"
      className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-16 lg:py-24 bg-[#F2EFE9]/60 dark:bg-[#141518]"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Editorial Specimen Console */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <ScrollReveal>
              <p className="text-xs font-mono font-semibold text-[#C83E26] dark:text-[#E65A41] mb-3">
                {t.landing.storyEyebrow}
              </p>
              <h2
                className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-[1.15] mb-4"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.storyHeading}
              </h2>
            </ScrollReveal>

            {/* Stage Switcher Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-md bg-[#FAF8F4] dark:bg-[#191B1F] border border-[#E2DFD7] dark:border-[#2C3037] w-fit">
              {t.landing.storyStages.map((stage, idx) => {
                const isActive = activeStage === idx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    className={`relative px-3 py-1.5 rounded text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-white dark:text-[#111214]'
                        : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landing-story-stage"
                        transition={{ duration: MOTION_TIMING.pillSlide, ease: STUDIO_EASE }}
                        className="absolute inset-0 rounded bg-[#C83E26] dark:bg-[#E65A41]"
                      />
                    )}
                    <span className="relative z-10">{stage.step}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Interactive Stage Visual Specimen */}
            <ParallaxLayer offset={14}>
              <FolioTilt3D
                maxTilt={3}
                hoverY={-2}
                className="rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] p-5 min-h-[250px] flex flex-col justify-between transition-shadow duration-200 hover:shadow-lg"
              >
                <AnimatePresence mode="wait">
                  {activeStage === 0 && (
                    <motion.div
                      key="stage-0"
                      initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: MOTION_TIMING.sectionTransition, ease: STUDIO_EASE },
                      }}
                      exit={
                        shouldReduce
                          ? { opacity: 1 }
                          : {
                              opacity: 0,
                              y: -8,
                              transition: { duration: MOTION_TIMING.sectionExit, ease: STUDIO_EASE },
                            }
                      }
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs font-mono text-[#4B5058] dark:text-[#A3A6AE] pb-3 border-b border-[#E2DFD7] dark:border-[#2C3037]">
                        <span>01 · Structured Inspector</span>
                        <span className="text-[#1D6F42] dark:text-[#3FB973]">IndexedDB Ready</span>
                      </div>
                      <div className="space-y-2.5">
                        <div className="p-3 rounded border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214]">
                          <div className="text-[11px] text-[#4B5058] dark:text-[#A3A6AE] mb-1">
                            Case Study Title
                          </div>
                          <div className="text-sm font-bold">
                            Stadions CH Architectural Monograph
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="p-3 rounded border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214]">
                            <div className="text-[11px] text-[#4B5058] dark:text-[#A3A6AE] mb-1">
                              Discipline
                            </div>
                            <div className="text-xs font-semibold">Brand & Typography</div>
                          </div>
                          <div className="p-3 rounded border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214]">
                            <div className="text-[11px] text-[#4B5058] dark:text-[#A3A6AE] mb-1">
                              Outcome
                            </div>
                            <div className="text-xs font-semibold text-[#C83E26] dark:text-[#E65A41] tabular-nums">
                              12 Museum Editions
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStage === 1 && (
                    <motion.div
                      key="stage-1"
                      initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: MOTION_TIMING.sectionTransition, ease: STUDIO_EASE },
                      }}
                      exit={
                        shouldReduce
                          ? { opacity: 1 }
                          : {
                              opacity: 0,
                              y: -8,
                              transition: { duration: MOTION_TIMING.sectionExit, ease: STUDIO_EASE },
                            }
                      }
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs font-mono text-[#4B5058] dark:text-[#A3A6AE] pb-3 border-b border-[#E2DFD7] dark:border-[#2C3037]">
                        <span>02 · Bilingual Type Engine</span>
                        <span>LTR ↔ RTL</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214]">
                          <div className="text-[11px] font-mono text-[#C83E26] dark:text-[#E65A41] mb-1">
                            Plus Jakarta Sans
                          </div>
                          <div className="text-sm font-bold leading-snug">
                            Editorial clarity across every viewport.
                          </div>
                        </div>
                        <div
                          dir="rtl"
                          className="p-3.5 rounded border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214]"
                        >
                          <div className="text-[11px] font-mono text-[#C83E26] dark:text-[#E65A41] mb-1">
                            IBM Plex Sans Arabic
                          </div>
                          <div className="text-sm font-bold leading-relaxed">
                            وضوح طباعي متزن للعربية.
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#4B5058] dark:text-[#A3A6AE] pt-1">
                        <span>Desktop 1440px · Tablet 768px · Mobile 390px</span>
                      </div>
                    </motion.div>
                  )}

                  {activeStage === 2 && (
                    <motion.div
                      key="stage-2"
                      initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: MOTION_TIMING.sectionTransition, ease: STUDIO_EASE },
                      }}
                      exit={
                        shouldReduce
                          ? { opacity: 1 }
                          : {
                              opacity: 0,
                              y: -8,
                              transition: { duration: MOTION_TIMING.sectionExit, ease: STUDIO_EASE },
                            }
                      }
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs font-mono text-[#4B5058] dark:text-[#A3A6AE] pb-3 border-b border-[#E2DFD7] dark:border-[#2C3037]">
                        <span>03 · Portable Press Output</span>
                        <span>Zero Lock-In</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(['PDF', 'HTML', 'ZIP', 'JSON'] as const).map((fmt) => (
                          <div
                            key={fmt}
                            className="p-3 rounded border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214] flex items-center justify-between"
                          >
                            <span className="font-mono text-xs font-bold">{fmt}</span>
                            <span className="text-[11px] text-[#C83E26] dark:text-[#E65A41] font-medium">
                              Ready
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE]">
                        Direct browser export—host on GitHub Pages, Netlify, Vercel, or send A4 PDFs.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </FolioTilt3D>
            </ParallaxLayer>
          </div>

          {/* Scrolling Editorial Chapters */}
          <div className="lg:col-span-7 space-y-6">
            {t.landing.storyStages.map((stage, idx) => {
              const isFocused = activeStage === idx;
              return (
                <motion.article
                  key={stage.step}
                  onViewportEnter={() =>
                    setActiveStage((prev) => (prev === idx ? prev : idx))
                  }
                  viewport={{ amount: 0.55 }}
                  onClick={() => setActiveStage(idx)}
                  className={`rounded-lg border p-7 sm:p-8 transition-colors duration-200 cursor-pointer ${
                    isFocused
                      ? 'border-[#C83E26] dark:border-[#E65A41] bg-[#FFFFFF] dark:bg-[#191B1F]'
                      : 'border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#191B1F]/70 hover:bg-[#FFFFFF] dark:hover:bg-[#191B1F]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="font-mono text-xs font-bold tabular-nums text-[#C83E26] dark:text-[#E65A41]">
                      {stage.step}.
                    </span>
                    <span className="text-xs text-[#4B5058] dark:text-[#A3A6AE]">
                      {stage.detail}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2">
                    {stage.title}
                  </h3>
                  <p className="text-sm font-semibold text-[#141518] dark:text-[#F5F3EE] mb-3">
                    {stage.subtitle}
                  </p>
                  <p className="text-sm sm:text-base text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed max-w-[60ch]">
                    {stage.body}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});

export function LandingPage() {
  const { t, theme, toggleTheme, language, toggleLanguage } = useStudio();
  const navigate = useNavigate();
  const shouldReduce = useReducedMotion();

  const [showIntro, setShowIntro] = useState<boolean>(() => !hasSeenPortivaIntro());
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>('designer');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [createOpen, setCreateOpen] = useState(false);

  const previewPortfolio = useMemo(
    () => createPortfolioFromTemplate(activeTemplate, language),
    [activeTemplate, language]
  );

  const handleUseTemplate = async (
    tpl: TemplateId,
    lang: PortfolioLanguage = language,
    customTitle = ''
  ) => {
    const created = createPortfolioFromTemplate(tpl, lang, customTitle || undefined);
    await savePortfolio(created);
    navigate(`/editor/${created.id}`);
  };

  const selectedMeta =
    TEMPLATE_CATALOG.find((item) => item.id === activeTemplate) || TEMPLATE_CATALOG[0];

  return (
    <PageTransition>
      {showIntro && <PortivaIntro onComplete={() => setShowIntro(false)} />}
      <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#111214] text-[#141518] dark:text-[#F5F3EE] transition-colors duration-200">
        <ReadingProgressRule />

        {/* Strictly 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 border-b border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4]/92 dark:bg-[#111214]/92 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
            <Link
              to="/"
              className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C83E26]"
            >
              <PortivaLogo label={t.brand} />
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5058] dark:text-[#A3A6AE]">
              <a
                href="#process"
                className="hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.process}
              </a>
              <a
                href="#craft"
                className="hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.craft}
              </a>
              <a
                href="#templates"
                className="hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.templates}
              </a>
              <Link
                to="/dashboard"
                className="hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.dashboard}
              </Link>
            </nav>

            <div className="shrink-0">
              <MagneticLink
                to="/dashboard"
                className="inline-flex items-center justify-center px-4 py-2 rounded-md text-xs font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] dark:hover:bg-[#D44B33] transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.openStudio}
              </MagneticLink>
            </div>
          </div>
        </header>

        {/* Scroll-Driven Architectural Editorial Hero */}
        <EditorialFolioHero onCreateClick={() => setCreateOpen(true)} />

        {/* Full-Width 4-Column Architectural Index Strip */}
        <section className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E2DFD7] dark:border-[#2C3037] rounded-lg bg-[#FFFFFF] dark:bg-[#191B1F] divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-[#E2DFD7] dark:divide-[#2C3037]">
            {t.landing.metrics.map((m) => (
              <div key={m.label} className="p-5 sm:p-6">
                <div className="text-2xl font-extrabold tracking-tight tabular-nums text-[#141518] dark:text-[#F5F3EE] mb-1">
                  {m.value}
                </div>
                <div className="text-xs font-medium text-[#4B5058] dark:text-[#A3A6AE]">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Remotion Polyrhythm Orbits Branded Workflow Section */}
        <PolyrhythmWorkflowSection />

        {/* Scroll-Driven Three-Stage Editorial Process */}
        <EditorialProcessSection />

        {/* Capabilities Bento Grid */}
        <section
          id="craft"
          className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="max-w-2xl mb-10">
              <h2
                className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.capabilitiesHeading}
              </h2>
              <p className="text-base text-[#4B5058] dark:text-[#A3A6AE]">
                {t.landing.capabilitiesSub}
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {t.landing.capabilities.map((cap, idx) => {
                const spanClass =
                  idx === 0 || idx === 3 ? 'md:col-span-2' : 'md:col-span-1';
                return (
                  <ScrollReveal
                    key={cap.index}
                    delay={idx * MOTION_TIMING.staggerChildren}
                    className={spanClass}
                  >
                    <FolioTilt3D
                      maxTilt={2.8}
                      className="h-full rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:border-[#4B5058]/50 dark:hover:border-[#A3A6AE]/40 hover:shadow-md"
                    >
                      <div>
                        <span className="text-xs font-mono font-semibold text-[#C83E26] dark:text-[#E65A41] block mb-3 tabular-nums">
                          {cap.index}
                        </span>
                        <h3 className="text-lg font-bold tracking-tight mb-2">
                          {cap.title}
                        </h3>
                        <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed max-w-[58ch]">
                          {cap.body}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-medium text-[#4B5058] dark:text-[#A3A6AE] pt-3 border-t border-[#E2DFD7]/70 dark:border-[#2C3037]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C83E26] dark:text-[#E65A41] shrink-0" />
                        <span>
                          {idx === 0
                            ? 'Desktop · Tablet · Mobile'
                            : idx === 1
                            ? 'Plus Jakarta Sans · IBM Plex Sans Arabic'
                            : idx === 2
                            ? 'Ink Accents · Typography · Section Order'
                            : 'PDF · HTML · ZIP · JSON'}
                        </span>
                      </div>
                    </FolioTilt3D>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive 5-Template Proofing Stage */}
        <section
          id="templates"
          className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-16 lg:py-20 bg-[#F2EFE9]/55 dark:bg-[#141518]"
        >
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <h2
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3"
                  style={{ textWrap: 'balance' }}
                >
                  {t.landing.templatesHeading}
                </h2>
                <p className="text-base text-[#4B5058] dark:text-[#A3A6AE]">
                  {t.landing.templatesSub}
                </p>
              </div>

              <StudioButton
                onClick={() => handleUseTemplate(activeTemplate)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold bg-[#141518] dark:bg-[#F5F3EE] text-[#FAF8F4] dark:text-[#111214] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                {t.landing.useTemplate}
                <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </StudioButton>
            </ScrollReveal>

            {/* Segmented Template Switcher + Viewport Switcher */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#FAF8F4] dark:bg-[#191B1F] border border-[#E2DFD7] dark:border-[#2C3037] w-fit max-w-full overflow-x-auto">
                {TEMPLATE_CATALOG.map((tpl) => {
                  const isActive = tpl.id === activeTemplate;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setActiveTemplate(tpl.id)}
                      className={`relative px-3.5 py-2 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26] ${
                        isActive
                          ? 'text-white dark:text-[#111214]'
                          : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="landing-template-pill"
                          transition={{ duration: MOTION_TIMING.pillSlide, ease: STUDIO_EASE }}
                          className="absolute inset-0 rounded bg-[#C83E26] dark:bg-[#E65A41]"
                        />
                      )}
                      <span className="relative z-10">
                        {language === 'ar' ? tpl.nameAr : tpl.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Responsive Viewport Toggle */}
              <div className="flex items-center gap-1 p-1 rounded-md bg-[#FAF8F4] dark:bg-[#191B1F] border border-[#E2DFD7] dark:border-[#2C3037] w-fit">
                {(
                  [
                    { key: 'desktop', icon: Monitor, label: t.editor.viewportDesktop },
                    { key: 'tablet', icon: Tablet, label: t.editor.viewportTablet },
                    { key: 'mobile', icon: Smartphone, label: t.editor.viewportMobile },
                  ] as const
                ).map((vp) => {
                  const Icon = vp.icon;
                  const active = previewViewport === vp.key;
                  return (
                    <button
                      key={vp.key}
                      type="button"
                      onClick={() => setPreviewViewport(vp.key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#141518] dark:text-[#F5F3EE]'
                          : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{vp.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4 text-xs text-[#4B5058] dark:text-[#A3A6AE] flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#141518] dark:text-[#F5F3EE]">
                {language === 'ar' ? selectedMeta.audienceAr : selectedMeta.audience}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {language === 'ar' ? selectedMeta.descriptionAr : selectedMeta.description}
              </span>
            </div>

            {/* Live Interactive Template Proofing Frame */}
            <div className="rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#F2EFE9] dark:bg-[#0B0C0E] p-3 sm:p-5 flex justify-center">
              <div
                className="w-full transition-all duration-300 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] overflow-hidden bg-[#FFFFFF] dark:bg-[#111214]"
                style={{
                  maxWidth:
                    previewViewport === 'mobile'
                      ? '390px'
                      : previewViewport === 'tablet'
                      ? '768px'
                      : '100%',
                }}
              >
                <div className="px-4 py-2.5 border-b border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#191B1F] flex items-center justify-between gap-4 text-xs text-[#4B5058] dark:text-[#A3A6AE]">
                  <span className="font-mono truncate">
                    portiva.edition/{activeTemplate}
                  </span>
                  <span className="font-mono whitespace-nowrap shrink-0">
                    {previewViewport.toUpperCase()} · {language === 'ar' ? 'RTL' : 'LTR'}
                  </span>
                </div>
                <div className="max-h-[540px] overflow-y-auto">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activeTemplate}-${language}-${previewViewport}`}
                      initial={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
                      animate={{
                        opacity: 1,
                        transition: { duration: MOTION_TIMING.sectionTransition, ease: STUDIO_EASE },
                      }}
                      exit={
                        shouldReduce
                          ? { opacity: 1 }
                          : {
                              opacity: 0,
                              transition: { duration: MOTION_TIMING.sectionExit, ease: STUDIO_EASE },
                            }
                      }
                    >
                      <PortfolioRenderer
                        portfolio={previewPortfolio}
                        viewport={previewViewport}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Export Formats Architecture */}
        <section
          id="exports"
          className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="max-w-2xl mb-10">
              <h2
                className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.exportsHeading}
              </h2>
              <p className="text-base text-[#4B5058] dark:text-[#A3A6AE]">
                {t.landing.exportsSub}
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {t.landing.exportCards.map((card, i) => (
                <ScrollReveal key={card.format} delay={i * MOTION_TIMING.staggerChildren}>
                  <FolioTilt3D
                    maxTilt={3.5}
                    className="h-full rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:border-[#C83E26]/60 dark:hover:border-[#E65A41]/60 hover:shadow-md"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-[#C83E26] dark:text-[#E65A41] mb-3">
                        {card.format}
                      </div>
                      <h3 className="text-base font-bold mb-2">{card.title}</h3>
                      <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </FolioTilt3D>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Closing Editorial Statement */}
        <section className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-16 lg:py-20 bg-[#141518] text-[#FAF8F4] dark:bg-[#191B1F] dark:text-[#F5F3EE]">
          <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <h2
                className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.closingTitle}
              </h2>
              <p className="text-base text-[#A3A6AE]">{t.landing.closingSub}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <StudioButton
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] dark:hover:bg-[#D44B33] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 transition-transform duration-150 group-hover:rotate-90" />
                {t.landing.primaryCta}
              </StudioButton>
              <MagneticLink
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold border border-[#2C3037] hover:bg-[#22252A] transition-colors whitespace-nowrap"
              >
                {t.landing.secondaryCta}
                <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </MagneticLink>
            </div>
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="border-t border-[#E2DFD7] dark:border-[#2C3037] py-8">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4B5058] dark:text-[#A3A6AE]">
            <div className="flex items-center gap-3">
              <PortivaLogo label={t.brand} size="sm" />
              <span aria-hidden="true">·</span>
              <span>{t.tagline}</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleTheme}
                className="hover:text-[#141518] dark:hover:text-[#F5F3EE] cursor-pointer"
              >
                {theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={toggleLanguage}
                className="hover:text-[#141518] dark:hover:text-[#F5F3EE] cursor-pointer"
              >
                {language === 'en' ? t.controls.langAr : t.controls.langEn}
              </button>
              <span aria-hidden="true">·</span>
              <Link to="/dashboard" className="hover:text-[#141518] dark:hover:text-[#F5F3EE]">
                {t.nav.dashboard}
              </Link>
            </div>
          </div>
        </footer>

        <CreatePortfolioModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={(tpl, lang, title) => {
            setCreateOpen(false);
            void handleUseTemplate(tpl, lang, title);
          }}
        />
      </div>
    </PageTransition>
  );
}
