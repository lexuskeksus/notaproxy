import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FolderTree,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Language } from '@/types/content';
import { getT } from '@/i18n/translations';
import { ModuleBuilder } from './ModuleBuilder';

interface AboutPageProps {
  lang: Language;
  onBackDashboard: () => void;
}

const SAMPLE_TRACK_JSON = `{
  "id": "postgres",
  "order": 7,
  "status": "active",
  "title": { "ru": "PostgreSQL", "en": "PostgreSQL" },
  "subtitle": { "ru": "Базы данных", "en": "Databases" },
  "description": {
    "ru": "Индексы, транзакции, миграции и бэкапы без потери данных.",
    "en": "Indexes, transactions, migrations, and safe backups."
  },
  "icon": "terminal",
  "accentColor": "#336791",
  "moduleFiles": ["01-basics.json"]
}`;

export const AboutPage: React.FC<AboutPageProps> = ({ lang, onBackDashboard }) => {
  const t = getT(lang);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_TRACK_JSON);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {t.aboutTitle}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.aboutSubtitle}</p>
          </div>
        </div>
        <button
          onClick={onBackDashboard}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F764A] dark:text-emerald-400 hover:text-[#0B5D3A] shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.backToDashboard}
        </button>
      </div>

      {/* Why + Features */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F764A] dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            {t.aboutWhyTitle}
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {t.aboutWhyText}
          </p>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F764A] dark:text-emerald-400">
            <Layers className="w-4 h-4" />
            {t.aboutFeaturesTitle}
          </div>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
            <li>{t.aboutFeature1}</li>
            <li>{t.aboutFeature2}</li>
            <li>{t.aboutFeature3}</li>
            <li>{t.aboutFeature4}</li>
          </ul>
        </div>
      </div>

      {/* Content-as-Code Guide */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F764A] dark:text-emerald-400">
            <FolderTree className="w-4 h-4" />
            Content-as-Code · Open Source
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {t.aboutExtendTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {t.aboutExtendDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.aboutStep1}
            </div>
            <pre className="text-xs font-mono text-slate-600 dark:text-slate-300 overflow-x-auto">
{`content/tracks/postgres/
  track.json
  diagnostics.json
  modules/
    01-basics.json`}
            </pre>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.aboutStep2}
            </div>
            <pre className="text-xs font-mono text-slate-600 dark:text-slate-300 overflow-x-auto">
{`steps:
  - "consequence"
  - "builder"
  - "terminal" (git/docker/linux/network)`}
            </pre>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.aboutStep3}
            </div>
            <pre className="text-xs font-mono text-slate-600 dark:text-slate-300 overflow-x-auto">
{`npm run validate:content
npm test
npm run build`}
            </pre>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              content/tracks/postgres/track.json
            </span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {copied ? (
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
          <pre className="rounded-xl bg-slate-900 text-emerald-300 p-4 text-xs font-mono overflow-x-auto">
            {SAMPLE_TRACK_JSON}
          </pre>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <a
            href="https://github.com/lexuskeksus/notaproxy"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-5 py-2.5 text-sm transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            {t.aboutOpenRepo}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* Company 3-Minute Self-Host */}
      <section className="rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t.aboutCompanyTitle}
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {t.aboutCompanyDesc}
        </p>
        <pre className="rounded-xl bg-slate-900 text-emerald-300 p-4 text-xs font-mono overflow-x-auto">
{`git clone https://github.com/lexuskeksus/notaproxy.git
cd notaproxy
# Add or edit tracks in content/tracks/
docker compose up -d --build

# Or protect any existing repo with safe AI guardrails (appends to AGENTS.md):
npm run cli -- init --hook`}
        </pre>
      </section>

      <ModuleBuilder lang={lang} />
    </div>
  );
};
