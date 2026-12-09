import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Edit3, Globe, Moon, Sun } from 'lucide-react';
import { PageTransition } from '../components/common/MotionPrimitives';
import { ExportModal } from '../components/modals/ExportModal';
import { PortfolioRenderer } from '../components/templates/PortfolioRenderer';
import { useStudio } from '../context/StudioContext';
import { getPortfolio, savePortfolio } from '../db/portfolioDb';
import { PortfolioRecord } from '../types/portfolio';

export function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useStudio();
  const [portfolio, setPortfolio] = useState<PortfolioRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!id) return;
      const found = await getPortfolio(id);
      if (active) {
        setPortfolio(found || null);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const togglePortfolioTheme = async () => {
    if (!portfolio) return;
    const updated: PortfolioRecord = {
      ...portfolio,
      customization: {
        ...portfolio.customization,
        themeMode: portfolio.customization.themeMode === 'dark' ? 'light' : 'dark',
      },
    };
    setPortfolio(updated);
    await savePortfolio(updated);
  };

  const togglePortfolioLang = async () => {
    if (!portfolio) return;
    const updated: PortfolioRecord = {
      ...portfolio,
      language: portfolio.language === 'en' ? 'ar' : 'en',
    };
    setPortfolio(updated);
    await savePortfolio(updated);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220] text-sm text-slate-500">
        Loading preview...
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F8FAFC] p-6">
        <p className="text-base font-semibold">Portfolio not found in local storage.</p>
        <Link
          to="/dashboard"
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#8366F2] text-white"
        >
          {t.editor.backToDashboard}
        </Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        {/* Compact Studio Preview Bar */}
        <div className="no-print sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur-md px-5 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={`/editor/${portfolio.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0B1220] dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              {t.dashboard.edit}
            </Link>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
              {portfolio.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void togglePortfolioTheme()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0B1220] dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {portfolio.customization.themeMode === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-[#32B5FF]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#8366F2]" />
              )}
              {portfolio.customization.themeMode === 'dark' ? 'Light' : 'Dark'}
            </button>

            <button
              type="button"
              onClick={() => void togglePortfolioLang()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0B1220] dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#477BFF]" />
              {portfolio.language === 'en' ? 'AR' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#8366F2] text-white text-xs font-semibold hover:bg-[#7152EC] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {t.editor.exportBtn}
            </button>

            <Link
              to={`/editor/${portfolio.id}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-xs font-semibold whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {t.dashboard.edit}
            </Link>
          </div>
        </div>

        <div className="flex-1 print-only-container">
          <PortfolioRenderer portfolio={portfolio} viewport="desktop" />
        </div>

        <ExportModal
          portfolio={exportOpen ? portfolio : null}
          onClose={() => setExportOpen(false)}
        />
      </div>
    </PageTransition>
  );
}
