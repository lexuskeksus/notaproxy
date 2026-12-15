import type {
  ConfigTemplateEntry,
  DiagnosticQuestion,
  LoadedTrack,
  ModuleContent,
  RadarCommandEntry,
  RadarErrorEntry,
  TrackMeta,
} from '@/types/content';

const trackMetaFiles = import.meta.glob<TrackMeta>(
  '/content/tracks/*/track.json',
  { eager: true, import: 'default' }
);

const moduleFiles = import.meta.glob<ModuleContent>(
  '/content/tracks/*/modules/*.json',
  { eager: true, import: 'default' }
);

const diagnosticFiles = import.meta.glob<DiagnosticQuestion[]>(
  '/content/tracks/*/diagnostics.json',
  { eager: true, import: 'default' }
);

const radarFiles = import.meta.glob<RadarCommandEntry[]>(
  '/content/radar/commands.json',
  { eager: true, import: 'default' }
);

const errorFiles = import.meta.glob<RadarErrorEntry[]>(
  '/content/radar/errors.json',
  { eager: true, import: 'default' }
);

const templateFiles = import.meta.glob<ConfigTemplateEntry[]>(
  '/content/radar/templates.json',
  { eager: true, import: 'default' }
);

export function loadRadarCommands(): RadarCommandEntry[] {
  return radarFiles['/content/radar/commands.json'] ?? [];
}

export function loadRadarErrors(): RadarErrorEntry[] {
  return errorFiles['/content/radar/errors.json'] ?? [];
}

export function loadConfigTemplates(): ConfigTemplateEntry[] {
  return templateFiles['/content/radar/templates.json'] ?? [];
}

export function loadAllTracks(): LoadedTrack[] {
  const tracks: LoadedTrack[] = [];

  for (const [metaPath, meta] of Object.entries(trackMetaFiles)) {
    const match = metaPath.match(/\/content\/tracks\/([^/]+)\/track\.json$/);
    if (!match) continue;
    const trackDirName = match[1];

    const modules: ModuleContent[] = [];
    for (const fileName of meta.moduleFiles) {
      const fullModulePath = `/content/tracks/${trackDirName}/modules/${fileName}`;
      const mod = moduleFiles[fullModulePath];
      if (mod) {
        modules.push(mod);
      }
    }
    modules.sort((a, b) => a.order - b.order);

    const diagPath = `/content/tracks/${trackDirName}/diagnostics.json`;
    const diagnostics = diagnosticFiles[diagPath] ?? [];

    tracks.push({
      meta,
      modules,
      diagnostics,
    });
  }

  tracks.sort((a, b) => a.meta.order - b.meta.order);
  return tracks;
}
