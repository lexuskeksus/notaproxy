import type {
  Language,
  LocalizedText,
  ModuleProgressStatus,
  UserProgress,
} from '@/types/content';

const STORAGE_KEY = 'notaproxy_progress_v1';

export function createInitialProgress(language: Language = 'ru'): UserProgress {
  return {
    version: 1,
    language,
    modules: {},
    recentActivity: [],
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress('ru');
    const parsed = JSON.parse(raw) as UserProgress;
    if (parsed && parsed.version === 1 && parsed.modules) {
      return parsed;
    }
    return createInitialProgress('ru');
  } catch {
    return createInitialProgress('ru');
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in restricted environments
  }
}

export function updateModuleStatus(
  progress: UserProgress,
  trackId: string,
  moduleId: string,
  status: ModuleProgressStatus,
  moduleTitle: LocalizedText,
  trackTitle: LocalizedText
): UserProgress {
  const prevTrack = progress.modules[trackId] ?? {};
  const prevStatus = prevTrack[moduleId];

  // Do not downgrade 'completed' to 'familiar'
  const nextStatus: ModuleProgressStatus =
    prevStatus === 'completed' && status === 'familiar' ? 'completed' : status;

  const updatedModules = {
    ...progress.modules,
    [trackId]: {
      ...prevTrack,
      [moduleId]: nextStatus,
    },
  };

  const filteredRecent = progress.recentActivity.filter(
    (item) => !(item.trackId === trackId && item.moduleId === moduleId)
  );

  const nextRecent = [
    {
      trackId,
      moduleId,
      moduleTitle,
      trackTitle,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    },
    ...filteredRecent,
  ].slice(0, 12);

  return {
    ...progress,
    modules: updatedModules,
    recentActivity: nextRecent,
    lastActive: { trackId, moduleId },
  };
}

export function getModuleStatus(
  progress: UserProgress,
  trackId: string,
  moduleId: string
): ModuleProgressStatus {
  return progress.modules[trackId]?.[moduleId] ?? 'not_started';
}

const STATUS_RANK: Record<ModuleProgressStatus, number> = {
  not_started: 0,
  familiar: 1,
  completed: 2,
};

export function mergeProgress(local: UserProgress, cloud: UserProgress): UserProgress {
  const mergedModules: Record<string, Record<string, ModuleProgressStatus>> = {
    ...cloud.modules,
  };

  for (const [trackId, modMap] of Object.entries(local.modules)) {
    const existing = mergedModules[trackId] ?? {};
    const nextTrack: Record<string, ModuleProgressStatus> = { ...existing };
    for (const [modId, st] of Object.entries(modMap)) {
      const prevSt = nextTrack[modId] ?? 'not_started';
      nextTrack[modId] = STATUS_RANK[st] > STATUS_RANK[prevSt] ? st : prevSt;
    }
    mergedModules[trackId] = nextTrack;
  }

  const recentMap = new Map<string, UserProgress['recentActivity'][number]>();
  for (const item of [...local.recentActivity, ...cloud.recentActivity]) {
    const key = `${item.trackId}:${item.moduleId}`;
    const prev = recentMap.get(key);
    if (!prev || item.updatedAt > prev.updatedAt) {
      recentMap.set(key, item);
    }
  }

  const recentActivity = Array.from(recentMap.values())
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, 12);

  return {
    version: 1,
    language: local.language ?? cloud.language ?? 'ru',
    theme: local.theme ?? cloud.theme ?? 'light',
    modules: mergedModules,
    recentActivity,
    lastActive: local.lastActive ?? cloud.lastActive,
  };
}
