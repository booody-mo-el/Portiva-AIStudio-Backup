import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStudio } from '../../context/StudioContext';
import { TEMPLATE_CATALOG } from '../../data/templates';
import { PortfolioLanguage, TemplateId } from '../../types/portfolio';
import { STUDIO_EASE } from '../common/MotionPrimitives';

interface CreatePortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (template: TemplateId, language: PortfolioLanguage, title: string) => void;
}

export function CreatePortfolioModal({ open, onClose, onCreate }: CreatePortfolioModalProps) {
  const { t, language: uiLang } = useStudio();
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('developer');
  const [portfolioLang, setPortfolioLang] = useState<PortfolioLanguage>(uiLang);
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (open) {
      setPortfolioLang(uiLang);
      setTitle('');
    }
  }, [open, uiLang]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(selectedTemplate, portfolioLang, title.trim());
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0B1220]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: STUDIO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] text-[#0B1220] dark:text-[#F8FAFC] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">{t.dashboard.modalTitle}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {t.dashboard.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {t.dashboard.portfolioNameLabel}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.dashboard.portfolioNamePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1220] text-sm focus:outline-none focus:ring-2 focus:ring-[#8366F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {t.dashboard.languageLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setPortfolioLang('en')}
                      className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portfolioLang === 'en'
                          ? 'bg-white dark:bg-[#111A2E] text-[#0B1220] dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      English (LTR)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPortfolioLang('ar')}
                      className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portfolioLang === 'ar'
                          ? 'bg-white dark:bg-[#111A2E] text-[#0B1220] dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      العربية (RTL)
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pe-1">
                {TEMPLATE_CATALOG.map((tpl) => {
                  const active = selectedTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplate(tpl.id)}
                      className={`text-start rounded-xl border p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                        active
                          ? 'border-[#8366F2] bg-[#8366F2]/8 dark:bg-[#8366F2]/15'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-sm">
                            {uiLang === 'ar' ? tpl.nameAr : tpl.name}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#8366F2] shrink-0" />}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                          {uiLang === 'ar' ? tpl.audienceAr : tpl.audience}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {uiLang === 'ar' ? tpl.descriptionAr : tpl.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <span
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: tpl.defaultAccent }}
                        />
                        <span
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: tpl.defaultSecondary }}
                        />
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tpl.defaultThemeMode === 'dark' ? 'Dark' : 'Light'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.dashboard.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#8366F2] text-white hover:bg-[#7152EC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.dashboard.createAction}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
