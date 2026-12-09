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
import { PageTransition, STUDIO_EASE } from '../components/common/MotionPrimitives';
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
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220] text-sm text-slate-500">
        Loading studio...
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F8FAFC] p-6">
        <p className="text-base font-semibold">Portfolio not found in IndexedDB.</p>
        <Link
          to="/dashboard"
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#8366F2] text-white"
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
    'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1220] text-sm text-[#0B1220] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8366F2]';
  const labelClass =
    'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

  return (
    <PageTransition>
      <div className="h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F8FAFC] overflow-hidden no-print">
        {/* Top Studio Toolbar */}
        <header className="shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] px-4 py-2.5 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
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
              className="text-sm font-bold bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-[#8366F2] rounded-md px-2 py-1 focus:outline-none min-w-[160px] max-w-[260px] truncate"
            />

            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {saveStatus === 'saving' ? t.editor.saving : t.editor.saved}
            </span>
          </div>

          {/* Center Responsive Viewport Controls */}
          <div className="hidden lg:flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 shrink-0">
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
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#0B1220] dark:text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="editor-viewport-tab"
                      transition={{ duration: 0.18, ease: STUDIO_EASE }}
                      className="absolute inset-0 rounded-md bg-white dark:bg-[#1E293B] shadow-xs"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#477BFF]" />
              {portfolio.language === 'en' ? 'EN (LTR)' : 'AR (RTL)'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title="Toggle Studio Theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-[#32B5FF]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#8366F2]" />
              )}
            </button>

            <Link
              to={`/preview/${portfolio.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              {t.editor.previewMode}
            </Link>

            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#8366F2] text-white text-xs font-semibold hover:bg-[#7152EC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {t.editor.exportBtn}
            </button>
          </div>
        </header>

        {/* Mobile Pane Switcher */}
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] px-4 py-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              mobilePane === 'editor'
                ? 'bg-[#8366F2] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              mobilePane === 'preview'
                ? 'bg-[#8366F2] text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.editor.previewMode}
          </button>
        </div>

        {/* Main Split Studio */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Editor Inspector */}
          <aside
            className={`w-full lg:w-[440px] xl:w-[470px] shrink-0 border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex flex-col min-h-0 ${
              mobilePane === 'preview' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Section Tabs */}
            <div className="px-3 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto shrink-0">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="editor-inspector-tab"
                        transition={{ duration: 0.18, ease: STUDIO_EASE }}
                        className="absolute inset-0 rounded-lg bg-[#477BFF]"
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
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                      <StudioImage
                        src={portfolio.personal.avatarUrl}
                        alt={portfolio.personal.fullName}
                        className="w-full h-full object-cover"
                        accentColor={portfolio.customization.accentColor}
                      />
                    </div>
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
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
                          className="px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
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
                          className="px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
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
                    className="w-full py-2.5 px-4 rounded-lg bg-[#8366F2] text-white text-xs font-semibold hover:bg-[#7152EC] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.projects.add}
                  </button>

                  {portfolio.projects.length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-6">
                      {t.editor.projects.empty}
                    </p>
                  )}

                  {portfolio.projects.map((pr, idx) => (
                    <div
                      key={pr.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-[#F8FAFC]/60 dark:bg-[#0B1220]/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#477BFF]">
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
                            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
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
                            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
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
                            className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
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
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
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
                              className="px-2 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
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
                    className="w-full py-2.5 px-4 rounded-lg bg-[#8366F2] text-white text-xs font-semibold hover:bg-[#7152EC] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.skills.add}
                  </button>

                  {portfolio.skills.map((sk) => (
                    <div
                      key={sk.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-[#F8FAFC]/60 dark:bg-[#0B1220]/50"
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
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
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
                            className="w-full accent-[#8366F2]"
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
                    className="w-full py-2.5 px-4 rounded-lg bg-[#8366F2] text-white text-xs font-semibold hover:bg-[#7152EC] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.experience.add}
                  </button>

                  {portfolio.experience.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-[#F8FAFC]/60 dark:bg-[#0B1220]/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#477BFF]">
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
                          className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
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
                    className="w-full py-2.5 px-4 rounded-lg bg-[#8366F2] text-white text-xs font-semibold hover:bg-[#7152EC] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {t.editor.education.add}
                  </button>

                  {portfolio.education.map((ed) => (
                    <div
                      key={ed.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-[#F8FAFC]/60 dark:bg-[#0B1220]/50"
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
                          className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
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
                            className={`text-start px-3.5 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer flex items-center justify-between ${
                              active
                                ? 'border-[#8366F2] bg-[#8366F2]/10 font-bold text-[#8366F2]'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <span>{uiLang === 'ar' ? tpl.nameAr : tpl.name}</span>
                            <span className="opacity-70 font-normal">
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
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1220]">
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
                          className={`py-2 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                            portfolio.customization.themeMode === mode
                              ? 'bg-white dark:bg-[#1E293B] text-[#0B1220] dark:text-white shadow-xs'
                              : 'text-slate-500 dark:text-slate-400'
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
                            className={`w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform hover:scale-105 ${
                              selected
                                ? 'border-[#0B1220] dark:border-white scale-105'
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
                        className="w-8 h-7 rounded cursor-pointer border border-slate-200 dark:border-slate-700 bg-transparent"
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
                      <option value="manrope">Manrope Geometric Sans</option>
                      <option value="editorial">Playfair Display + Manrope</option>
                      <option value="mono-tech">Manrope + JetBrains Mono</option>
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
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1220]">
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
                                ? 'bg-white dark:bg-[#1E293B] shadow-xs'
                                : 'text-slate-500'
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
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        portfolio.customization.showAvatar
                          ? 'border-[#8366F2] text-[#8366F2] bg-[#8366F2]/10'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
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
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1220]"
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
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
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
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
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
                                    ? 'text-[#8366F2] hover:bg-[#8366F2]/10'
                                    : 'text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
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
            className={`flex-1 min-w-0 bg-slate-200/70 dark:bg-[#070B14] p-4 sm:p-6 overflow-auto flex justify-center items-start ${
              mobilePane === 'editor' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div
              className="transition-all duration-300 rounded-2xl border border-slate-300 dark:border-slate-800 shadow-xl overflow-hidden bg-white dark:bg-[#0B1220] w-full"
              style={{
                maxWidth:
                  viewport === 'mobile'
                    ? '390px'
                    : viewport === 'tablet'
                    ? '768px'
                    : '100%',
              }}
            >
              <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111A2E] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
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
