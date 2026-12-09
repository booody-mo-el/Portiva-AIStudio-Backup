import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStudio } from '../../context/StudioContext';
import { TEMPLATE_CATALOG } from '../../data/templates';
import { PortfolioLanguage, TemplateId } from '../../types/portfolio';
import { MOTION_TIMING, STUDIO_EASE } from '../common/MotionPrimitives';

interface CreatePortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (template: TemplateId, language: PortfolioLanguage, title: string) => void;
}

export function CreatePortfolioModal({ open, onClose, onCreate }: CreatePortfolioModalProps) {
  const { t, language: uiLang } = useStudio();
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('designer');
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
          transition={{ duration: MOTION_TIMING.modalBackdrop, ease: STUDIO_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#141518]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: MOTION_TIMING.modalSurface, ease: STUDIO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] text-[#141518] dark:text-[#F5F3EE] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-[#E2DFD7] dark:border-[#2C3037] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">{t.dashboard.modalTitle}</h2>
                <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] mt-1">
                  {t.dashboard.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4B5058] dark:text-[#A3A6AE] mb-2">
                    {t.dashboard.portfolioNameLabel}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.dashboard.portfolioNamePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FAF8F4] dark:bg-[#111214] text-sm focus:outline-none focus:ring-2 focus:ring-[#C83E26] dark:focus:ring-[#E65A41]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4B5058] dark:text-[#A3A6AE] mb-2">
                    {t.dashboard.languageLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-[#F2EFE9] dark:bg-[#22252A]">
                    <button
                      type="button"
                      onClick={() => setPortfolioLang('en')}
                      className={`py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portfolioLang === 'en'
                          ? 'bg-[#FFFFFF] dark:bg-[#191B1F] text-[#141518] dark:text-[#F5F3EE]'
                          : 'text-[#4B5058] dark:text-[#A3A6AE]'
                      }`}
                    >
                      English (LTR)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPortfolioLang('ar')}
                      className={`py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        portfolioLang === 'ar'
                          ? 'bg-[#FFFFFF] dark:bg-[#191B1F] text-[#141518] dark:text-[#F5F3EE]'
                          : 'text-[#4B5058] dark:text-[#A3A6AE]'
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
                      className={`text-start rounded-md border p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26] cursor-pointer flex flex-col justify-between gap-3 ${
                        active
                          ? 'border-[#C83E26] dark:border-[#E65A41] bg-[#F2EFE9] dark:bg-[#22252A]'
                          : 'border-[#E2DFD7] dark:border-[#2C3037] hover:border-[#4B5058]/60 dark:hover:border-[#A3A6AE]/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-sm">
                            {uiLang === 'ar' ? tpl.nameAr : tpl.name}
                          </span>
                          {active && (
                            <Check className="w-4 h-4 text-[#C83E26] dark:text-[#E65A41] shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-[#4B5058] dark:text-[#A3A6AE] mb-2">
                          {uiLang === 'ar' ? tpl.audienceAr : tpl.audience}
                        </div>
                        <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                          {uiLang === 'ar' ? tpl.descriptionAr : tpl.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#E2DFD7] dark:border-[#2C3037]">
                        <span
                          className="w-3 h-3 rounded-xs"
                          style={{ backgroundColor: tpl.defaultAccent }}
                        />
                        <span
                          className="w-3 h-3 rounded-xs"
                          style={{ backgroundColor: tpl.defaultSecondary }}
                        />
                        <span className="text-[11px] font-mono text-[#4B5058] dark:text-[#A3A6AE]">
                          {tpl.defaultThemeMode === 'dark' ? 'Dark' : 'Light'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2DFD7] dark:border-[#2C3037]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md text-sm font-medium border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] cursor-pointer"
                >
                  {t.dashboard.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md text-sm font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] dark:hover:bg-[#D44B33] hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E26] transition-all duration-150 cursor-pointer whitespace-nowrap"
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
