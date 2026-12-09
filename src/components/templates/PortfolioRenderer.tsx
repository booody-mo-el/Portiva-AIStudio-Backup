import React, { useState } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PortfolioRecord, PortfolioSectionKey, ProjectItem } from '../../types/portfolio';
import { StudioImage } from '../common/StudioImage';
import { FolioTilt3D, MOTION_TIMING, STUDIO_EASE } from '../common/MotionPrimitives';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface PortfolioRendererProps {
  portfolio: PortfolioRecord;
  viewport?: PreviewViewport;
  compactHeader?: boolean;
}

export function PortfolioRenderer({
  portfolio,
  viewport = 'desktop',
  compactHeader = false,
}: PortfolioRendererProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const {
    template,
    language,
    personal,
    skills,
    projects,
    experience,
    education,
    contact,
    customization,
  } = portfolio;

  const isAr = language === 'ar';
  const isDark = customization.themeMode === 'dark';
  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';

  const labels = isAr
    ? {
        about: 'نبذة تعريفية',
        projects: template === 'freelancer' ? 'دراسات الحالة والمشاريع' : 'أبرز المشاريع',
        skills: template === 'freelancer' ? 'الخدمات والقدرات' : 'المهارات والتقنيات',
        experience: 'الخبرة المهنية',
        education: 'التعليم والمؤهلات',
        contact: 'التواصل المباشر',
        live: 'معاينة العمل',
        repo: 'المستودع',
        resume: 'السيرة الذاتية',
        email: 'البريد الإلكتروني',
        phone: 'الهاتف',
        website: 'الموقع',
        impact: 'الأثر والنتيجة',
        viewDetails: 'تفاصيل المشروع',
        close: 'إغلاق',
      }
    : {
        about: template === 'minimal' ? 'Profile' : 'About',
        projects:
          template === 'freelancer'
            ? 'Client Case Studies'
            : template === 'student'
            ? 'Capstone & Selected Builds'
            : 'Selected Work',
        skills:
          template === 'freelancer'
            ? 'Core Services & Capabilities'
            : template === 'student'
            ? 'Coursework & Technical Skills'
            : 'Capabilities & Stack',
        experience: template === 'student' ? 'Internships & Experience' : 'Experience',
        education: 'Education',
        contact: 'Contact',
        live: 'Live Preview',
        repo: 'Repository',
        resume: 'Resume / CV',
        email: 'Email',
        phone: 'Phone',
        website: 'Website',
        impact: 'Outcome',
        viewDetails: 'Inspect Case Study',
        close: 'Close',
      };

  const getButtonTextColor = (hex: string) => {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return '#FFFFFF';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#141518' : '#FFFFFF';
  };

  const accentTextColor = getButtonTextColor(customization.accentColor);

  const surface = isDark
    ? {
        bg: '#111214',
        card: '#191B1F',
        cardAlt: '#22252A',
        text: '#F5F3EE',
        muted: '#A3A6AE',
        border: '#2C3037',
        hairline: 'rgba(245, 243, 238, 0.09)',
      }
    : {
        bg: template === 'designer' || template === 'minimal' ? '#FAF8F4' : '#FFFFFF',
        card: '#FFFFFF',
        cardAlt: '#F2EFE9',
        text: '#141518',
        muted: '#4B5058',
        border: '#E2DFD7',
        hairline: 'rgba(20, 21, 24, 0.08)',
      };

  const displayFont =
    isAr || customization.fontPreset === 'arabic-modern'
      ? "'IBM Plex Sans Arabic', 'Plus Jakarta Sans', sans-serif"
      : customization.fontPreset === 'editorial'
      ? "'Playfair Display', Georgia, serif"
      : "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif";

  const bodyFont = isAr
    ? "'IBM Plex Sans Arabic', 'Plus Jakarta Sans', sans-serif"
    : "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif";

  const monoFont = "'JetBrains Mono', ui-monospace, monospace";

  const sectionPadClass =
    customization.density === 'compact'
      ? 'py-8'
      : customization.density === 'spacious'
      ? 'py-16'
      : 'py-12';

  const visibleSections = customization.sectionOrder.filter(
    (sec) => customization.visibleSections[sec]
  );

  const projectColsClass = isMobile
    ? 'grid-cols-1'
    : isTablet
    ? customization.projectColumns === 1
      ? 'grid-cols-1'
      : 'grid-cols-2'
    : customization.projectColumns === 1
    ? 'grid-cols-1'
    : customization.projectColumns === 3
    ? 'grid-cols-3'
    : 'grid-cols-2';

  const scrollToSection = (sec: PortfolioSectionKey) => {
    const el = document.getElementById(`pf-${portfolio.id}-${sec}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Group skills by category for Developer / Student views
  const groupedSkills = skills.reduce<Record<string, typeof skills>>((acc, sk) => {
    const cat = sk.category || (isAr ? 'عام' : 'General');
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(sk);
    return acc;
  }, {});

  const renderHeader = () => (
    <header
      className="border-b px-6 sm:px-8 py-4"
      style={{ borderColor: surface.border, backgroundColor: surface.bg }}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-6">
        <span
          className="font-bold text-base tracking-tight whitespace-nowrap shrink-0"
          style={{ fontFamily: displayFont, color: surface.text }}
        >
          {personal.fullName}
        </span>

        {!isMobile && !compactHeader && (
          <nav className="flex items-center gap-5 overflow-x-auto">
            {visibleSections.slice(0, 5).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => scrollToSection(sec)}
                className="text-xs font-medium whitespace-nowrap shrink-0 transition-opacity hover:opacity-100 opacity-75 cursor-pointer"
                style={{ color: surface.text }}
              >
                {labels[sec]}
              </button>
            ))}
          </nav>
        )}

        {contact.email && (
          <a
            href={`mailto:${contact.email}`}
            className="text-xs font-semibold px-3.5 py-2 rounded-md whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26]"
            style={{
              backgroundColor: customization.accentColor,
              color: accentTextColor,
            }}
          >
            {contact.ctaLabel || labels.contact}
          </a>
        )}
      </div>
    </header>
  );

  const renderHero = () => {
    const isSplit = customization.heroAlignment === 'split' && customization.showAvatar && !isMobile;
    const isCentered = customization.heroAlignment === 'centered';

    if (template === 'minimal') {
      return (
        <section
          className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
          style={{ borderColor: surface.border }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: customization.accentColor }}
                >
                  {personal.role}
                </p>
                <h1
                  className="text-3xl sm:text-5xl font-bold tracking-tight"
                  style={{ fontFamily: displayFont, textWrap: 'balance' }}
                >
                  {personal.fullName}
                </h1>
                <p className="text-base sm:text-lg leading-relaxed" style={{ color: surface.muted }}>
                  {personal.tagline}
                </p>
              </div>
              {customization.showAvatar && (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border" style={{ borderColor: surface.border }}>
                  <StudioImage
                    src={personal.avatarUrl}
                    alt={personal.fullName}
                    className="w-full h-full object-cover"
                    accentColor={customization.accentColor}
                  />
                </div>
              )}
            </div>
            <div
              className="mt-6 pt-5 border-t flex flex-wrap items-center justify-between gap-4 text-xs"
              style={{ borderColor: surface.hairline, color: surface.muted }}
            >
              <div className="flex flex-wrap items-center gap-3">
                {personal.location && <span>{personal.location}</span>}
                {personal.location && personal.availability && <span aria-hidden="true">·</span>}
                {personal.availability && <span>{personal.availability}</span>}
              </div>
              <div className="flex items-center gap-4">
                {personal.resumeUrl && (
                  <a
                    href={personal.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline underline-offset-4"
                    style={{ color: surface.text }}
                  >
                    {labels.resume}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section
        className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
        style={{ borderColor: surface.border }}
      >
        <div
          className={`max-w-5xl mx-auto grid gap-8 items-stretch ${
            isSplit ? 'grid-cols-12' : 'grid-cols-1'
          }`}
        >
          <div
            className={`flex flex-col justify-center ${
              isSplit ? 'col-span-8' : 'col-span-1'
            } ${isCentered ? 'items-center text-center mx-auto max-w-2xl' : ''}`}
          >
            <div
              className="text-xs font-semibold mb-3"
              style={{
                color: customization.accentColor,
                fontFamily: template === 'developer' ? monoFont : bodyFont,
              }}
            >
              {personal.role}
            </div>
            <h1
              className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] mb-4"
              style={{ fontFamily: displayFont, textWrap: 'balance' }}
            >
              {personal.fullName}
            </h1>
            <p
              className="text-base sm:text-lg leading-relaxed mb-5 max-w-[60ch]"
              style={{ color: surface.muted }}
            >
              {personal.tagline}
            </p>

            <div
              className={`flex flex-wrap items-center gap-2.5 text-xs mb-6 ${
                isCentered ? 'justify-center' : ''
              }`}
              style={{ color: surface.muted }}
            >
              {personal.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 opacity-70" />
                  {personal.location}
                </span>
              )}
              {personal.location && personal.availability && <span aria-hidden="true">·</span>}
              {personal.availability && <span>{personal.availability}</span>}
            </div>

            <div className={`flex flex-wrap items-center gap-3 ${isCentered ? 'justify-center' : ''}`}>
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26]"
                  style={{
                    backgroundColor: customization.accentColor,
                    color: accentTextColor,
                  }}
                >
                  {contact.ctaLabel || labels.contact}
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}
              {personal.resumeUrl && (
                <a
                  href={personal.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border transition-colors"
                  style={{ borderColor: surface.border, color: surface.text }}
                >
                  {labels.resume}
                </a>
              )}
            </div>
          </div>

          {customization.showAvatar && (
            <div
              className={`${
                isSplit ? 'col-span-4' : isCentered ? 'mx-auto w-44 h-44' : 'w-44 h-44'
              } flex items-center justify-center`}
            >
              <div
                className="w-full aspect-square max-w-[280px] rounded-2xl overflow-hidden border"
                style={{
                  borderColor: surface.border,
                  boxShadow:
                    template === 'designer'
                      ? `0 18px 40px -18px ${customization.accentColor}45`
                      : 'none',
                }}
              >
                <StudioImage
                  src={personal.avatarUrl}
                  alt={personal.fullName}
                  className="w-full h-full object-cover"
                  fallbackLabel={personal.fullName}
                  accentColor={customization.accentColor}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderSection = (sec: PortfolioSectionKey) => {
    const isMinimal = template === 'minimal';

    switch (sec) {
      case 'about':
        return (
          <section
            key={sec}
            id={`pf-${portfolio.id}-about`}
            className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
            style={{ borderColor: surface.hairline }}
          >
            <div
              className={`max-w-5xl mx-auto ${
                isMinimal && !isMobile ? 'grid grid-cols-12 gap-8' : ''
              }`}
            >
              <h2
                className={`text-xl font-bold tracking-tight mb-4 ${
                  isMinimal && !isMobile ? 'col-span-4 text-sm uppercase tracking-wider opacity-70' : ''
                }`}
                style={{ fontFamily: displayFont }}
              >
                {labels.about}
              </h2>
              <div className={isMinimal && !isMobile ? 'col-span-8' : 'max-w-3xl'}>
                <p className="text-base leading-relaxed" style={{ color: surface.muted }}>
                  {personal.bio}
                </p>
              </div>
            </div>
          </section>
        );

      case 'projects':
        return (
          <section
            key={sec}
            id={`pf-${portfolio.id}-projects`}
            className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
            style={{ borderColor: surface.hairline }}
          >
            <div className="max-w-5xl mx-auto">
              <div className="flex items-baseline justify-between gap-4 mb-6">
                <h2
                  className="text-2xl font-bold tracking-tight"
                  style={{ fontFamily: displayFont }}
                >
                  {labels.projects}
                </h2>
                <span
                  className="text-xs tabular-nums"
                  style={{ color: surface.muted, fontFamily: monoFont }}
                >
                  {String(projects.length).padStart(2, '0')}
                </span>
              </div>

              <div className={`grid gap-6 ${projectColsClass}`}>
                {projects.map((project, idx) => (
                  <FolioTilt3D
                    key={project.id}
                    maxTilt={3.5}
                    disabled={isMobile}
                    onClick={() => setSelectedProject(project)}
                    className="group rounded-xl border overflow-hidden cursor-pointer transition-shadow duration-200 hover:shadow-lg flex flex-col print-avoid-break"
                    style={{
                      backgroundColor: surface.card,
                      borderColor: surface.border,
                    }}
                  >
                    {project.imageUrl && (
                      <div
                        className="aspect-[4/3] w-full overflow-hidden border-b"
                        style={{ borderColor: surface.hairline }}
                      >
                        <StudioImage
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          fallbackLabel={project.title}
                          accentColor={customization.accentColor}
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col">
                      <div
                        className="text-xs mb-2 flex flex-wrap items-center gap-1.5"
                        style={{
                          color: surface.muted,
                          fontFamily: template === 'developer' ? monoFont : bodyFont,
                        }}
                      >
                        {template === 'freelancer' && (
                          <span className="tabular-nums font-semibold" style={{ color: customization.accentColor }}>
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                        )}
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>

                      <h3
                        className="text-lg font-bold tracking-tight mb-2"
                        style={{ fontFamily: displayFont }}
                      >
                        {project.title}
                      </h3>

                      <p
                        className="text-sm leading-relaxed mb-3 flex-1"
                        style={{ color: surface.muted }}
                      >
                        {project.summary}
                      </p>

                      {project.impact && (
                        <p
                          className="text-xs font-semibold mb-3"
                          style={{ color: customization.accentColor }}
                        >
                          {project.impact}
                        </p>
                      )}

                      {project.tags.length > 0 && (
                        <div
                          className="text-xs pt-3 border-t flex items-center justify-between gap-2"
                          style={{ borderColor: surface.hairline, color: surface.muted }}
                        >
                          <span className="truncate">{project.tags.join(' · ')}</span>
                          <span
                            className="inline-flex items-center gap-1 font-semibold shrink-0"
                            style={{ color: surface.text }}
                          >
                            {labels.viewDetails}
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      )}
                    </div>
                  </FolioTilt3D>
                ))}
              </div>
            </div>
          </section>
        );

      case 'skills':
        return (
          <section
            key={sec}
            id={`pf-${portfolio.id}-skills`}
            className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
            style={{ borderColor: surface.hairline }}
          >
            <div className="max-w-5xl mx-auto">
              <h2
                className="text-2xl font-bold tracking-tight mb-6"
                style={{ fontFamily: displayFont }}
              >
                {labels.skills}
              </h2>

              {template === 'developer' || template === 'student' ? (
                <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {Object.entries(groupedSkills).map(([cat, items]) => (
                    <div
                      key={cat}
                      className="rounded-xl border p-5 print-avoid-break"
                      style={{ backgroundColor: surface.card, borderColor: surface.border }}
                    >
                      <div
                        className="text-xs font-semibold mb-4 pb-2 border-b"
                        style={{
                          color: customization.accentColor,
                          borderColor: surface.hairline,
                          fontFamily: monoFont,
                        }}
                      >
                        {cat}
                      </div>
                      <div className="space-y-3.5">
                        {items.map((sk) => (
                          <div key={sk.id}>
                            <div className="flex items-center justify-between text-sm font-medium mb-1.5">
                              <span>{sk.name}</span>
                              <span
                                className="text-xs tabular-nums"
                                style={{ color: surface.muted, fontFamily: monoFont }}
                              >
                                {sk.level}%
                              </span>
                            </div>
                            <div
                              className="h-1.5 rounded-full overflow-hidden"
                              style={{ backgroundColor: surface.hairline }}
                            >
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.max(0, Math.min(100, sk.level))}%`,
                                  backgroundColor: customization.accentColor,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className={`grid gap-4 ${
                    isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {skills.map((sk, idx) => (
                    <div
                      key={sk.id}
                      className="rounded-xl border p-4 print-avoid-break"
                      style={{ backgroundColor: surface.card, borderColor: surface.border }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs" style={{ color: surface.muted }}>
                          {template === 'freelancer'
                            ? `${String(idx + 1).padStart(2, '0')}. ${sk.category}`
                            : sk.category}
                        </span>
                        <span
                          className="text-xs tabular-nums font-medium"
                          style={{ color: customization.accentColor, fontFamily: monoFont }}
                        >
                          {sk.level}%
                        </span>
                      </div>
                      <div className="text-sm font-semibold mb-2.5">{sk.name}</div>
                      <div
                        className="h-1 rounded-full overflow-hidden"
                        style={{ backgroundColor: surface.hairline }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(0, Math.min(100, sk.level))}%`,
                            backgroundColor: customization.accentColor,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'experience':
        return (
          <section
            key={sec}
            id={`pf-${portfolio.id}-experience`}
            className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
            style={{ borderColor: surface.hairline }}
          >
            <div className="max-w-5xl mx-auto">
              <h2
                className="text-2xl font-bold tracking-tight mb-6"
                style={{ fontFamily: displayFont }}
              >
                {labels.experience}
              </h2>
              <div className="divide-y" style={{ borderColor: surface.hairline }}>
                {experience.map((ex) => (
                  <div
                    key={ex.id}
                    className="py-5 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-3 print-avoid-break"
                  >
                    <div className="sm:col-span-4">
                      <div
                        className="text-xs tabular-nums font-medium mb-1"
                        style={{ color: surface.muted, fontFamily: monoFont }}
                      >
                        {ex.period}
                      </div>
                      <div
                        className="text-sm font-semibold"
                        style={{ color: customization.accentColor }}
                      >
                        {ex.company}
                      </div>
                      {ex.location && (
                        <div className="text-xs mt-0.5" style={{ color: surface.muted }}>
                          {ex.location}
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-8">
                      <h3 className="text-base font-bold mb-1.5">{ex.role}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: surface.muted }}>
                        {ex.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'education':
        return (
          <section
            key={sec}
            id={`pf-${portfolio.id}-education`}
            className={`px-6 sm:px-8 border-b ${sectionPadClass}`}
            style={{ borderColor: surface.hairline }}
          >
            <div className="max-w-5xl mx-auto">
              <h2
                className="text-2xl font-bold tracking-tight mb-6"
                style={{ fontFamily: displayFont }}
              >
                {labels.education}
              </h2>
              <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {education.map((ed) => (
                  <div
                    key={ed.id}
                    className="rounded-xl border p-5 print-avoid-break"
                    style={{ backgroundColor: surface.card, borderColor: surface.border }}
                  >
                    <div
                      className="text-xs tabular-nums mb-1"
                      style={{ color: surface.muted, fontFamily: monoFont }}
                    >
                      {ed.period}
                    </div>
                    <h3 className="text-base font-bold mb-1">{ed.degree}</h3>
                    <div
                      className="text-sm font-semibold mb-2"
                      style={{ color: customization.accentColor }}
                    >
                      {ed.institution}
                    </div>
                    {ed.details && (
                      <p className="text-sm leading-relaxed" style={{ color: surface.muted }}>
                        {ed.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'contact':
        return (
          <section
            key={sec}
            id={`pf-${portfolio.id}-contact`}
            className={`px-6 sm:px-8 ${sectionPadClass}`}
          >
            <div className="max-w-5xl mx-auto">
              <h2
                className="text-2xl font-bold tracking-tight mb-6"
                style={{ fontFamily: displayFont }}
              >
                {labels.contact}
              </h2>
              <div
                className={`grid gap-4 ${
                  isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="rounded-xl border p-4 flex items-start gap-3 transition-colors hover:opacity-90"
                    style={{ backgroundColor: surface.card, borderColor: surface.border }}
                  >
                    <Mail
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: customization.accentColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs mb-0.5" style={{ color: surface.muted }}>
                        {labels.email}
                      </div>
                      <div className="text-sm font-semibold truncate">{contact.email}</div>
                    </div>
                  </a>
                )}
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="rounded-xl border p-4 flex items-start gap-3 transition-colors hover:opacity-90"
                    style={{ backgroundColor: surface.card, borderColor: surface.border }}
                  >
                    <Phone
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: customization.accentColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs mb-0.5" style={{ color: surface.muted }}>
                        {labels.phone}
                      </div>
                      <div className="text-sm font-semibold truncate tabular-nums">{contact.phone}</div>
                    </div>
                  </a>
                )}
                {contact.website && (
                  <a
                    href={contact.website}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border p-4 flex items-start gap-3 transition-colors hover:opacity-90"
                    style={{ backgroundColor: surface.card, borderColor: surface.border }}
                  >
                    <Globe
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: customization.accentColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs mb-0.5" style={{ color: surface.muted }}>
                        {labels.website}
                      </div>
                      <div className="text-sm font-semibold truncate">{contact.website}</div>
                    </div>
                  </a>
                )}
                {contact.github && (
                  <a
                    href={contact.github}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border p-4 flex items-start gap-3 transition-colors hover:opacity-90"
                    style={{ backgroundColor: surface.card, borderColor: surface.border }}
                  >
                    <Github
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: customization.accentColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs mb-0.5" style={{ color: surface.muted }}>
                        GitHub
                      </div>
                      <div className="text-sm font-semibold truncate">{contact.github}</div>
                    </div>
                  </a>
                )}
                {contact.linkedin && (
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border p-4 flex items-start gap-3 transition-colors hover:opacity-90"
                    style={{ backgroundColor: surface.card, borderColor: surface.border }}
                  >
                    <Linkedin
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: customization.accentColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs mb-0.5" style={{ color: surface.muted }}>
                        LinkedIn
                      </div>
                      <div className="text-sm font-semibold truncate">{contact.linkedin}</div>
                    </div>
                  </a>
                )}
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      lang={language}
      className="min-h-full transition-colors duration-200"
      style={{
        backgroundColor: surface.bg,
        color: surface.text,
        fontFamily: bodyFont,
      }}
    >
      {renderHeader()}
      <main>{renderHero()}{visibleSections.map((sec) => renderSection(sec))}</main>
      <footer
        className="border-t px-6 sm:px-8 py-6 text-xs"
        style={{ borderColor: surface.border, color: surface.muted }}
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>
            {personal.fullName} · {new Date().getFullYear()}
          </span>
          <span>{personal.location}</span>
        </div>
      </footer>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_TIMING.modalBackdrop, ease: STUDIO_EASE }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: MOTION_TIMING.modalSurface, ease: STUDIO_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border overflow-hidden shadow-2xl"
              style={{
                backgroundColor: surface.card,
                borderColor: surface.border,
                color: surface.text,
              }}
            >
              {selectedProject.imageUrl && (
                <div className="aspect-[16/9] w-full overflow-hidden border-b" style={{ borderColor: surface.border }}>
                  <StudioImage
                    src={selectedProject.imageUrl}
                    alt={selectedProject.title}
                    className="w-full h-full object-cover"
                    accentColor={customization.accentColor}
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="text-xs mb-1" style={{ color: surface.muted }}>
                      {selectedProject.category} · {selectedProject.year}
                    </div>
                    <h3 className="text-2xl font-bold" style={{ fontFamily: displayFont }}>
                      {selectedProject.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    aria-label={labels.close}
                    className="p-2 rounded-lg border hover:opacity-80 cursor-pointer"
                    style={{ borderColor: surface.border }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm leading-relaxed mb-4" style={{ color: surface.muted }}>
                  {selectedProject.summary}
                </p>

                {selectedProject.impact && (
                  <div
                    className="rounded-lg border p-3.5 mb-4 text-sm font-medium"
                    style={{
                      borderColor: surface.border,
                      backgroundColor: surface.cardAlt,
                    }}
                  >
                    <span className="text-xs block mb-1" style={{ color: customization.accentColor }}>
                      {labels.impact}
                    </span>
                    {selectedProject.impact}
                  </div>
                )}

                {selectedProject.tags.length > 0 && (
                  <div className="text-xs mb-5" style={{ color: surface.muted }}>
                    {selectedProject.tags.join(' · ')}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold"
                      style={{
                        backgroundColor: customization.accentColor,
                        color: accentTextColor,
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      {labels.live}
                    </a>
                  )}
                  {selectedProject.repoUrl && (
                    <a
                      href={selectedProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border"
                      style={{ borderColor: surface.border }}
                    >
                      <Github className="w-4 h-4" />
                      {labels.repo}
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
