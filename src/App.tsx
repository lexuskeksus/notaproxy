import { recordStep, type Checkpoint } from './utils/learning';
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Cloud, Download, Github, Info, Lock, LogOut, Moon, Radar, RotateCcw, Sun, Terminal, Upload } from 'lucide-react';
import type { Language, UserProgress } from '@/types/content';
import { getT } from '@/i18n/translations';
import { loadAllTracks, loadConfigTemplates, loadRadarCommands, loadRadarErrors } from '@/utils/contentLoader';
import {
  createInitialProgress,
  loadProgress,
  mergeProgress,
  saveProgress,
  updateModuleStatus,
} from '@/utils/storage';
import { Dashboard } from '@/components/Dashboard';

const TrackView = lazy(() =>
  import('@/components/TrackView').then((m) => ({ default: m.TrackView }))
);
const ModuleTrainer = lazy(() =>
  import('@/components/ModuleTrainer').then((m) => ({ default: m.ModuleTrainer }))
);
const DiagnosticsView = lazy(() =>
  import('@/components/DiagnosticsView').then((m) => ({ default: m.DiagnosticsView }))
);
const CommandRadar = lazy(() =>
  import('@/components/CommandRadar').then((m) => ({ default: m.CommandRadar }))
);
const AboutPage = lazy(() =>
  import('@/components/AboutPage').then((m) => ({ default: m.AboutPage }))
);

type ViewState =
  | { name: 'dashboard' }
  | { name: 'track'; trackId: string }
  | { name: 'trainer'; trackId: string; moduleId: string }
  | { name: 'diagnostics'; trackId: string }
  | { name: 'radar' }
  | { name: 'about' };

interface AuthUser {
  id: string;
  login: string;
  avatarUrl: string;
}

export const App: React.FC = () => {
  const tracks = useMemo(() => loadAllTracks(), []);
  const radarCommands = useMemo(() => loadRadarCommands(), []);
  const radarErrors = useMemo(() => loadRadarErrors(), []);
  const configTemplates = useMemo(() => loadConfigTemplates(), []);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [view, setView] = useState<ViewState>({ name: 'dashboard' });
  const [oauthEnabled, setOauthEnabled] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [localSaved, setLocalSaved] = useState(false);
  const [sync, setSync] = useState<'pending' | 'failed' | 'saved'>('pending');
  const writes = useRef(Promise.resolve());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const lang: Language = progress.language ?? 'ru';
  const theme = progress.theme ?? 'light';
  const t = getT(lang);

  useEffect(() => {
    setLocalSaved(saveProgress(progress));
  }, [progress]);

  // Check GitHub OAuth session on mount
  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!active || !data) return;
        setOauthEnabled(Boolean(data.enabled));
        if (data.user) {
          setAuthUser(data.user);
          try {
            const pResp = await fetch('/api/progress');
            if (!pResp.ok) throw new Error('Cloud read failed');
            const { progress: remote } = await pResp.json();
            if (!active) return;
            if (remote !== null) {
              if (remote?.version !== 1 || !remote.modules || !Array.isArray(remote.recentActivity)) {
                throw new Error('Invalid cloud progress');
              }
              setProgress(local => mergeProgress(local, remote));
            }
            setCloudReady(true);
          } catch {
            // Never overwrite the server with a local snapshot after a failed read.
            if (active) setSync('failed');
          }
        }
      })
      .catch(() => {
        // Running static-only without API backend
      });
    return () => {
      active = false;
    };
  }, []);

  // Debounced cloud sync when logged in
  useEffect(() => {
    if (!authUser || !cloudReady) return;
    let active = true;
    setSync('pending');
    const timer = setTimeout(() => {
      // Serialize writes so that an older snapshot cannot arrive last.
      writes.current = writes.current.then(async () => {
        if (!active) return;
        try {
          const response = await fetch('/api/progress', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(progress),
          });
          if (active) setSync(response.ok ? 'saved' : 'failed');
        } catch {
          if (active) setSync('failed');
        }
      });
    }, 600);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [progress, authUser, cloudReady]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthUser(null);
    setCloudReady(false);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  const setLanguage = (nextLang: Language) => {
    setProgress((prev) => ({ ...prev, language: nextLang }));
  };

  const toggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      theme: (prev.theme ?? 'light') === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleOpenTrainer = (trackId: string, moduleId?: string) => {
    const track = tracks.find((tr) => tr.meta.id === trackId);
    if (!track || track.modules.length === 0) {
      setView({ name: 'track', trackId });
      return;
    }
    const targetModuleId = moduleId ?? track.modules[0].id;
    setView({ name: 'trainer', trackId, moduleId: targetModuleId });
  };

  const handleCompleteModule = (trackId: string, moduleId: string) => {
    const track = tracks.find((tr) => tr.meta.id === trackId);
    const mod = track?.modules.find((m) => m.id === moduleId);
    if (!track || !mod) return;

    setProgress((prev) =>
      updateModuleStatus(
        prev,
        trackId,
        moduleId,
        'completed',
        mod.title,
        track.meta.title
      )
    );
  };

  const handleMarkFamiliarModules = (trackId: string, moduleIds: string[]) => {
    const track = tracks.find((tr) => tr.meta.id === trackId);
    if (!track) return;

    setProgress((prev) => {
      let next = prev;
      for (const modId of moduleIds) {
        const mod = track.modules.find((m) => m.id === modId);
        if (mod) {
          next = updateModuleStatus(
            next,
            trackId,
            modId,
            'familiar',
            mod.title,
            track.meta.title
          );
        }
      }
      return next;
    });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notaproxy-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as UserProgress;
        if (parsed && parsed.version === 1 && parsed.modules) {
          setProgress(parsed);
          alert(t.importSuccess);
        } else {
          alert(t.importError);
        }
      } catch {
        alert(t.importError);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm(t.resetConfirm)) {
      setProgress(createInitialProgress(lang));
      setView({ name: 'dashboard' });
    }
  };

  const activeTrack =
    view.name !== 'dashboard' && view.name !== 'radar' && view.name !== 'about'
      ? tracks.find((tr) => tr.meta.id === view.trackId)
      : undefined;

  const trainerTrack = view.name === 'trainer' ? view.trackId : '';
  const trainerModule = view.name === 'trainer' ? view.moduleId : '';
  const saveStep = React.useCallback((point: Checkpoint) => {
    setProgress(prev => recordStep(prev, trainerTrack, trainerModule, point));
  }, [trainerTrack, trainerModule]);

  const activeModule =
    view.name === 'trainer' && activeTrack
      ? activeTrack.modules.find((m) => m.id === view.moduleId)
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            onClick={() => setView({ name: 'dashboard' })}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0F764A] text-white flex items-center justify-center shadow-xs">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none">
                NotAProxy
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t.brandSubtitle}</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView({ name: 'about' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                view.name === 'about'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#0F764A] dark:text-emerald-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Info className="w-3.5 h-3.5 text-[#0F764A] dark:text-emerald-400" />
              <span className="hidden sm:inline">{t.aboutNav}</span>
            </button>

            <button
              onClick={() => setView({ name: 'radar' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                view.name === 'radar'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#0F764A] dark:text-emerald-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Radar className="w-3.5 h-3.5 text-[#0F764A] dark:text-emerald-400" />
              <span className="hidden sm:inline">{t.radarNav}</span>
            </button>

            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Language Switcher */}
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/70 dark:border-slate-700">
              <button
                onClick={() => setLanguage('ru')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  lang === 'ru'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                RU
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={handleExport}
              title={t.exportProgress}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title={t.importProgress}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              onClick={handleReset}
              title={t.resetProgress}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {oauthEnabled && !authUser && (
              <a
                href="/api/auth/github"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-xs font-medium transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.signInGitHub}</span>
              </a>
            )}

            {authUser && (
              <div className="inline-flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {authUser.avatarUrl && (
                  <img
                    src={authUser.avatarUrl}
                    alt={authUser.login}
                    className="w-5 h-5 rounded-full"
                  />
                )}
                <span className="hidden md:inline text-xs font-medium text-slate-700 dark:text-slate-200">
                  @{authUser.login}
                </span>
                <button
                  onClick={handleLogout}
                  title={t.signOut}
                  className="p-1 rounded text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-7">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-slate-400">Loading...</div>
          }
        >
          {view.name === 'dashboard' && (
          <Dashboard
            tracks={tracks}
            progress={progress}
            lang={lang}
            onSelectTrack={(trackId) => setView({ name: 'track', trackId })}
            onOpenTrainer={handleOpenTrainer}
            onOpenDiagnostics={(trackId) => setView({ name: 'diagnostics', trackId })}
            onOpenAbout={() => setView({ name: 'about' })}
          />
        )}

        {view.name === 'track' && (
          <TrackView
            tracks={tracks}
            selectedTrackId={view.trackId}
            progress={progress}
            lang={lang}
            onSelectTrack={(trackId) => setView({ name: 'track', trackId })}
            onBackDashboard={() => setView({ name: 'dashboard' })}
            onOpenModule={(trackId, moduleId) =>
              setView({ name: 'trainer', trackId, moduleId })
            }
            onOpenDiagnostics={(trackId) => setView({ name: 'diagnostics', trackId })}
          />
        )}

        {view.name === 'trainer' && activeTrack && activeModule && (
          <ModuleTrainer
            key={trainerTrack + ':' + trainerModule}
            checkpoint={progress.checkpoints?.[trainerTrack + ':' + trainerModule]}
            onSave={saveStep}
            track={activeTrack}
            module={activeModule}
            lang={lang}
            onBackToTrack={() => setView({ name: 'track', trackId: activeTrack.meta.id })}
            onCompleteModule={() =>
              handleCompleteModule(activeTrack.meta.id, activeModule.id)
            }
            nextModule={
              activeTrack.modules[
                activeTrack.modules.findIndex((m) => m.id === activeModule.id) + 1
              ]
            }
            onOpenNextModule={(moduleId) =>
              setView({ name: 'trainer', trackId: activeTrack.meta.id, moduleId })
            }
          />
        )}

        {view.name === 'diagnostics' && activeTrack && (
          <DiagnosticsView
            track={activeTrack}
            lang={lang}
            onBackToTrack={() => setView({ name: 'track', trackId: activeTrack.meta.id })}
            onMarkFamiliarModules={(ids) =>
              handleMarkFamiliarModules(activeTrack.meta.id, ids)
            }
          />
        )}

        {view.name === 'radar' && (
          <CommandRadar
            commands={radarCommands}
            errors={radarErrors}
            templates={configTemplates}
            lang={lang}
            onBackDashboard={() => setView({ name: 'dashboard' })}
          />
        )}

        {view.name === 'about' && (
          <AboutPage
            lang={lang}
            onBackDashboard={() => setView({ name: 'dashboard' })}
          />
        )}
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 flex items-center justify-between text-xs text-slate-400">
        <div className="inline-flex items-center gap-1.5">
          <Cloud className="w-3.5 h-3.5" />
          {localSaved ? (lang === 'ru' ? 'Сохранено на устройстве' : 'Saved locally')
            : (lang === 'ru' ? 'Не удалось сохранить на устройстве' : 'Local save failed')}
        </div>
        <div className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          {!authUser ? t.localAccessOnly :
            sync === 'failed' ? (lang === 'ru' ? 'Ошибка синхронизации' : 'Cloud sync failed') :
            sync === 'pending' ? (lang === 'ru' ? 'Синхронизация…' : 'Syncing…') :
            t.syncedWithGitHub + ' (@' + authUser.login + ')'}
        </div>
      </footer>
    </div>
  );
};

export default App;
