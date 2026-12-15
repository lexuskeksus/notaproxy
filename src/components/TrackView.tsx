import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ClipboardCheck, Terminal } from 'lucide-react';
import type { Language, LoadedTrack, UserProgress } from '@/types/content';
import { getT } from '@/i18n/translations';
import { getModuleStatus } from '@/utils/storage';
import { TrackIcon } from './TrackIcon';

interface TrackViewProps {
  tracks: LoadedTrack[];
  selectedTrackId: string;
  progress: UserProgress;
  lang: Language;
  onSelectTrack: (trackId: string) => void;
  onBackDashboard: () => void;
  onOpenModule: (trackId: string, moduleId: string) => void;
  onOpenDiagnostics: (trackId: string) => void;
}

export const TrackView: React.FC<TrackViewProps> = ({
  tracks,
  selectedTrackId,
  progress,
  lang,
  onSelectTrack,
  onBackDashboard,
  onOpenModule,
  onOpenDiagnostics,
}) => {
  const t = getT(lang);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  const currentTrack = tracks.find((tr) => tr.meta.id === selectedTrackId) ?? tracks[0];
  if (!currentTrack) return null;

  const { meta, modules, diagnostics } = currentTrack;
  const total = modules.length;
  const doneModules = modules.filter(
    (m) => getModuleStatus(progress, meta.id, m.id) !== 'not_started'
  );
  const doneCount = doneModules.length;

  const workedCommands = Array.from(
    new Set(doneModules.flatMap((m) => m.commandsCovered))
  ).slice(0, 8);

  const firstUnfinished =
    modules.find((m) => getModuleStatus(progress, meta.id, m.id) === 'not_started') ??
    modules[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t.programsTitle}
        </h1>
        <button
          onClick={onBackDashboard}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F764A] dark:text-emerald-400 hover:text-[#0B5D3A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.allTracks}
        </button>
      </div>

      {/* Track Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tracks.map((tr) => {
          const isActive = tr.meta.id === meta.id;
          return (
            <button
              key={tr.meta.id}
              onClick={() => onSelectTrack(tr.meta.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#0F764A] dark:text-emerald-400 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tr.meta.accentColor }} />
              {tr.meta.title[lang]}
              {tr.meta.status === 'coming_soon' && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
                  {t.statusComingSoon}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {meta.status === 'coming_soon' ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-8 text-center space-y-3 shadow-xs">
          <div className="flex justify-center">
            <TrackIcon name={meta.icon} className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900">{meta.title[lang]}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{t.comingSoonMessage}</p>
        </div>
      ) : (
        <>
          {/* Summary Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <TrackIcon name={meta.icon} />
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{meta.title[lang]}</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{meta.subtitle[lang]}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {firstUnfinished && (
                  <button
                    onClick={() => onOpenModule(meta.id, firstUnfinished.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-medium px-4 py-2 text-sm transition-colors cursor-pointer"
                  >
                    <Terminal className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                    {t.trainerBtn} {meta.title[lang]}
                  </button>
                )}
                {diagnostics.length > 0 && (
                  <button
                    onClick={() => onOpenDiagnostics(meta.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-4 py-2 text-sm transition-colors cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    {t.diagnosticsTitle}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className="flex-1 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
              >
                {modules.map((mod) => {
                  const st = getModuleStatus(progress, meta.id, mod.id);
                  return (
                    <div
                      key={mod.id}
                      className={`h-2 rounded-full transition-colors ${
                        st !== 'not_started' ? 'bg-[#16A34A]' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                {t.familiarOrDone} {doneCount} {t.topicsOf} {total} {t.topicsWord}
              </span>
            </div>

            {workedCommands.length > 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                {t.workedWithPrefix}{' '}
                <span className="font-mono text-slate-700">{workedCommands.join(', ')}</span>.{' '}
                {t.workedWithSuffix}
              </p>
            ) : (
              <p className="text-xs text-slate-500">{meta.description[lang]}</p>
            )}
          </div>

          {/* Modules List */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
            {modules.map((mod, idx) => {
              const st = getModuleStatus(progress, meta.id, mod.id);
              const isExpanded = expandedModuleId === mod.id;

              let badgeLabel: string = t.statusNotStarted;
              let badgeClass = 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
              if (st === 'completed') {
                badgeLabel = t.statusCompleted;
                badgeClass = 'bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400';
              } else if (st === 'familiar') {
                badgeLabel = t.statusFamiliar;
                badgeClass = 'bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400';
              }

              return (
                <div key={mod.id} className="transition-colors">
                  <button
                    onClick={() => setExpandedModuleId(isExpanded ? null : mod.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center shrink-0 ${
                          st !== 'not_started'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {mod.title[lang]}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${badgeClass}`}>
                        {badgeLabel}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-3 pl-15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
                      <div className="space-y-1.5">
                        <p className="text-sm text-slate-600 dark:text-slate-300">{mod.summary[lang]}</p>
                        {mod.commandsCovered.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {mod.commandsCovered.map((cmd) => (
                              <code
                                key={cmd}
                                className="text-[11px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                              >
                                {cmd}
                              </code>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => onOpenModule(meta.id, mod.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-4 py-2 text-sm shrink-0 transition-colors cursor-pointer"
                      >
                        <Terminal className="w-4 h-4" />
                        {t.openTrainer}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
