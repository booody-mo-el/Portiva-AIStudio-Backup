import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  PageTransition,
  ScrollReveal,
  STUDIO_EASE,
  StudioButton,
} from '../components/common/MotionPrimitives';
import { StudioImage } from '../components/common/StudioImage';
import { CreatePortfolioModal } from '../components/modals/CreatePortfolioModal';
import { PortfolioRenderer } from '../components/templates/PortfolioRenderer';
import { useStudio } from '../context/StudioContext';
import {
  createPortfolioFromTemplate,
  STUDIO_IMAGES,
  TEMPLATE_CATALOG,
} from '../data/templates';
import { savePortfolio } from '../db/portfolioDb';
import { PortfolioLanguage, TemplateId } from '../types/portfolio';

export function LandingPage() {
  const { t, theme, toggleTheme, language, toggleLanguage } = useStudio();
  const navigate = useNavigate();
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>('developer');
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
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F8FAFC] transition-colors duration-200">
        {/* Strictly 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC]/90 dark:bg-[#0B1220]/90 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
            <Link
              to="/"
              className="text-lg font-extrabold tracking-tight text-[#0B1220] dark:text-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              {t.brand}
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
              <a
                href="#capabilities"
                className="hover:text-[#0B1220] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.capabilities}
              </a>
              <a
                href="#templates"
                className="hover:text-[#0B1220] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.templates}
              </a>
              <Link
                to="/dashboard"
                className="hover:text-[#0B1220] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.dashboard}
              </Link>
              <a
                href="#exports"
                className="hover:text-[#0B1220] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.exports}
              </a>
            </nav>

            <div className="shrink-0">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold bg-[#8366F2] text-white hover:bg-[#7152EC] transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.openStudio}
              </Link>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-semibold text-[#8366F2] mb-4">
                  {t.landing.kicker}
                </p>
                <h1
                  className="font-extrabold tracking-tight leading-[1.08] mb-5 text-[#0B1220] dark:text-[#F8FAFC]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                    textWrap: 'balance',
                  }}
                >
                  {t.landing.heroTitle}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch] mb-8">
                  {t.landing.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <StudioButton
                    onClick={() => setCreateOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#8366F2] text-white hover:bg-[#7152EC] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    {t.landing.primaryCta}
                  </StudioButton>

                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap"
                  >
                    {t.landing.secondaryCta}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>

              {/* Studio Mode & Language Bar */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] text-xs font-semibold hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#32B5FF]" />
                      {t.controls.themeLight}
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#8366F2]" />
                      {t.controls.themeDark}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] text-xs font-semibold hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5 text-[#477BFF]" />
                  {language === 'en' ? t.controls.langAr : t.controls.langEn}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E]">
                <StudioImage
                  src={STUDIO_IMAGES.heroStudio}
                  alt="SkillSpace studio workspace displaying an editorial portfolio layout"
                  className="w-full h-full object-cover"
                  fallbackLabel="SkillSpace Studio"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Capability Strip below Hero Split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {t.landing.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5"
              >
                <div className="text-2xl font-extrabold tracking-tight tabular-nums text-[#0B1220] dark:text-white mb-1">
                  {m.value}
                </div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Capabilities Bento Section */}
        <section
          id="capabilities"
          className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="max-w-2xl mb-10">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight mb-3"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.capabilitiesHeading}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-400">
                {t.landing.capabilitiesSub}
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {t.landing.capabilities.map((cap, idx) => {
                const spanClass =
                  idx === 0 || idx === 3 ? 'md:col-span-2' : 'md:col-span-1';
                return (
                  <ScrollReveal key={cap.index} delay={idx * 0.05} className={spanClass}>
                    <div className="h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-7 flex flex-col justify-between gap-6">
                      <div>
                        <span className="text-xs font-mono font-semibold text-[#477BFF] block mb-3 tabular-nums">
                          {cap.index}
                        </span>
                        <h3 className="text-lg font-bold tracking-tight mb-2">
                          {cap.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-[58ch]">
                          {cap.body}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8366F2] shrink-0" />
                        <span>
                          {idx === 0
                            ? 'Desktop · Tablet · Mobile'
                            : idx === 1
                            ? 'Manrope · IBM Plex Sans Arabic'
                            : idx === 2
                            ? 'Colors · Fonts · Section Order'
                            : 'PDF · HTML · ZIP · JSON'}
                        </span>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive 5-Template Showcase */}
        <section
          id="templates"
          className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20 bg-white/60 dark:bg-[#0D1526]"
        >
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-tight mb-3"
                  style={{ textWrap: 'balance' }}
                >
                  {t.landing.templatesHeading}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-400">
                  {t.landing.templatesSub}
                </p>
              </div>

              <StudioButton
                onClick={() => handleUseTemplate(activeTemplate)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#477BFF] text-white hover:bg-[#3668EB] transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                {t.landing.useTemplate}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </StudioButton>
            </ScrollReveal>

            {/* Segmented Template Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 mb-6 w-fit max-w-full overflow-x-auto">
              {TEMPLATE_CATALOG.map((tpl) => {
                const isActive = tpl.id === activeTemplate;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setActiveTemplate(tpl.id)}
                    className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="landing-template-pill"
                        transition={{ duration: 0.22, ease: STUDIO_EASE }}
                        className="absolute inset-0 rounded-lg bg-[#8366F2]"
                      />
                    )}
                    <span className="relative z-10">
                      {language === 'ar' ? tpl.nameAr : tpl.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mb-4 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#0B1220] dark:text-white">
                {language === 'ar' ? selectedMeta.audienceAr : selectedMeta.audience}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {language === 'ar' ? selectedMeta.descriptionAr : selectedMeta.description}
              </span>
            </div>

            {/* Live Interactive Template Preview Frame */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg bg-white dark:bg-[#0B1220]">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111A2E] flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono truncate">
                  preview.skillspace.local/{activeTemplate}
                </span>
                <span className="whitespace-nowrap shrink-0">
                  {language === 'ar' ? 'RTL · العربية' : 'LTR · English'}
                </span>
              </div>
              <div className="max-h-[540px] overflow-y-auto">
                <PortfolioRenderer portfolio={previewPortfolio} viewport="desktop" />
              </div>
            </div>
          </div>
        </section>

        {/* Export Formats Architecture */}
        <section
          id="exports"
          className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="max-w-2xl mb-10">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight mb-3"
                style={{ textWrap: 'balance' }}
              >
                {t.landing.exportsHeading}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-400">
                {t.landing.exportsSub}
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {t.landing.exportCards.map((card, i) => (
                <ScrollReveal key={card.format} delay={i * 0.05}>
                  <div className="h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono font-bold text-[#32B5FF] mb-3">
                        {card.format}
                      </div>
                      <h3 className="text-base font-bold mb-2">{card.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>{t.landing.footerNote}</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleTheme}
                className="hover:text-[#0B1220] dark:hover:text-white cursor-pointer"
              >
                {theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={toggleLanguage}
                className="hover:text-[#0B1220] dark:hover:text-white cursor-pointer"
              >
                {language === 'en' ? t.controls.langAr : t.controls.langEn}
              </button>
              <span aria-hidden="true">·</span>
              <Link to="/dashboard" className="hover:text-[#0B1220] dark:hover:text-white">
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
