import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  HelpCircle,
  AlertTriangle,
  ArrowLeft,
  Bug,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  Radar,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type {
  ConfigTemplateEntry,
  Language,
  RadarCommandEntry,
  RadarErrorEntry,
  RadarRiskLevel,
} from '@/types/content';
import { getT } from '@/i18n/translations';
import { analyzeCommand } from '@/utils/commandAnalyzer';

interface CommandRadarProps {
  commands: RadarCommandEntry[];
  errors: RadarErrorEntry[];
  templates: ConfigTemplateEntry[];
  lang: Language;
  onBackDashboard: () => void;
}

type RadarTab = 'commands' | 'errors' | 'templates';

export const CommandRadar: React.FC<CommandRadarProps> = ({
  commands,
  errors,
  templates,
  lang,
  onBackDashboard,
}) => {
  const t = getT(lang);
  const [tab, setTab] = useState<RadarTab>('commands');
  const [query, setQuery] = useState('');
  const [errorQuery, setErrorQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | RadarRiskLevel>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const liveAnalysis = useMemo(() => analyzeCommand(query), [query]);

  const filteredCommands = useMemo(() => {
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

      return haystack.includes(q);
    });
  }, [commands, query, riskFilter, lang]);

  const filteredErrors = useMemo(() => {
    const q = errorQuery.trim().toLowerCase();
    if (!q) return errors;
    return errors.filter((err) => {
      const haystack = [
        err.errorText,
        err.meaning[lang],
        err.category,
        ...err.checklist[lang],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q) || q.includes(err.errorText.toLowerCase());
    });
  }, [errors, errorQuery, lang]);

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const riskBadge = (risk: RadarRiskLevel | 'unknown') => {
    switch (risk) {
      case 'unknown':
        return {
          label: lang === 'ru' ? 'Не определено' : 'Unknown',
          cls: 'bg-slate-100 text-slate-800 border-slate-300',
          icon: <HelpCircle className="w-3.5 h-3.5" />,
        };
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
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {t.radarTitle}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.radarSubtitle}</p>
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

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('commands')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
            tab === 'commands'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#0F764A] dark:text-emerald-400'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Radar className="w-4 h-4" />
          {t.radarTabCommands}
        </button>
        <button
          onClick={() => setTab('errors')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
            tab === 'errors'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#0F764A] dark:text-emerald-400'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Bug className="w-4 h-4" />
          {t.radarTabErrors}
        </button>
        <button
          onClick={() => setTab('templates')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
            tab === 'templates'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-[#0F764A] dark:text-emerald-400'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <FileCode2 className="w-4 h-4" />
          {t.radarTabTemplates}
        </button>
      </div>

      {/* TAB 1: Commands */}
      {tab === 'commands' && (
        <>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.radarSearchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-emerald-400 outline-none text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400"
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

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ru' ? 'Проверка по шаблонам. Не вставляй пароли и токены. Оценка относится только к распознанным частям.'
              : 'Pattern matching only. Remove passwords and tokens. Only recognized parts are assessed.'}
          </p>
          {query.trim() && (
            <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {t.liveAnalysisTitle}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-medium ${
                    riskBadge(liveAnalysis.overallRisk).cls
                  }`}
                >
                  {riskBadge(liveAnalysis.overallRisk).icon}
                  {riskBadge(liveAnalysis.overallRisk).label}
                </span>
              </div>
              <div className="space-y-2">
                {liveAnalysis.overallRisk === 'unknown' && (
                  <p>{lang === 'ru' ? 'Команда не распознана полностью. Проверь аргументы и каждую часть отдельно.'
                    : 'Command not recognized. Check flags and each command separately.'}</p>
                )}
                {liveAnalysis.findings.map((f) => (
                  <div
                    key={f.ruleId}
                    className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {f.title[lang]}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{f.explanation[lang]}</p>
                    {f.saferAlternative && (
                      <div className="text-xs flex items-center gap-1.5 pt-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0F764A] dark:text-emerald-400" />
                        <span className="text-slate-500 dark:text-slate-400">{t.radarSaferLabel}</span>
                        <code className="font-mono text-[#0F764A] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                          {f.saferAlternative}
                        </code>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredCommands.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.radarEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCommands.map((entry) => {
                const badge = riskBadge(entry.risk);
                return (
                  <div
                    key={entry.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <code className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-950 text-emerald-300 text-xs sm:text-sm font-mono break-all">
                          $ {entry.command}
                        </code>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-medium shrink-0 ${badge.cls}`}
                        >
                          {badge.icon}
                          {badge.label}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {entry.summary[lang]}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        <strong className="text-slate-700 dark:text-slate-300">{t.radarWhyLabel}</strong>{' '}
                        {entry.why[lang]}
                      </p>
                    </div>

                    {entry.saferAlternative && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
                        <ShieldCheck className="w-4 h-4 text-[#0F764A] dark:text-emerald-400 shrink-0" />
                        <span className="text-slate-500 dark:text-slate-400">{t.radarSaferLabel}</span>
                        <code className="font-mono text-[#0F764A] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                          {entry.saferAlternative}
                        </code>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 2: Error Decoder */}
      {tab === 'errors' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={errorQuery}
                onChange={(e) => setErrorQuery(e.target.value)}
                placeholder={t.errorSearchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-400 outline-none text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredErrors.map((err) => (
              <div
                key={err.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <code className="px-3 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs sm:text-sm font-mono">
                    {err.errorText}
                  </code>
                  <span className="text-xs uppercase font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {err.category}
                  </span>
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-100 font-medium">{err.meaning[lang]}</p>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {t.errorChecklistLabel}
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {err.checklist[lang].map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                {err.avoidCommand && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{t.errorAvoidLabel}</span>
                    <code className="font-mono bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded">
                      {err.avoidCommand}
                    </code>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Safe Config Templates */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => {
            const isCopied = copiedId === tpl.id;
            return (
              <div
                key={tpl.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-sm font-bold font-mono text-[#0F764A] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg">
                      {tpl.filename}
                    </code>
                    <button
                      onClick={() => handleCopy(tpl.id, tpl.content)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0F764A]" />
                          {t.copiedTemplate}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          {t.copyTemplate}
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {tpl.title[lang]}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{tpl.description[lang]}</p>

                  <pre className="rounded-xl bg-slate-900 text-slate-200 p-3.5 text-xs font-mono overflow-x-auto max-h-56">
                    {tpl.content}
                  </pre>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
