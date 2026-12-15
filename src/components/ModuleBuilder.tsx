import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Wand2 } from 'lucide-react';
import type { Language } from '@/types/content';
import { getT } from '@/i18n/translations';

interface ModuleBuilderProps {
  lang: Language;
}

export const ModuleBuilder: React.FC<ModuleBuilderProps> = ({ lang }) => {
  const t = getT(lang);
  const [id, setId] = useState('custom-lesson');
  const [titleRu, setTitleRu] = useState('Работа с внутренним API');
  const [titleEn, setTitleEn] = useState('Working with Internal API');
  const [summaryRu, setSummaryRu] = useState('Научись безопасно отправлять запросы и не светить токены.');
  const [theoryRu, setTheoryRu] = useState(
    'Всегда проверяй адрес стенда (staging vs prod).\nХрани ключи только в .env.'
  );
  const [trapCmd, setTrapCmd] = useState('curl -H "Authorization: Bearer prod_secret" ...');
  const [trapExplainRu, setTrapExplainRu] = useState('Не вставляй боевые токены в общие скрипты и чаты.');
  const [questionRu, setQuestionRu] = useState('Где правильно хранить API-ключ проекта?');
  const [correctRu, setCorrectRu] = useState('В файле .env, добавленном в .gitignore');
  const [wrongRu, setWrongRu] = useState('Прямо в коде и закоммитить в main');
  const [copied, setCopied] = useState(false);

  const generatedJson = useMemo(() => {
    const safeId = id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || 'custom-lesson';
    const theoryLines = theoryRu
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const obj = {
      id: safeId,
      order: 1,
      title: { ru: titleRu || safeId, en: titleEn || titleRu || safeId },
      summary: { ru: summaryRu || '...', en: summaryRu || '...' },
      commandsCovered: [],
      theory: {
        ru: theoryLines.length > 0 ? theoryLines : ['...'],
        en: theoryLines.length > 0 ? theoryLines : ['...'],
      },
      aiTrap: {
        title: { ru: 'Типичная ошибка', en: 'Common Mistake' },
        badCommand: trapCmd || '# risky command',
        explanation: { ru: trapExplainRu || '...', en: trapExplainRu || '...' },
      },
      steps: [
        {
          id: `${safeId}-step-1`,
          type: 'consequence',
          prompt: { ru: questionRu || '...', en: questionRu || '...' },
          options: [
            {
              id: 'a',
              label: { ru: correctRu || 'Correct', en: correctRu || 'Correct' },
              isCorrect: true,
              explanation: { ru: 'Верно!', en: 'Correct!' },
            },
            {
              id: 'b',
              label: { ru: wrongRu || 'Wrong', en: wrongRu || 'Wrong' },
              isCorrect: false,
              explanation: { ru: 'Нет, это небезопасно.', en: 'No, that is unsafe.' },
            },
          ],
        },
      ],
    };

    return JSON.stringify(obj, null, 2);
  }, [
    id,
    titleRu,
    titleEn,
    summaryRu,
    theoryRu,
    trapCmd,
    trapExplainRu,
    questionRu,
    correctRu,
    wrongRu,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const safeId = id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || 'custom-lesson';
    const blob = new Blob([generatedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `01-${safeId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-400';

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F764A] dark:text-emerald-400">
          <Wand2 className="w-4 h-4" />
          No-Code Builder
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.builderTitle}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t.builderDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Module ID
              </label>
              <input value={id} onChange={(e) => setId(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Title (RU)
              </label>
              <input value={titleRu} onChange={(e) => setTitleRu(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Title (EN)
              </label>
              <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Summary (RU)
              </label>
              <input value={summaryRu} onChange={(e) => setSummaryRu(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Theory (1 line = 1 bullet)
            </label>
            <textarea
              rows={2}
              value={theoryRu}
              onChange={(e) => setTheoryRu(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Bad / Trap Command
              </label>
              <input value={trapCmd} onChange={(e) => setTrapCmd(e.target.value)} className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Why it is risky
              </label>
              <input value={trapExplainRu} onChange={(e) => setTrapExplainRu(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Quiz Question
            </label>
            <input value={questionRu} onChange={(e) => setQuestionRu(e.target.value)} className={inputCls} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                Correct Option
              </label>
              <input value={correctRu} onChange={(e) => setCorrectRu(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-rose-700 dark:text-rose-400 mb-1">
                Wrong Option
              </label>
              <input value={wrongRu} onChange={(e) => setWrongRu(e.target.value)} className={inputCls} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              01-{id.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || 'custom-lesson'}.json
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#0F764A]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t.copiedTemplate : t.copyTemplate}
              </button>
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F764A] hover:bg-[#0B5D3A] text-white text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t.builderDownload}
              </button>
            </div>
          </div>
          <pre className="flex-1 rounded-xl bg-slate-900 text-emerald-300 p-4 text-xs font-mono overflow-auto max-h-96">
            {generatedJson}
          </pre>
        </div>
      </div>
    </section>
  );
};
