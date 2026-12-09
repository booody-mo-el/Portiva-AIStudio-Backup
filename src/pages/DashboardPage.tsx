import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  Download,
  Edit3,
  Eye,
  FolderOpen,
  Globe,
  Home,
  Moon,
  Plus,
  Search,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MOTION_TIMING,
  PageTransition,
  STUDIO_EASE,
  StaggerCard,
  StaggerContainer,
  StudioButton,
} from '../components/common/MotionPrimitives';
import { PortivaLogo } from '../components/common/PortivaLogo';
import { StudioImage } from '../components/common/StudioImage';
import { CreatePortfolioModal } from '../components/modals/CreatePortfolioModal';
import { ExportModal } from '../components/modals/ExportModal';
import { PortfolioRenderer } from '../components/templates/PortfolioRenderer';
import { useStudio } from '../context/StudioContext';
import { createPortfolioFromTemplate, TEMPLATE_CATALOG } from '../data/templates';
import {
  deletePortfolio,
  duplicatePortfolio,
  listPortfolios,
  savePortfolio,
} from '../db/portfolioDb';
import { PortfolioLanguage, PortfolioRecord, TemplateId } from '../types/portfolio';

export function DashboardPage() {
  const { t, theme, toggleTheme, language, toggleLanguage } = useStudio();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [portfolios, setPortfolios] = useState<PortfolioRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState<'all' | TemplateId>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [exportTarget, setExportTarget] = useState<PortfolioRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PortfolioRecord | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const refresh = async () => {
    const items = await listPortfolios();
    setPortfolios(items);
    setLoading(false);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3200);
  };

  const handleCreate = async (
    tpl: TemplateId,
    lang: PortfolioLanguage,
    customTitle: string
  ) => {
    const created = createPortfolioFromTemplate(tpl, lang, customTitle || undefined);
    await savePortfolio(created);
    setCreateOpen(false);
    navigate(`/editor/${created.id}`);
  };

  const handleDuplicate = async (id: string) => {
    await duplicatePortfolio(id);
    await refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deletePortfolio(deleteTarget.id);
    setDeleteTarget(null);
    await refresh();
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortfolioRecord;
      if (!parsed || !parsed.personal || !parsed.template || !parsed.customization) {
        showNotice('err', t.dashboard.importError);
        return;
      }
      const now = new Date().toISOString();
      const imported: PortfolioRecord = {
        ...parsed,
        id: `pf_${Math.random().toString(36).slice(2, 9)}`,
        createdAt: parsed.createdAt || now,
        updatedAt: now,
      };
      await savePortfolio(imported);
      await refresh();
      showNotice('ok', t.dashboard.importSuccess);
    } catch {
      showNotice('err', t.dashboard.importError);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return portfolios.filter((p) => {
      if (templateFilter !== 'all' && p.template !== templateFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.personal.fullName.toLowerCase().includes(q) ||
        p.personal.role.toLowerCase().includes(q)
      );
    });
  }, [portfolios, search, templateFilter]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const getTemplateLabel = (id: TemplateId) => {
    const found = TEMPLATE_CATALOG.find((item) => item.id === id);
    if (!found) return id;
    return language === 'ar' ? found.nameAr : found.name;
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#111214] text-[#141518] dark:text-[#F5F3EE] flex flex-col lg:flex-row no-print">
        {/* Editorial Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-e border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <Link to="/" className="whitespace-nowrap shrink-0">
                <PortivaLogo label={t.brand} size="md" />
              </Link>
              <Link
                to="/"
                title="Landing Page"
                className="p-2 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors"
              >
                <Home className="w-4 h-4" />
              </Link>
            </div>

            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => setTemplateFilter('all')}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-semibold bg-[#F2EFE9] dark:bg-[#22252A] text-[#C83E26] dark:text-[#E65A41] cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.dashboard.title}</span>
              </button>

              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.dashboard.newPortfolio}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.dashboard.importJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </nav>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E2DFD7] dark:border-[#2C3037] space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#4B5058] dark:text-[#A3A6AE]">
                {t.dashboard.savedCountLabel}
              </span>
              <span className="font-mono font-bold tabular-nums">{portfolios.length}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#E65A41]" />
                    {t.controls.themeLight}
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#141518]" />
                    {t.controls.themeDark}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleLanguage}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] text-xs font-semibold hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#C83E26] dark:text-[#E65A41]" />
                {language === 'en' ? t.controls.langAr : t.controls.langEn}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-6 lg:p-10">
          <div className="max-w-6xl mx-auto">
            {/* Workspace Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2DFD7] dark:border-[#2C3037]">
              <div>
                <div className="text-xs font-mono text-[#4B5058] dark:text-[#A3A6AE] mb-1">
                  {t.dashboard.breadcrumb}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {t.dashboard.title}
                </h1>
                <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] mt-1">
                  {t.dashboard.subtitle}
                </p>
              </div>

              <StudioButton
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] dark:hover:bg-[#D44B33] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                {t.dashboard.newPortfolio}
              </StudioButton>
            </div>

            {notice && (
              <div
                className={`mt-4 px-4 py-3 rounded-md border text-xs font-semibold ${
                  notice.type === 'ok'
                    ? 'border-[#1D6F42]/30 dark:border-[#3FB973]/40 bg-[#1D6F42]/10 text-[#1D6F42] dark:text-[#3FB973]'
                    : 'border-[#B42318]/30 dark:border-[#F06459]/40 bg-[#B42318]/10 text-[#B42318] dark:text-[#F06459]'
                }`}
              >
                {notice.text}
              </div>
            )}

            {/* Search & Template Filter Bar */}
            <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#4B5058] dark:text-[#A3A6AE] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.dashboard.searchPlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] text-sm focus:outline-none focus:ring-2 focus:ring-[#C83E26] dark:focus:ring-[#E65A41]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-md bg-[#F2EFE9] dark:bg-[#191B1F] border border-[#E2DFD7] dark:border-[#2C3037] overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setTemplateFilter('all')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    templateFilter === 'all'
                      ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#141518] dark:text-[#F5F3EE]'
                      : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                  }`}
                >
                  {t.dashboard.allTemplates}
                </button>
                {TEMPLATE_CATALOG.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateFilter(tpl.id)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      templateFilter === tpl.id
                        ? 'bg-[#FFFFFF] dark:bg-[#22252A] text-[#141518] dark:text-[#F5F3EE]'
                        : 'text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE]'
                    }`}
                  >
                    {language === 'ar' ? tpl.nameAr : tpl.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading / Empty / Grid */}
            {loading ? (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-64 rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] animate-pulse"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-10 rounded-lg border border-dashed border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] p-12 text-center">
                <h2 className="text-lg font-bold mb-2">{t.dashboard.emptyTitle}</h2>
                <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] max-w-md mx-auto mb-6">
                  {t.dashboard.emptyBody}
                </p>
                <StudioButton
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t.dashboard.newPortfolio}
                </StudioButton>
              </div>
            ) : (
              <StaggerContainer className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((pf) => (
                  <StaggerCard
                    key={pf.id}
                    className="rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#4B5058]/50 dark:hover:border-[#A3A6AE]/40 hover:shadow-md"
                  >
                    {/* Visual Preview Strip */}
                    <div
                      onClick={() => navigate(`/editor/${pf.id}`)}
                      className="cursor-pointer p-5 border-b border-[#E2DFD7] dark:border-[#2C3037] flex items-center gap-4"
                      style={{
                        backgroundColor:
                          pf.customization.themeMode === 'dark' ? '#111214' : '#FAF8F4',
                        color: pf.customization.themeMode === 'dark' ? '#F5F3EE' : '#141518',
                      }}
                    >
                      <div className="w-14 h-14 rounded-md overflow-hidden shrink-0 border border-[#E2DFD7]/40 dark:border-[#2C3037]">
                        <StudioImage
                          src={pf.personal.avatarUrl}
                          alt={pf.personal.fullName}
                          className="w-full h-full object-cover"
                          accentColor={pf.customization.accentColor}
                        />
                      </div>
                      <div className="min-w-0 flex-1" dir={pf.language === 'ar' ? 'rtl' : 'ltr'}>
                        <div
                          className="text-[11px] font-semibold truncate mb-0.5"
                          style={{ color: pf.customization.accentColor }}
                        >
                          {pf.personal.role}
                        </div>
                        <div className="font-bold text-base truncate">{pf.personal.fullName}</div>
                        <div className="text-xs opacity-70 truncate tabular-nums">
                          {pf.projects.length} projects · {pf.skills.length} skills
                        </div>
                      </div>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h2 className="font-bold text-base truncate mb-1">{pf.title}</h2>
                        <div className="text-xs text-[#4B5058] dark:text-[#A3A6AE] flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span>{getTemplateLabel(pf.template)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pf.language.toUpperCase()}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.dashboard.updated} {formatDate(pf.updatedAt)}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E2DFD7] dark:border-[#2C3037] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/editor/${pf.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#141518] dark:bg-[#F5F3EE] text-[#FAF8F4] dark:text-[#111214] hover:opacity-90 transition-opacity whitespace-nowrap"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            {t.dashboard.edit}
                          </Link>
                          <Link
                            to={`/preview/${pf.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {t.dashboard.preview}
                          </Link>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void handleDuplicate(pf.id)}
                            title={t.dashboard.duplicate}
                            className="p-2 rounded-md text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#141518] dark:hover:text-[#F5F3EE] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExportTarget(pf)}
                            title={t.dashboard.export}
                            className="p-2 rounded-md text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#C83E26] dark:hover:text-[#E65A41] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(pf)}
                            title={t.dashboard.delete}
                            className="p-2 rounded-md text-[#4B5058] dark:text-[#A3A6AE] hover:text-[#B42318] dark:hover:text-[#F06459] hover:bg-[#B42318]/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </StaggerCard>
                ))}
              </StaggerContainer>
            )}
          </div>
        </main>

        <CreatePortfolioModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={(tpl, lang, title) => void handleCreate(tpl, lang, title)}
        />

        <ExportModal portfolio={exportTarget} onClose={() => setExportTarget(null)} />

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteTarget && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_TIMING.modalBackdrop, ease: STUDIO_EASE }}
              onClick={() => setDeleteTarget(null)}
              className="fixed inset-0 z-50 bg-[#141518]/60 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: MOTION_TIMING.modalSurface, ease: STUDIO_EASE }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] p-6 shadow-2xl"
              >
                <h3 className="text-lg font-bold mb-2">{t.dashboard.confirmDeleteTitle}</h3>
                <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] mb-6">
                  {t.dashboard.confirmDeleteBody}
                </p>
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    className="px-4 py-2 rounded-md text-sm font-medium border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                  >
                    {t.dashboard.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmDelete()}
                    className="px-4 py-2 rounded-md text-sm font-semibold bg-[#B42318] text-white hover:opacity-90 cursor-pointer"
                  >
                    {t.dashboard.confirm}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hidden Print Container for Dashboard-triggered PDF export */}
      {exportTarget && (
        <div className="hidden print-only-container">
          <PortfolioRenderer portfolio={exportTarget} viewport="desktop" />
        </div>
      )}
    </PageTransition>
  );
}
