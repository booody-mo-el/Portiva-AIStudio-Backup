import React, { useEffect, useState } from 'react';
import { Archive, Check, FileCode2, FileJson, Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStudio } from '../../context/StudioContext';
import { PortfolioRecord } from '../../types/portfolio';
import {
  exportPortfolioAsHtml,
  exportPortfolioAsJson,
  exportPortfolioAsPdf,
  exportPortfolioAsZip,
} from '../../utils/exportPortfolio';
import { MOTION_TIMING, STUDIO_EASE } from '../common/MotionPrimitives';

interface ExportModalProps {
  portfolio: PortfolioRecord | null;
  onClose: () => void;
}

export function ExportModal({ portfolio, onClose }: ExportModalProps) {
  const { t } = useStudio();
  const [busyFormat, setBusyFormat] = useState<string | null>(null);
  const [doneFormat, setDoneFormat] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (portfolio) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [portfolio, onClose]);

  const runExport = async (format: 'html' | 'zip' | 'pdf' | 'json') => {
    if (!portfolio) return;
    setBusyFormat(format);
    try {
      if (format === 'html') {
        await exportPortfolioAsHtml(portfolio);
      } else if (format === 'zip') {
        await exportPortfolioAsZip(portfolio);
      } else if (format === 'json') {
        exportPortfolioAsJson(portfolio);
      } else if (format === 'pdf') {
        onClose();
        setTimeout(() => exportPortfolioAsPdf(), 180);
        return;
      }
      setDoneFormat(format);
      setTimeout(() => setDoneFormat(null), 2000);
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <AnimatePresence>
      {portfolio && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_TIMING.modalBackdrop, ease: STUDIO_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#141518]/60 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: MOTION_TIMING.modalSurface, ease: STUDIO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-lg border border-[#E2DFD7] dark:border-[#2C3037] bg-[#FFFFFF] dark:bg-[#191B1F] text-[#141518] dark:text-[#F5F3EE] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-[#E2DFD7] dark:border-[#2C3037] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">{t.exportModal.title}</h2>
                <p className="text-sm text-[#4B5058] dark:text-[#A3A6AE] mt-1">
                  {t.exportModal.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.exportModal.close}
                className="p-2 rounded-md border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 flex flex-col justify-between gap-4 bg-[#FAF8F4] dark:bg-[#111214]">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <Printer className="w-4 h-4 text-[#C83E26] dark:text-[#E65A41]" />
                    <h3 className="font-semibold text-sm">{t.exportModal.pdfTitle}</h3>
                  </div>
                  <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                    {t.exportModal.pdfDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => runExport('pdf')}
                  className="w-full py-2 px-4 rounded-md text-xs font-semibold bg-[#C83E26] text-white hover:bg-[#B0321C] dark:bg-[#E65A41] dark:text-[#111214] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.exportModal.pdfBtn}
                </button>
              </div>

              <div className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 flex flex-col justify-between gap-4 bg-[#FAF8F4] dark:bg-[#111214]">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <FileCode2 className="w-4 h-4 text-[#141518] dark:text-[#F5F3EE]" />
                    <h3 className="font-semibold text-sm">{t.exportModal.htmlTitle}</h3>
                  </div>
                  <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                    {t.exportModal.htmlDesc}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyFormat === 'html'}
                  onClick={() => runExport('html')}
                  className="w-full py-2 px-4 rounded-md text-xs font-semibold bg-[#141518] dark:bg-[#F5F3EE] text-[#FAF8F4] dark:text-[#111214] hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  {doneFormat === 'html' && <Check className="w-3.5 h-3.5" />}
                  {t.exportModal.htmlBtn}
                </button>
              </div>

              <div className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 flex flex-col justify-between gap-4 bg-[#FAF8F4] dark:bg-[#111214]">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <Archive className="w-4 h-4 text-[#4B5058] dark:text-[#A3A6AE]" />
                    <h3 className="font-semibold text-sm">{t.exportModal.zipTitle}</h3>
                  </div>
                  <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                    {t.exportModal.zipDesc}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyFormat === 'zip'}
                  onClick={() => runExport('zip')}
                  className="w-full py-2 px-4 rounded-md text-xs font-semibold bg-[#4B5058] dark:bg-[#22252A] text-white dark:text-[#F5F3EE] hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  {doneFormat === 'zip' && <Check className="w-3.5 h-3.5" />}
                  {busyFormat === 'zip' ? '...' : t.exportModal.zipBtn}
                </button>
              </div>

              <div className="rounded-md border border-[#E2DFD7] dark:border-[#2C3037] p-4 flex flex-col justify-between gap-4 bg-[#FAF8F4] dark:bg-[#111214]">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <FileJson className="w-4 h-4 text-[#4B5058] dark:text-[#A3A6AE]" />
                    <h3 className="font-semibold text-sm">{t.exportModal.jsonTitle}</h3>
                  </div>
                  <p className="text-xs text-[#4B5058] dark:text-[#A3A6AE] leading-relaxed">
                    {t.exportModal.jsonDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => runExport('json')}
                  className="w-full py-2 px-4 rounded-md text-xs font-semibold border border-[#E2DFD7] dark:border-[#2C3037] hover:bg-[#F2EFE9] dark:hover:bg-[#22252A] transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  {doneFormat === 'json' && <Check className="w-3.5 h-3.5" />}
                  {t.exportModal.jsonBtn}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
