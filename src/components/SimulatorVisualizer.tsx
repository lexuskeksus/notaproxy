import React from 'react';
import {
  Box,
  Container,
  FileCode,
  Folder,
  GitBranch,
  GitCommit,
  Globe,
  HardDrive,
  Server,
} from 'lucide-react';
import type { Language, SimulatorState } from '@/types/content';
import { getT } from '@/i18n/translations';

interface SimulatorVisualizerProps {
  state: SimulatorState;
  lang: Language;
}

export const SimulatorVisualizer: React.FC<SimulatorVisualizerProps> = ({ state, lang }) => {
  const t = getT(lang);

  if (state.kind === 'git') {
    const fileBadge = (status: string) => {
      switch (status) {
        case 'staged':
          return 'bg-emerald-100 dark:bg-emerald-950/70 text-[#0F764A] dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
        case 'modified':
          return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
        case 'untracked':
          return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
        default:
          return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
      }
    };

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.visualStateTitle}
          </span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200">
            <GitBranch className="w-3.5 h-3.5 text-[#F05032]" />
            {t.branchLabel}: <strong className="text-[#0F764A] dark:text-emerald-400">{state.branch}</strong>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.commitsLabel}</div>
          {state.commits.length === 0 ? (
            <div className="text-xs text-slate-400 dark:text-slate-500 italic">No commits yet</div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {state.commits.map((c, idx) => (
                <React.Fragment key={c.id}>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs shadow-2xs">
                    <GitCommit className="w-3.5 h-3.5 text-[#0F764A] dark:text-emerald-400" />
                    <span className="font-mono text-slate-500 dark:text-slate-400">{c.id}</span>
                    <span className="text-slate-800 dark:text-slate-100 font-medium">{c.message}</span>
                  </div>
                  {idx < state.commits.length - 1 && (
                    <span className="text-slate-300 dark:text-slate-600 font-mono">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.workingTreeLabel}</span>
            {typeof state.stashed === 'number' && state.stashed > 0 && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                stash: {state.stashed}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {state.workingTree.map((file) => (
              <div
                key={file.name}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${fileBadge(
                  file.status
                )}`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{file.name}</span>
                <span className="text-[10px] uppercase opacity-75">[{file.status}]</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state.kind === 'linux') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.visualStateTitle}
          </span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200">
            <Folder className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            {t.cwdLabel}: <strong className="text-[#0F764A] dark:text-emerald-400">{state.cwd}</strong>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.filesLabel}</div>
          <div className="flex flex-wrap gap-2">
            {state.files.map((f) => (
              <div
                key={f.name}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200"
              >
                <span className="text-slate-400 dark:text-slate-500">{f.perms}</span>
                <span className="font-semibold">{f.name}</span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">{f.size}</span>
              </div>
            ))}
          </div>
        </div>

        {state.services && state.services.length > 0 && (
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.servicesLabel}</div>
            <div className="flex flex-wrap gap-2">
              {state.services.map((s) => (
                <div
                  key={s.name}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${
                    s.status === 'active'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-[#0F764A] dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  <span>{s.name}</span>
                  <span className="text-[10px] uppercase font-semibold">[{s.status}]</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (state.kind === 'network') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.visualStateTitle}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {t.hostLabel}: <strong>{state.host}</strong>
            </div>
            {state.dnsRecord && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300">
                {t.dnsLabel}: <strong className="text-[#0F764A] dark:text-emerald-400">{state.dnsRecord}</strong>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.portsLabel}</div>
          <div className="flex flex-wrap gap-2">
            {state.ports.map((p) => (
              <div
                key={p.port}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                  p.state === 'open'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-[#0F764A] dark:text-emerald-300'
                    : p.state === 'filtered'
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="font-bold">:{p.port}</span>
                <span>{p.service}</span>
                <span className="text-[10px] uppercase font-semibold">[{p.state}]</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {t.visualStateTitle}
      </div>

      <div>
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.imagesLabel}</div>
        {state.images.length === 0 ? (
          <div className="text-xs text-slate-400 dark:text-slate-500 italic">No local images</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.images.map((img) => (
              <div
                key={`${img.name}:${img.tag}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-xs font-mono text-slate-800 dark:text-slate-200"
              >
                <Box className="w-3.5 h-3.5 text-[#2496ED]" />
                <span>
                  {img.name}:{img.tag}
                </span>
                <span className="text-slate-400 dark:text-slate-500">({img.size})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.containersLabel}</div>
        {state.containers.length === 0 ? (
          <div className="text-xs text-slate-400 dark:text-slate-500 italic">No containers</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.containers.map((c) => (
              <div
                key={c.name}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                  c.status === 'running'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-[#0F764A] dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Container className="w-3.5 h-3.5" />
                <span className="font-semibold">{c.name}</span>
                <span className="opacity-75">({c.image})</span>
                {c.ports && (
                  <span className="text-[11px] bg-white dark:bg-slate-900 px-1.5 rounded">{c.ports}</span>
                )}
                <span className="text-[10px] uppercase font-semibold">[{c.status}]</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {state.volumes && state.volumes.length > 0 && (
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t.volumesLabel}</div>
          <div className="flex flex-wrap gap-2">
            {state.volumes.map((v) => (
              <div
                key={v}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300"
              >
                <HardDrive className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                {v}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
