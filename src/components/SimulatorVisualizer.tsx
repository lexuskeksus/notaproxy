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
          return 'bg-emerald-100 text-[#0F764A] border-emerald-200';
        case 'modified':
          return 'bg-amber-50 text-amber-700 border-amber-200';
        case 'untracked':
          return 'bg-rose-50 text-rose-700 border-rose-200';
        default:
          return 'bg-slate-100 text-slate-600 border-slate-200';
      }
    };

    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.visualStateTitle}
          </span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800">
            <GitBranch className="w-3.5 h-3.5 text-[#F05032]" />
            {t.branchLabel}: <strong className="text-[#0F764A]">{state.branch}</strong>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 mb-2">{t.commitsLabel}</div>
          {state.commits.length === 0 ? (
            <div className="text-xs text-slate-400 italic">No commits yet</div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {state.commits.map((c, idx) => (
                <React.Fragment key={c.id}>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs shadow-2xs">
                    <GitCommit className="w-3.5 h-3.5 text-[#0F764A]" />
                    <span className="font-mono text-slate-500">{c.id}</span>
                    <span className="text-slate-800 font-medium">{c.message}</span>
                  </div>
                  {idx < state.commits.length - 1 && (
                    <span className="text-slate-300 font-mono">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">{t.workingTreeLabel}</span>
            {typeof state.stashed === 'number' && state.stashed > 0 && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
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
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.visualStateTitle}
          </span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800">
            <Folder className="w-3.5 h-3.5 text-amber-600" />
            {t.cwdLabel}: <strong className="text-[#0F764A]">{state.cwd}</strong>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 mb-2">{t.filesLabel}</div>
          <div className="flex flex-wrap gap-2">
            {state.files.map((f) => (
              <div
                key={f.name}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800"
              >
                <span className="text-slate-400">{f.perms}</span>
                <span className="font-semibold">{f.name}</span>
                <span className="text-[11px] text-slate-400">{f.size}</span>
              </div>
            ))}
          </div>
        </div>

        {state.services && state.services.length > 0 && (
          <div>
            <div className="text-xs font-medium text-slate-500 mb-2">{t.servicesLabel}</div>
            <div className="flex flex-wrap gap-2">
              {state.services.map((s) => (
                <div
                  key={s.name}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${
                    s.status === 'active'
                      ? 'bg-emerald-50 border-emerald-200 text-[#0F764A]'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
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
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.visualStateTitle}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800">
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              {t.hostLabel}: <strong>{state.host}</strong>
            </div>
            {state.dnsRecord && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700">
                {t.dnsLabel}: <strong className="text-[#0F764A]">{state.dnsRecord}</strong>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-500 mb-2">{t.portsLabel}</div>
          <div className="flex flex-wrap gap-2">
            {state.ports.map((p) => (
              <div
                key={p.port}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                  p.state === 'open'
                    ? 'bg-emerald-50 border-emerald-200 text-[#0F764A]'
                    : p.state === 'filtered'
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-slate-100 border-slate-200 text-slate-600'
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
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {t.visualStateTitle}
      </div>

      <div>
        <div className="text-xs font-medium text-slate-500 mb-2">{t.imagesLabel}</div>
        {state.images.length === 0 ? (
          <div className="text-xs text-slate-400 italic">No local images</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.images.map((img) => (
              <div
                key={`${img.name}:${img.tag}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs font-mono text-slate-800"
              >
                <Box className="w-3.5 h-3.5 text-[#2496ED]" />
                <span>
                  {img.name}:{img.tag}
                </span>
                <span className="text-slate-400">({img.size})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="text-xs font-medium text-slate-500 mb-2">{t.containersLabel}</div>
        {state.containers.length === 0 ? (
          <div className="text-xs text-slate-400 italic">No containers</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.containers.map((c) => (
              <div
                key={c.name}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                  c.status === 'running'
                    ? 'bg-emerald-50 border-emerald-200 text-[#0F764A]'
                    : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                <Container className="w-3.5 h-3.5" />
                <span className="font-semibold">{c.name}</span>
                <span className="opacity-75">({c.image})</span>
                {c.ports && <span className="text-[11px] bg-white px-1.5 rounded">{c.ports}</span>}
                <span className="text-[10px] uppercase font-semibold">[{c.status}]</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {state.volumes && state.volumes.length > 0 && (
        <div>
          <div className="text-xs font-medium text-slate-500 mb-2">{t.volumesLabel}</div>
          <div className="flex flex-wrap gap-2">
            {state.volumes.map((v) => (
              <div
                key={v}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700"
              >
                <HardDrive className="w-3.5 h-3.5 text-slate-500" />
                {v}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
