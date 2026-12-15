import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Radar,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { Language, RadarCommandEntry, RadarRiskLevel } from '@/types/content';
import { getT } from '@/i18n/translations';

interface CommandRadarProps {
  commands: RadarCommandEntry[];
  lang: Language;
  onBackDashboard: () => void;
}

export const CommandRadar: React.FC<CommandRadarProps> = ({
  commands,
  lang,
  onBackDashboard,
}) => {
  const t = getT(lang);
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | RadarRiskLevel>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return commands.filter((entry) => {
      if (riskFilter !== 'all' && entry.risk !== riskFilter) return false;
      if (!q) return true;
      const haystack = [
        entry.command,
        ...(entry.aliases ?? []),
        entry.summary[lang],
        entry.why[lang],
        entry.category,
      ]
        .join(' ')
        .toLowerCase();

      // Match either substring or if user pasted a full command containing entry.command
      return haystack.includes(q) || q.includes(entry.command.toLowerCase());
    });
  }, [commands, query, riskFilter, lang]);

  const riskBadge = (risk: RadarRiskLevel) => {
    switch (risk) {
      case 'safe':
        return {
          label: t.radarSafe,
          cls: 'bg-emerald-50 text-[#0F764A] border-emerald-200',
          icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        };
      case 'caution':
        return {
          label: t.radarCaution,
          cls: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: <AlertTriangle className="w-3.5 h-3.5" />,
        };
      case 'danger':
        return {
          label: t.radarDanger,
          cls: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: <AlertOctagon className="w-3.5 h-3.5" />,
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0F764A] flex items-center justify-center">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {t.radarTitle}
            </h1>
            <p className="text-sm text-slate-500">{t.radarSubtitle}</p>
          </div>
        </div>
        <button
          onClick={onBackDashboard}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F764A] hover:text-[#0B5D3A] shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.backToDashboard}
        </button>
      </div>

      {/* Search & Filter */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.radarSearchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-400 outline-none text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'danger', 'caution', 'safe'] as const).map((lvl) => {
            const active = riskFilter === lvl;
            const labelMap = {
              all: t.radarAllRisks,
              danger: t.radarDanger,
              caution: t.radarCaution,
              safe: t.radarSafe,
            };
            return (
              <button
                key={lvl}
                onClick={() => setRiskFilter(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-50 border-emerald-300 text-[#0F764A]'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {labelMap[lvl]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
          {t.radarEmpty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => {
            const badge = riskBadge(entry.risk);
            return (
              <div
                key={entry.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <code className="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-300 text-xs sm:text-sm font-mono break-all">
                      $ {entry.command}
                    </code>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-medium shrink-0 ${badge.cls}`}
                    >
                      {badge.icon}
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-900">
                    {entry.summary[lang]}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="text-slate-700">{t.radarWhyLabel}</strong>{' '}
                    {entry.why[lang]}
                  </p>
                </div>

                {entry.saferAlternative && (
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs">
                    <ShieldCheck className="w-4 h-4 text-[#0F764A] shrink-0" />
                    <span className="text-slate-500">{t.radarSaferLabel}</span>
                    <code className="font-mono text-[#0F764A] bg-emerald-50 px-2 py-0.5 rounded">
                      {entry.saferAlternative}
                    </code>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
