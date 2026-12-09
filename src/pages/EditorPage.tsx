import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Globe,
  Monitor,
  Moon,
  Plus,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  MOTION_TIMING,
  PageTransition,
  STUDIO_EASE,
} from '../components/common/MotionPrimitives';
import { StudioImage } from '../components/common/StudioImage';
import { ExportModal } from '../components/modals/ExportModal';
import {
  PortfolioRenderer,
  PreviewViewport,
} from '../components/templates/PortfolioRenderer';
import { useStudio } from '../context/StudioContext';
import {
  ACCENT_PRESETS,
  STUDIO_IMAGES,
  TEMPLATE_CATALOG,
} from '../data/templates';
import { getPortfolio, savePortfolio } from '../db/portfolioDb';
import {
  FontPreset,
  HeroAlignment,
  LayoutDensity,
  PortfolioRecord,
  PortfolioSectionKey,
  TemplateId,
} from '../types/portfolio';

type EditorTab =
  | 'personal'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'contact'
  | 'design';

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const { t, theme, toggleTheme, language: uiLang } = useStudio();

  const [portfolio, setPortfolio] = useState<PortfolioRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<EditorTab>('personal');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [exportOpen, setExportOpen] = useState(false);

  const latestRef = useRef<PortfolioRecord | null>(null);
  const dirtyRef = useRef(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!id) return;
      const found = await getPortfolio(id);
      if (active) {
        setPortfolio(found || null);
        latestRef.current = found || null;
        setLoading(false);
      }
    })();
    return () => {
      active = false;
      if (dirtyRef.current && latestRef.current) {
        void savePortfolio(latestRef.current);
      }
    };
  }, [id]);

  // Debounced IndexedDB autosave
  useEffect(() => {
    if (!portfolio || !dirtyRef.current) return;
    setSaveStatus('saving');
    const timer = setTimeout(async () => {
      await savePortfolio(portfolio);
      dirtyRef.current = false;
      setSaveStatus('saved');
    }, 350);
    return () => clearTimeout(timer);
  }, [portfolio]);

  const updatePortfolio = (updater: (prev: PortfolioRecord) => PortfolioRecord) => {
    dirtyRef.current = true;
    setPortfolio((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      latestRef.current = next;
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] dark:bg-[#111214] text-sm text-[#4B5058] dark:text-[#A3A6AE]">
        Loading studio...
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF8F4] dark:bg-[#111214] text-[#141518] dark:text-[#F5F3EE] p-6">
        <p className="text-base font-semibold">Portfolio not found in IndexedDB.</p>
        <Link
          to="/dashboard"
          className="px-4 py-2 rounded-md text-sm font-semibold bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214]"
        >
          {t.editor.backToDashboard}
        </Link>
      </div>
    );
  }

  const tabs: { key: EditorTab; label: string }[] = [
    { key: 'personal', label: t.editor.tabs.personal },
    { key: 'projects', label: t.editor.tabs.projects },
    { key: 'skills', label: t.editor.tabs.skills },
    { key: 'experience', label: t.editor.tabs.experience },
    { key: 'education', label: t.editor.tabs.education },
    { key: 'contact', label: t.editor.tabs.contact },
    { key: 'design', label: t.editor.tabs.design },
  ];

  const sectionNames: Record<PortfolioSectionKey, string> =
    uiLang === 'ar'
      ? {
          about: 'نبذة عني',
          projects: 'المشاريع',
          skills: 'المهارات',
          experience: 'الخبرات',
          education: 'التعليم',
          contact: 'التواصل',
        }
      : {
          about: 'About',
          projects: 'Projects',
          skills: 'Skills',
          experience: 'Experience',
          education: 'Education',
          contact: 'Contact',
        };

  const moveItem = <T,>(arr: T[], index: number, delta: -1 | 1): T[] => {
    const target = index + delta;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await readImageAsDataUrl(file);
    updatePortfolio((p) => ({
      ...p,
      personal: { ...p.personal, avatarUrl: dataUrl },
    }));
  };

  const handleProjectImageUpload = async (
    projectId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await readImageAsDataUrl(file);
    updatePortfolio((p) => ({
      ...p,
      projects: p.projects.map((pr) =>
        pr.id === projectId ? { ...pr, imageUrl: dataUrl } : pr
      ),
    }));
  };

  const inputClass =
    'w-full px-3 py-2 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214] text-sm text-[#141518] dark:text-[#F5F3EE] focus:outline-none focus:ring-2 focus:ring-[#C83E26] dark:focus:ring-[#E65A41]';
  const labelClass =
    'block text-xs font-semibold text-[#4B5058] dark:text-[#A3A6AE] mb-1.5';

  return (
    <PageTransition>
      <div className="h-screen flex flex-col bg-[#FAF8F4] dark:bg-[#111214] text-[#141518] dark:text-[#F5F3EE] overflow-hidden no-print">
        {/* Top Studio Toolbar */}
        <header className="shrink-0 border-b border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] px-4 py-2.5 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              {t.editor.backToDashboard}
            </Link>

            <input
              type="text"
              value={portfolio.title}
              onChange={(e) =>
                updatePortfolio((p) => ({ ...p, title: e.target.value }))
              }
              aria-label="Portfolio title"
              className="text-sm font-bold bg-transparent border border-transparent hover:border-[#E2DFD7] dark:hover:border-[#2C3037] focus:border-[#C83E26] dark:focus:border-[#E65A41] rounded px-2 py-1 focus:outline-none min-w-[160px] max-w-[260px] truncate"
            />

            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs text-[#4B5058] dark:text-[#A3A6AE] whitespace-nowrap shrink-0">
              <Check className="w-3.5 h-3.5 text-[#1D6F42] dark:text-[#3FB973]" />
              {saveStatus === 'saving' ? t.editor.saving : t.editor.saved}
            </span>
          </div>

          {/* Center Responsive Viewport Controls */}
          <div className="hidden lg:flex items-center gap-1 p-1 rounded-md bg-[#F2EFE9] dark:bg-[#111214] border border-[#E2DFD7] dark:border-[#2C3037] shrink-0">
            {(
              [
                { key: 'desktop', icon: Monitor, label: t.editor.viewportDesktop },
                { key: 'tablet', icon: Tablet, label: t.editor.viewportTablet },
                { key: 'mobile', icon: Smartphone, label: t.editor.viewportMobile },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              const active = viewport === vp.key;
              return (
                <button
                  key={vp.key}
                  type="button"
                  onClick={() => setViewport(vp.key)}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#141518] dark:text-[#F5F3EE]'
                      : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="editor-viewport-tab"
                      transition={{ duration: MOTION_TIMING.focusMicro, ease: STUDIO_EASE }}
                      className="absolute inset-0 rounded bg-[#FFFFFF] dark:bg-[#22252A]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{vp.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Studio Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                updatePortfolio((p) => ({
                  ...p,
                  language: p.language === 'en' ? 'ar' : 'en',
                }))
              }
              title={t.editor.portfolioLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#C83E26] dark:text-[#E65A41]" />
              {portfolio.language === 'en' ? 'EN (LTR)' : 'AR (RTL)'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title="Toggle Studio Theme"
              className="p-2 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-[#E65A41]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#141518]" />
              )}
            </button>

            <Link
              to={`/preview/${portfolio.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              {t.editor.previewMode}
            </Link>

            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {t.editor.exportBtn}
            </button>
          </div>
        </header>

        {/* Mobile Pane Switcher */}
        <div className="lg:hidden border-b border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] px-4 py-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
              mobilePane === 'editor'
                ? 'bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214]'
                : 'bg-[#F2EFE9] dark:bg-[#22252A] text-[#4B5058] dark:text-[#A3A6AE]'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`py-2 rounded-md text-xs font-semibold cursor-pointer ${
              mobilePane === 'preview'
                ? 'bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214]'
                : 'bg-[#F2EFE9] dark:bg-[#22252A] text-[#4B5058] dark:text-[#A3A6AE]'
            }`}
          >
            {t.editor.previewMode}
          </button>
        </div>

        {/* Main Split Studio */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Editor Inspector */}
          <aside
            className={`w-full lg:w-[440px] xl:w-[470px] shrink-0 border-e border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] flex flex-col min-h-0 ${
              mobilePane === 'preview' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Section Tabs */}
            <div className="px-3 pt-3 pb-2 border-b border-[#E2DFD7] dark:border-[#2C3037] flex items-center gap-1 overflow-x-auto shrink-0">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white dark:text-[#111214]'
                        : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="editor-inspector-tab"
                        transition={{ duration: MOTION_TIMING.focusMicro, ease: STUDIO_EASE }}
                        className="absolute inset-0 rounded bg-[#141518] dark:bg-[#F5F3EE]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Form Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {activeTab === 'personal' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-md overflow-hidden border border-[#E2DFD7] dark:border-[#2C3037] shrink-0">
                      <StudioImage
                        src={portfolio.personal.avatarUrl}
                        alt={portfolio.personal.fullName}
                        className="w-full h-full object-cover"
                        accentColor={portfolio.customization.accentColor}
                      />
                    </div>
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          {t.editor.personal.uploadImage}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              personal: {
                                ...p.personal,
                                avatarUrl: STUDIO_IMAGES.avatarDeveloper,
                              },
                            }))
                          }
                          className="px-2.5 py-1.5 rounded-md text-xs border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                        >
                          Preset 1
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              personal: {
                                ...p.personal,
                                avatarUrl: STUDIO_IMAGES.avatarDesigner,
                              },
                            }))
                          }
                          className="px-2.5 py-1.5 rounded-md text-xs border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                        >
                          Preset 2
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>{t.editor.personal.fullName}</label>
                    <input
                      type="text"
                      value={portfolio.personal.fullName}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          personal: { ...p.personal, fullName: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{t.editor.personal.role}</label>
                    <input
                      type="text"
                      value={portfolio.personal.role}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          personal: { ...p.personal, role: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{t.editor.personal.tagline}</label>
                    <textarea
                      rows={2}
                      value={portfolio.personal.tagline}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          personal: { ...p.personal, tagline: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{t.editor.personal.bio}</label>
                    <textarea
                      rows={4}
                      value={portfolio.personal.bio}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          personal: { ...p.personal, bio: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>{t.editor.personal.location}</label>
                      <input
                        type="text"
                        value={portfolio.personal.location}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            personal: { ...p.personal, location: e.target.value },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>{t.editor.personal.availability}</label>
                      <input
                        type="text"
                        value={portfolio.personal.availability}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            personal: { ...p.personal, availability: e.target.value },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>{t.editor.personal.resumeUrl}</label>
                    <input
                      type="url"
                      value={portfolio.personal.resumeUrl}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          personal: { ...p.personal, resumeUrl: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        projects: [
                          {
                            id: `pr_${Math.random().toString(36).slice(2, 8)}`,
                            title: p.language === 'ar' ? 'مشروع جديد' : 'New Case Study',
                            category: p.language === 'ar' ? 'تطوير ويب' : 'Web Application',
                            year: String(new Date().getFullYear()),
                            summary:
                              p.language === 'ar'
                                ? 'وصف موجز للمشكلة والحل التقني.'
                                : 'Concise overview of the problem space and execution.',
                            impact: '',
                            imageUrl: STUDIO_IMAGES.projectFintech,
                            liveUrl: '',
                            repoUrl: '',
                            tags: ['TypeScript', 'React'],
                          },
                          ...p.projects,
                        ],
                      }))
                    }
                    className="w-full py-2.5 px-4 rounded-md bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214] text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.projects.add}
                  </button>

                  {portfolio.projects.length === 0 && (
                    <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE] text-center py-6">
                      {t.editor.projects.empty}
                    </p>
                  )}

                  {portfolio.projects.map((pr, idx) => (
                    <div
                      key={pr.id}
                      className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 space-y-3 bg-[#FAF8F4] dark:bg-[#111214]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#C83E26] dark:text-[#E65A41] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: moveItem(p.projects, idx, -1),
                              }))
                            }
                            className="p-1.5 rounded hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: moveItem(p.projects, idx, 1),
                              }))
                            }
                            className="p-1.5 rounded hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.filter((item) => item.id !== pr.id),
                              }))
                            }
                            className="p-1.5 rounded text-[#B42318] dark:text-[#F06459] hover:bg-[#B42318]/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.projects.title}</label>
                        <input
                          type="text"
                          value={pr.title}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === pr.id ? { ...item, title: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>{t.editor.projects.category}</label>
                          <input
                            type="text"
                            value={pr.category}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === pr.id ? { ...item, category: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.editor.projects.year}</label>
                          <input
                            type="text"
                            value={pr.year}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === pr.id ? { ...item, year: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.projects.summary}</label>
                        <textarea
                          rows={2}
                          value={pr.summary}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === pr.id ? { ...item, summary: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.projects.impact}</label>
                        <input
                          type="text"
                          value={pr.impact}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === pr.id ? { ...item, impact: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.projects.imageUrl}</label>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            {t.editor.projects.uploadCover}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => void handleProjectImageUpload(pr.id, e)}
                              className="hidden"
                            />
                          </label>
                          {[
                            { label: 'Fintech', url: STUDIO_IMAGES.projectFintech },
                            { label: 'Brand', url: STUDIO_IMAGES.projectBrand },
                            { label: 'Studio', url: STUDIO_IMAGES.projectSpatial },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() =>
                                updatePortfolio((p) => ({
                                  ...p,
                                  projects: p.projects.map((item) =>
                                    item.id === pr.id ? { ...item, imageUrl: preset.url } : item
                                  ),
                                }))
                              }
                              className="px-2 py-1 rounded text-[11px] border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>{t.editor.projects.liveUrl}</label>
                          <input
                            type="url"
                            value={pr.liveUrl}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === pr.id ? { ...item, liveUrl: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.editor.projects.repoUrl}</label>
                          <input
                            type="url"
                            value={pr.repoUrl}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === pr.id ? { ...item, repoUrl: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.projects.tags}</label>
                        <input
                          type="text"
                          value={pr.tags.join(', ')}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === pr.id
                                  ? {
                                      ...item,
                                      tags: e.target.value
                                        .split(',')
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    }
                                  : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        skills: [
                          ...p.skills,
                          {
                            id: `sk_${Math.random().toString(36).slice(2, 8)}`,
                            name: p.language === 'ar' ? 'مهارة جديدة' : 'New Capability',
                            category: p.language === 'ar' ? 'الهندسة' : 'Engineering',
                            level: 85,
                          },
                        ],
                      }))
                    }
                    className="w-full py-2.5 px-4 rounded-md bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214] text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.skills.add}
                  </button>

                  {portfolio.skills.map((sk) => (
                    <div
                      key={sk.id}
                      className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 space-y-3 bg-[#FAF8F4] dark:bg-[#111214]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={sk.name}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              skills: p.skills.map((item) =>
                                item.id === sk.id ? { ...item, name: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder={t.editor.skills.name}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              skills: p.skills.filter((item) => item.id !== sk.id),
                            }))
                          }
                          className="p-2 rounded-md text-[#B42318] dark:text-[#F06459] hover:bg-[#B42318]/10 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 items-center">
                        <div>
                          <label className={labelClass}>{t.editor.skills.category}</label>
                          <input
                            type="text"
                            value={sk.category}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                skills: p.skills.map((item) =>
                                  item.id === sk.id ? { ...item, category: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>
                            {t.editor.skills.level}: <span className="tabular-nums">{sk.level}%</span>
                          </label>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={sk.level}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                skills: p.skills.map((item) =>
                                  item.id === sk.id
                                    ? { ...item, level: Number(e.target.value) }
                                    : item
                                ),
                              }))
                            }
                            className="w-full accent-[#C83E26] dark:accent-[#E65A41]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        experience: [
                          {
                            id: `ex_${Math.random().toString(36).slice(2, 8)}`,
                            role: p.language === 'ar' ? 'دور وظيفي جديد' : 'Product Engineer',
                            company: p.language === 'ar' ? 'اسم الشركة' : 'Studio Inc.',
                            period: '2025 — Present',
                            location: 'Remote',
                            description: '',
                          },
                          ...p.experience,
                        ],
                      }))
                    }
                    className="w-full py-2.5 px-4 rounded-md bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214] text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.experience.add}
                  </button>

                  {portfolio.experience.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 space-y-3 bg-[#FAF8F4] dark:bg-[#111214]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#C83E26] dark:text-[#E65A41] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              experience: p.experience.filter((item) => item.id !== ex.id),
                            }))
                          }
                          className="p-1.5 rounded text-[#B42318] dark:text-[#F06459] hover:bg-[#B42318]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.experience.role}</label>
                        <input
                          type="text"
                          value={ex.role}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === ex.id ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>{t.editor.experience.company}</label>
                          <input
                            type="text"
                            value={ex.company}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experience: p.experience.map((item) =>
                                  item.id === ex.id ? { ...item, company: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.editor.experience.period}</label>
                          <input
                            type="text"
                            value={ex.period}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                experience: p.experience.map((item) =>
                                  item.id === ex.id ? { ...item, period: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.experience.location}</label>
                        <input
                          type="text"
                          value={ex.location}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === ex.id ? { ...item, location: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.editor.experience.description}</label>
                        <textarea
                          rows={3}
                          value={ex.description}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === ex.id
                                  ? { ...item, description: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'education' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() =>
                      updatePortfolio((p) => ({
                        ...p,
                        education: [
                          ...p.education,
                          {
                            id: `ed_${Math.random().toString(36).slice(2, 8)}`,
                            degree:
                              p.language === 'ar'
                                ? 'بكالوريوس علوم الحاسوب'
                                : 'B.S. Computer Science',
                            institution: p.language === 'ar' ? 'اسم الجامعة' : 'University',
                            period: '2020 — 2024',
                            details: '',
                          },
                        ],
                      }))
                    }
                    className="w-full py-2.5 px-4 rounded-md bg-[#C83E26] text-white dark:bg-[#E65A41] dark:text-[#111214] text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.education.add}
                  </button>

                  {portfolio.education.map((ed) => (
                    <div
                      key={ed.id}
                      className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 space-y-3 bg-[#FAF8F4] dark:bg-[#111214]"
                    >
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              education: p.education.filter((item) => item.id !== ed.id),
                            }))
                          }
                          className="p-1.5 rounded text-[#B42318] dark:text-[#F06459] hover:bg-[#B42318]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <label className={labelClass}>{t.editor.education.degree}</label>
                        <input
                          type="text"
                          value={ed.degree}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              education: p.education.map((item) =>
                                item.id === ed.id ? { ...item, degree: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>{t.editor.education.institution}</label>
                          <input
                            type="text"
                            value={ed.institution}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                education: p.education.map((item) =>
                                  item.id === ed.id
                                    ? { ...item, institution: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>{t.editor.education.period}</label>
                          <input
                            type="text"
                            value={ed.period}
                            onChange={(e) =>
                              updatePortfolio((p) => ({
                                ...p,
                                education: p.education.map((item) =>
                                  item.id === ed.id ? { ...item, period: e.target.value } : item
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>{t.editor.education.details}</label>
                        <textarea
                          rows={2}
                          value={ed.details}
                          onChange={(e) =>
                            updatePortfolio((p) => ({
                              ...p,
                              education: p.education.map((item) =>
                                item.id === ed.id ? { ...item, details: e.target.value } : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="space-y-4">
                  {(
                    [
                      ['email', t.editor.contact.email, 'email'],
                      ['phone', t.editor.contact.phone, 'text'],
                      ['website', t.editor.contact.website, 'url'],
                      ['github', t.editor.contact.github, 'url'],
                      ['linkedin', t.editor.contact.linkedin, 'url'],
                      ['dribbble', t.editor.contact.dribbble, 'url'],
                      ['twitter', t.editor.contact.twitter, 'url'],
                      ['ctaLabel', t.editor.contact.ctaLabel, 'text'],
                    ] as const
                  ).map(([field, label, type]) => (
                    <div key={field}>
                      <label className={labelClass}>{label}</label>
                      <input
                        type={type}
                        value={portfolio.contact[field]}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            contact: { ...p.contact, [field]: e.target.value },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'design' && (
                <div className="space-y-6">
                  {/* Template Switcher */}
                  <div>
                    <label className={labelClass}>{t.editor.design.template}</label>
                    <div className="grid grid-cols-1 gap-2">
                      {TEMPLATE_CATALOG.map((tpl) => {
                        const active = portfolio.template === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                template: tpl.id as TemplateId,
                              }))
                            }
                            className={`text-start px-3.5 py-2.5 rounded-md border text-xs transition-colors cursor-pointer flex items-center justify-between ${
                              active
                                ? 'border-[#C83E26] dark:border-[#E65A41] bg-[#F2EFE9] dark:bg-[#22252A] font-bold text-[#C83E26] dark:text-[#E65A41]'
                                : 'border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9]/70 dark:hover:bg-[#22252A]/60'
                            }`}
                          >
                            <span>{uiLang === 'ar' ? tpl.nameAr : tpl.name}</span>
                            <span className="opacity-75 font-normal">
                              {uiLang === 'ar' ? tpl.audienceAr : tpl.audience}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Surface Mode */}
                  <div>
                    <label className={labelClass}>{t.editor.design.themeMode}</label>
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-[#F2EFE9] dark:bg-[#111214]">
                      {(['light', 'dark'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() =>
                            updatePortfolio((p) => ({
                              ...p,
                              customization: { ...p.customization, themeMode: mode },
                            }))
                          }
                          className={`py-2 rounded text-xs font-semibold capitalize cursor-pointer ${
                            portfolio.customization.themeMode === mode
                              ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#141518] dark:text-[#F5F3EE]'
                              : 'text-[#4B5058] dark:text-[#A3A6AE]'
                          }`}
                        >
                          {mode === 'light' ? t.controls.themeLight : t.controls.themeDark}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Accent Color */}
                  <div>
                    <label className={labelClass}>{t.editor.design.accentColor}</label>
                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                      {ACCENT_PRESETS.map((swatch) => {
                        const selected =
                          portfolio.customization.accentColor.toLowerCase() ===
                          swatch.hex.toLowerCase();
                        return (
                          <button
                            key={swatch.hex}
                            type="button"
                            title={swatch.name}
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                customization: {
                                  ...p.customization,
                                  accentColor: swatch.hex,
                                },
                              }))
                            }
                            className={`w-7 h-7 rounded border-2 cursor-pointer transition-transform hover:scale-105 ${
                              selected
                                ? 'border-[#141518] dark:border-[#F5F3EE] scale-105'
                                : 'border-transparent'
                            }`}
                            style={{ backgroundColor: swatch.hex }}
                          />
                        );
                      })}
                      <input
                        type="color"
                        value={portfolio.customization.accentColor}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            customization: {
                              ...p.customization,
                              accentColor: e.target.value,
                            },
                          }))
                        }
                        className="w-8 h-7 rounded cursor-pointer border border-[#E2DFD7] dark:border-[#2C3037] bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Font Pairing */}
                  <div>
                    <label className={labelClass}>{t.editor.design.fontPreset}</label>
                    <select
                      value={portfolio.customization.fontPreset}
                      onChange={(e) =>
                        updatePortfolio((p) => ({
                          ...p,
                          customization: {
                            ...p.customization,
                            fontPreset: e.target.value as FontPreset,
                          },
                        }))
                      }
                      className={inputClass}
                    >
                      <option value="manrope">Plus Jakarta Sans</option>
                      <option value="editorial">Playfair Display + Plus Jakarta Sans</option>
                      <option value="mono-tech">Plus Jakarta Sans + JetBrains Mono</option>
                      <option value="arabic-modern">IBM Plex Sans Arabic</option>
                    </select>
                  </div>

                  {/* Hero Alignment & Density */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>{t.editor.design.heroAlignment}</label>
                      <select
                        value={portfolio.customization.heroAlignment}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            customization: {
                              ...p.customization,
                              heroAlignment: e.target.value as HeroAlignment,
                            },
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="split">Split</option>
                        <option value="centered">Centered</option>
                        <option value="minimal">Minimal</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>{t.editor.design.density}</label>
                      <select
                        value={portfolio.customization.density}
                        onChange={(e) =>
                          updatePortfolio((p) => ({
                            ...p,
                            customization: {
                              ...p.customization,
                              density: e.target.value as LayoutDensity,
                            },
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="compact">Compact</option>
                        <option value="balanced">Balanced</option>
                        <option value="spacious">Spacious</option>
                      </select>
                    </div>
                  </div>

                  {/* Project Columns & Show Avatar */}
                  <div className="grid grid-cols-2 gap-3 items-end">
                    <div>
                      <label className={labelClass}>{t.editor.design.projectColumns}</label>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#F2EFE9] dark:bg-[#111214]">
                        {([1, 2, 3] as const).map((cols) => (
                          <button
                            key={cols}
                            type="button"
                            onClick={() =>
                              updatePortfolio((p) => ({
                                ...p,
                                customization: {
                                  ...p.customization,
                                  projectColumns: cols,
                                },
                              }))
                            }
                            className={`py-1.5 rounded text-xs font-semibold tabular-nums cursor-pointer ${
                              portfolio.customization.projectColumns === cols
                                ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#141518] dark:text-[#F5F3EE]'
                                : 'text-[#4B5058] dark:text-[#A3A6AE]'
                            }`}
                          >
                            {cols}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updatePortfolio((p) => ({
                          ...p,
                          customization: {
                            ...p.customization,
                            showAvatar: !p.customization.showAvatar,
                          },
                        }))
                      }
                      className={`py-2 px-3 rounded-md border text-xs font-semibold cursor-pointer ${
                        portfolio.customization.showAvatar
                          ? 'border-[#C83E26] dark:border-[#E65A41] text-[#C83E26] dark:text-[#E65A41] bg-[#F2EFE9] dark:bg-[#22252A]'
                          : 'border-[#E2DFD7] dark:border-[#2C3037] text-[#4B5058] dark:text-[#A3A6AE]'
                      }`}
                    >
                      {t.editor.design.showAvatar}
                    </button>
                  </div>

                  {/* Section Visibility & Ordering */}
                  <div>
                    <label className={labelClass}>{t.editor.design.sections}</label>
                    <div className="space-y-1.5">
                      {portfolio.customization.sectionOrder.map((sec, idx) => {
                        const visible = portfolio.customization.visibleSections[sec];
                        return (
                          <div
                            key={sec}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214]"
                          >
                            <span className="text-xs font-semibold">
                              {sectionNames[sec]}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updatePortfolio((p) => ({
                                    ...p,
                                    customization: {
                                      ...p.customization,
                                      sectionOrder: moveItem(
                                        p.customization.sectionOrder,
                                        idx,
                                        -1
                                      ),
                                    },
                                  }))
                                }
                                className="p-1 rounded hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updatePortfolio((p) => ({
                                    ...p,
                                    customization: {
                                      ...p.customization,
                                      sectionOrder: moveItem(
                                        p.customization.sectionOrder,
                                        idx,
                                        1
                                      ),
                                    },
                                  }))
                                }
                                className="p-1 rounded hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updatePortfolio((p) => ({
                                    ...p,
                                    customization: {
                                      ...p.customization,
                                      visibleSections: {
                                        ...p.customization.visibleSections,
                                        [sec]: !visible,
                                      },
                                    },
                                  }))
                                }
                                className={`p-1 rounded cursor-pointer ${
                                  visible
                                    ? 'text-[#C83E26] dark:text-[#E65A41] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A]'
                                    : 'text-[#4B5058]/60 hover:bg-[#F2EFE9] dark:hover:bg-[#22252A]'
                                }`}
                              >
                                {visible ? (
                                  <Eye className="w-3.5 h-3.5" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Right Live Preview Viewport */}
          <section
            className={`flex-1 min-w-0 bg-[#F2EFE9] dark:bg-[#0B0C0E] p-4 sm:p-6 overflow-auto flex justify-center items-start ${
              mobilePane === 'editor' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div
              className="transition-all duration-300 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] shadow-lg overflow-hidden bg-[#FFFFFF] dark:bg-[#111214] w-full"
              style={{
                maxWidth:
                  viewport === 'mobile'
                    ? '390px'
                    : viewport === 'tablet'
                    ? '768px'
                    : '100%',
              }}
            >
              <div className="px-4 py-2 border-b border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#191B1F] flex items-center justify-between text-[11px] text-[#4B5058] dark:text-[#A3A6AE] font-mono">
                <span className="truncate">
                  {viewport.toUpperCase()} · {portfolio.template.toUpperCase()}
                </span>
                <span>{portfolio.language.toUpperCase()}</span>
              </div>
              <PortfolioRenderer portfolio={portfolio} viewport={viewport} />
            </div>
          </section>
        </div>

        <ExportModal
          portfolio={exportOpen ? portfolio : null}
          onClose={() => setExportOpen(false)}
        />
      </div>

      {/* Print-ready PDF container (only visible when printing) */}
      <div className="hidden print-only-container">
        <PortfolioRenderer portfolio={portfolio} viewport="desktop" />
      </div>
    </PageTransition>
  );
}
