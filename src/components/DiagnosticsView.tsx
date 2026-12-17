import { shuffled } from '../utils/learning';
import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardCheck } from 'lucide-react';
import type { Language, LoadedTrack } from '@/types/content';
import { getT } from '@/i18n/translations';

interface DiagnosticsViewProps {
  track: LoadedTrack;
  lang: Language;
  onBackToTrack: () => void;
  onMarkFamiliarModules: (moduleIds: string[]) => void;
}

export const DiagnosticsView: React.FC<DiagnosticsViewProps> = ({
  track,
  lang,
  onBackToTrack,
  onMarkFamiliarModules,
}) => {
  const t = getT(lang);
  const [questions] = useState(() =>
    track.diagnostics.map(q => ({ ...q, options: shuffled(q.options) }))
  );

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctModuleIds, setCorrectModuleIds] = useState<string[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const current = questions[index];

  const handleSelect = (optId: string, isCorrect: boolean) => {
    if (selectedId) return;
    setSelectedId(optId);
    if (isCorrect && current) {
      setCorrectCount((c) => c + 1);
      setCorrectModuleIds((prev) =>
        prev.includes(current.moduleId) ? prev : [...prev, current.moduleId]
      );
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedId(null);
    } else {
      onMarkFamiliarModules(correctModuleIds);
      setDone(true);
    }
  };

  if (!current && !done) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
        <button onClick={onBackToTrack} className="text-sm text-[#0F764A] cursor-pointer">
          {t.backToTrack}
        </button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-emerald-200 p-8 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#0F764A] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{t.diagFinishTitle}</h2>
        <div className="flex justify-center gap-6 text-sm">
          <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500 text-xs">{t.diagScore}</div>
            <div className="text-lg font-bold text-slate-900">
              {correctCount} / {questions.length}
            </div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-[#0F764A] text-xs">{t.diagMarkedFamiliar}</div>
            <div className="text-lg font-bold text-[#0F764A]">
              {correctModuleIds.length}
            </div>
          </div>
        </div>
        <button
          onClick={onBackToTrack}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-6 py-2.5 text-sm transition-colors cursor-pointer"
        >
          {t.diagGoToTrack}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToTrack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {track.meta.title[lang]}
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-emerald-50 text-[#0F764A]">
          <ClipboardCheck className="w-3.5 h-3.5" />
          {t.diagQuestionOf} {index + 1} / {questions.length}
        </span>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{current.question[lang]}</h2>

        {current.code && (
          <pre className="rounded-xl bg-slate-900 text-emerald-300 p-3.5 text-xs sm:text-sm font-mono overflow-x-auto">
            {current.code}
          </pre>
        )}

        <div className="space-y-2.5">
          {current.options.map((opt) => {
            const isSelected = selectedId === opt.id;
            let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100';
            if (selectedId) {
              if (opt.isCorrect) {
                cls = 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-300';
              } else if (isSelected) {
                cls = 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300';
              } else {
                cls = 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500';
              }
            }

            return (
              <button
                key={opt.id}
                disabled={Boolean(selectedId)}
                onClick={() => handleSelect(opt.id, opt.isCorrect)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
              >
                {opt.label[lang]}
              </button>
            );
          })}
        </div>

        {selectedId && (
          <div className="pt-2 space-y-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {current.explanation[lang]}
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-5 py-2 text-sm transition-colors cursor-pointer"
              >
                {index + 1 < questions.length ? t.nextStep : t.diagFinishTitle}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
