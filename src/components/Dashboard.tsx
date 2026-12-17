import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Play, ShieldAlert, Terminal } from 'lucide-react';
import type { Language, LoadedTrack, UserProgress } from '@/types/content';
import { getT } from '@/i18n/translations';
import { getModuleStatus } from '@/utils/storage';
import { TrackIcon } from './TrackIcon';

interface DashboardProps {
  tracks: LoadedTrack[];
  progress: UserProgress;
  lang: Language;
  onSelectTrack: (trackId: string) => void;
  onOpenTrainer: (trackId: string, moduleId?: string) => void;
  onOpenDiagnostics: (trackId: string) => void;
  onOpenAbout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  tracks,
  progress,
  lang,
  onSelectTrack,
  onOpenTrainer,
  onOpenDiagnostics,
  onOpenAbout,
}) => {
  const t = getT(lang);

  const activeTracks = tracks.filter((tr) => tr.meta.status === 'active');
  const heroTrack =
    activeTracks.find((tr) => tr.meta.id === progress.lastActive?.trackId) ??
    activeTracks[0];

  const heroModule = heroTrack
    ? heroTrack.modules.find((m) => m.id === progress.lastActive?.moduleId) ??
      heroTrack.modules.find(
        (m) => getModuleStatus(progress, heroTrack.meta.id, m.id) === 'not_started'
      ) ??
      heroTrack.modules[0]
    : undefined;

  const hasStartedHero = heroTrack && heroModule && progress.checkpoints?.[heroTrack.meta.id + ":" + heroModule.id] ? true : heroTrack
    ? heroTrack.modules.some(
        (m) => getModuleStatus(progress, heroTrack.meta.id, m.id) !== 'not_started'
      )
    : false;

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US', {
        day: 'numeric',
        month: 'short',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      {heroTrack && (
        <section className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-[#E6F4EA] shadow-sm">
          <div
            className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-90 sm:opacity-100"
            style={{ backgroundImage: "url('/assets/hero-banner.jpg')" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #E8F5EC 0%, #E8F5EC 42%, rgba(232,245,236,0.85) 60%, rgba(232,245,236,0.15) 100%)',
            }}
          />
          <div className="relative z-10 max-w-xl p-6 sm:p-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#0F764A] uppercase mb-2">
              <Play className="w-3 h-3 fill-current" />
              {hasStartedHero ? t.continueLearning : t.startLearning}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {t.trainerBtn} {heroTrack.meta.title[lang]}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 mb-5 leading-relaxed">
              {heroModule ? heroModule.summary[lang] : heroTrack.meta.description[lang]}
            </p>
            <button
              onClick={() => onOpenTrainer(heroTrack.meta.id, heroModule?.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-5 py-2.5 text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Terminal className="w-4 h-4" />
              {t.openTrainer}
            </button>
          </div>
        </section>
      )}

      {/* Mission Banner */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-5 py-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0F764A] dark:text-emerald-400">
              {t.missionBadge}
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.missionTitle}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
              {t.missionDesc}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenAbout}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#0F764A] dark:text-emerald-400 hover:text-[#0B5D3A] shrink-0 cursor-pointer"
        >
          {t.missionLearnMore}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* My Tracks */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t.myTracks}</h2>
          {activeTracks[0] && (
            <button
              onClick={() => onSelectTrack(activeTracks[0].meta.id)}
              className="text-sm font-medium text-[#0F764A] dark:text-emerald-400 hover:text-[#0B5D3A] transition-colors cursor-pointer"
            >
              {t.allPrograms}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tracks.map(({ meta, modules }) => {
            const total = modules.length;
            const doneCount = modules.filter(
              (m) => getModuleStatus(progress, meta.id, m.id) !== 'not_started'
            ).length;
            const isComingSoon = meta.status === 'coming_soon';

            let statusLabel: string = t.statusNotStarted;
            let statusClass = 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
            if (isComingSoon) {
              statusLabel = t.statusComingSoon;
              statusClass = 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300';
            } else if (doneCount === total && total > 0) {
              statusLabel = t.statusCompleted;
              statusClass = 'bg-emerald-50 dark:bg-emerald-950/50 text-[#0F764A] dark:text-emerald-400';
            } else if (doneCount > 0) {
              statusLabel = t.statusInProgress;
              statusClass = 'bg-emerald-50 dark:bg-emerald-950/50 text-[#0F764A] dark:text-emerald-400';
            }

            return (
              <button
                key={meta.id}
                onClick={() => onSelectTrack(meta.id)}
                className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-md hover:border-emerald-200 dark:hover:border-emerald-700 transition-all flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <TrackIcon name={meta.icon} />
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusClass}`}
                    >
                      {statusLabel}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0F764A] dark:group-hover:text-emerald-400 transition-colors">
                    {meta.title[lang]}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.subtitle[lang]}</p>
                </div>

                <div className="mt-5">
                  {isComingSoon ? (
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800" />
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(total, 12)}, minmax(0, 1fr))` }}>
                        {modules.slice(0, 12).map((mod) => {
                          const st = getModuleStatus(progress, meta.id, mod.id);
                          return (
                            <div
                              key={mod.id}
                              className={`h-1.5 rounded-full ${
                                st !== 'not_started' ? 'bg-[#16A34A]' : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {doneCount} {t.topicsOf} {total} {t.topicsWord}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Grid: Recent Activity + Diagnostics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.recentLessons}</h2>
          </div>

          {progress.recentActivity.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noRecentLessons}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {progress.recentActivity.slice(0, 4).map((item) => (
                <button
                  key={`${item.trackId}-${item.moduleId}`}
                  onClick={() => onOpenTrainer(item.trackId, item.moduleId)}
                  className="w-full py-3 flex items-center justify-between hover:bg-slate-50/70 dark:hover:bg-slate-800/60 rounded-xl px-2 -mx-2 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#0F764A] dark:text-emerald-400 flex items-center justify-center shrink-0">
                      {item.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <BookOpen className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.moduleTitle[lang]}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.trackTitle[lang]} ·{' '}
                        {item.status === 'completed' ? t.statusCompleted : t.statusFamiliar}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 ml-3">
                    {formatDate(item.updatedAt)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-center justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.diagnosticsTitle}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{t.diagnosticsDesc}</p>
            {heroTrack && (
              <button
                onClick={() => onOpenDiagnostics(heroTrack.meta.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-medium px-4 py-2 text-sm transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-[#0F764A] dark:text-emerald-400" />
                {t.takeDiagnostics}
              </button>
            )}
          </div>
          <img
            src="/assets/diagnostics-icon.jpg"
            alt={t.diagnosticsTitle}
            className="w-24 h-24 sm:w-28 sm:h-28 object-contain shrink-0 rounded-xl"
          />
        </div>
      </section>
    </div>
  );
};
