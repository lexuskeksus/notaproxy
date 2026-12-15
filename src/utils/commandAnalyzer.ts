import type { LocalizedText, RadarRiskLevel } from '@/types/content';

export interface CommandFinding {
  ruleId: string;
  risk: RadarRiskLevel;
  title: LocalizedText;
  explanation: LocalizedText;
  saferAlternative?: string;
}

export interface CommandAnalysisResult {
  command: string;
  overallRisk: RadarRiskLevel;
  findings: CommandFinding[];
}

interface AnalyzerRule {
  id: string;
  risk: RadarRiskLevel;
  pattern: RegExp;
  title: LocalizedText;
  explanation: LocalizedText;
  saferAlternative?: string;
}

const RULES: AnalyzerRule[] = [
  {
    id: 'pipe-to-shell',
    risk: 'danger',
    pattern: /(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba)?sh\b/i,
    title: {
      ru: 'Слепой запуск скрипта из интернета (pipe to shell)',
      en: 'Blind remote script execution (pipe to shell)',
    },
    explanation: {
      ru: 'Скрипт скачивается и сразу выполняется в твоём терминале до того, как ты увидишь его код.',
      en: 'Downloads and executes a remote script immediately before you can inspect its code.',
    },
    saferAlternative: 'curl -fsSL <url> -o install.sh && less install.sh',
  },
  {
    id: 'rm-rf',
    risk: 'danger',
    pattern: /\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r|--recursive\s+--force)\b/i,
    title: {
      ru: 'Рекурсивное принудительное удаление (rm -rf)',
      en: 'Recursive forced deletion (rm -rf)',
    },
    explanation: {
      ru: 'Удаляет файлы и папки навсегда мимо Корзины. Опечатка или пустая $VAR может снести лишние данные.',
      en: 'Permanently deletes files without Trash. A typo or empty $VAR can wipe critical directories.',
    },
    saferAlternative: 'ls <target> (verify path before deleting)',
  },
  {
    id: 'chmod-777',
    risk: 'danger',
    pattern: /\bchmod\s+(-R\s+)?777\b/i,
    title: {
      ru: 'Открытие полных прав для всех (chmod 777)',
      en: 'World-writable permissions (chmod 777)',
    },
    explanation: {
      ru: 'Разрешает любому пользователю и процессу читать, изменять и запускать файлы. Ломает безопасность и SSH.',
      en: 'Allows every user and process to read, modify, and execute files. Breaks security and SSH.',
    },
    saferAlternative: 'chmod +x <script> (or chmod 600 for secrets)',
  },
  {
    id: 'git-reset-hard',
    risk: 'danger',
    pattern: /\bgit\s+reset\s+--hard\b/i,
    title: {
      ru: 'Жёсткий сброс Git (git reset --hard)',
      en: 'Destructive Git reset (git reset --hard)',
    },
    explanation: {
      ru: 'Безвозвратно стирает все незакоммиченные изменения в рабочих файлах.',
      en: 'Permanently wipes all uncommitted edits in your working tree.',
    },
    saferAlternative: 'git stash',
  },
  {
    id: 'git-push-force',
    risk: 'danger',
    pattern: /\bgit\s+push\b.*(\s--force\b|\s-f\b)/i,
    title: {
      ru: 'Принудительная перезапись истории (git push --force)',
      en: 'Force-pushing history (git push --force)',
    },
    explanation: {
      ru: 'Перезаписывает историю на GitHub и может уничтожить коммиты коллег.',
      en: 'Overwrites remote history on GitHub and can break collaborators’ repos.',
    },
    saferAlternative: 'git revert <commit-hash>',
  },
  {
    id: 'git-clean-fd',
    risk: 'danger',
    pattern: /\bgit\s+clean\b.*-[a-zA-Z]*f/i,
    title: {
      ru: 'Удаление неотслеживаемых файлов (git clean -f)',
      en: 'Deleting untracked files (git clean -f)',
    },
    explanation: {
      ru: 'Безвозвратно удаляет новые файлы (включая .env), которые ещё не были добавлены в Git.',
      en: 'Permanently removes untracked files (including .env) not yet in Git.',
    },
    saferAlternative: 'git clean -nd (dry-run preview)',
  },
  {
    id: 'disable-ssl',
    risk: 'danger',
    pattern: /(strict-ssl\s+false|http\.sslVerify\s+false|--break-system-packages)/i,
    title: {
      ru: 'Отключение проверок безопасности / системной защиты',
      en: 'Disabling TLS verification or OS package protection',
    },
    explanation: {
      ru: 'Отключает проверку сертификатов или защиту системного Python, открывая путь к подмене пакетов и поломке ОС.',
      en: 'Disables TLS checks or system Python protection, risking MITM attacks or OS breakage.',
    },
  },
  {
    id: 'docker-prune-volumes',
    risk: 'danger',
    pattern: /\bdocker\s+(system|volume)\s+prune\b.*--volumes|\bdocker\s+volume\s+prune\b/i,
    title: {
      ru: 'Удаление Docker-томов с данными (--volumes)',
      en: 'Pruning Docker data volumes (--volumes)',
    },
    explanation: {
      ru: 'Если контейнер с базой данных был остановлен, эта команда навсегда сотрёт её том.',
      en: 'If a database container is stopped, this permanently deletes its data volume.',
    },
    saferAlternative: 'docker system df && docker image prune',
  },
  {
    id: 'git-add-all',
    risk: 'caution',
    pattern: /\bgit\s+add\s+(\.(?=\s|$)|--all\b|-A\b)/i,
    title: {
      ru: 'Массовое добавление всех файлов (git add .)',
      en: 'Staging all files blindly (git add .)',
    },
    explanation: {
      ru: 'Может случайно добавить в коммит .env с секретами или временные логи.',
      en: 'Can accidentally stage .env secrets or temporary logs.',
    },
    saferAlternative: 'git status && git add <file>',
  },
  {
    id: 'curl-insecure',
    risk: 'caution',
    pattern: /\bcurl\b.*(\s-k\b|\s--insecure\b)/i,
    title: {
      ru: 'Игнорирование SSL-сертификата (curl -k)',
      en: 'Skipping TLS check (curl -k)',
    },
    explanation: {
      ru: 'Подходит только для локальной отладки, но опасно для продакшена.',
      en: 'Only acceptable for quick local debugging, never in production.',
    },
  },
  {
    id: 'killall-pkill',
    risk: 'caution',
    pattern: /\b(killall|pkill)\b/i,
    title: {
      ru: 'Массовое завершение процессов (killall / pkill)',
      en: 'Mass process termination (killall / pkill)',
    },
    explanation: {
      ru: 'На VPS с несколькими проектами убьёт все одноимённые процессы сразу.',
      en: 'On a shared VPS, kills every matching process across all projects.',
    },
    saferAlternative: 'ss -tulpn && kill <PID>',
  },
  {
    id: 'ufw-enable',
    risk: 'caution',
    pattern: /\bufw\s+enable\b/i,
    title: {
      ru: 'Включение файрвола (ufw enable)',
      en: 'Enabling firewall (ufw enable)',
    },
    explanation: {
      ru: 'Убедись, что заранее разрешил SSH (ufw allow 22), иначе потеряешь доступ к серверу.',
      en: 'Make sure SSH (ufw allow 22) is allowed first, or you will lock yourself out.',
    },
    saferAlternative: 'ufw allow 22 && ufw enable',
  },
  {
    id: 'safe-readonly',
    risk: 'safe',
    pattern: /^\s*(git\s+(status|diff|log|branch|remote\s+-v|reflog)|docker\s+(ps|images|logs|system\s+df)|ls\b|pwd\b|df\s+-h|free\s+-h|dig\b|nc\s+-zv|curl\s+-I|systemctl\s+status)/i,
    title: {
      ru: 'Безопасная команда чтения / диагностики',
      en: 'Safe read-only / diagnostic command',
    },
    explanation: {
      ru: 'Эта команда только читает состояние системы, репозитория или сети и ничего не ломает.',
      en: 'This command only inspects system, repository, or network state without modifying anything.',
    },
  },
];

const RISK_PRIORITY: Record<RadarRiskLevel, number> = {
  safe: 0,
  caution: 1,
  danger: 2,
};

export function analyzeCommand(rawCommand: string): CommandAnalysisResult {
  const command = rawCommand.trim();
  if (!command) {
    return { command: '', overallRisk: 'safe', findings: [] };
  }

  const findings: CommandFinding[] = [];
  for (const rule of RULES) {
    if (rule.pattern.test(command)) {
      findings.push({
        ruleId: rule.id,
        risk: rule.risk,
        title: rule.title,
        explanation: rule.explanation,
        saferAlternative: rule.saferAlternative,
      });
    }
  }

  let overallRisk: RadarRiskLevel = 'safe';
  for (const f of findings) {
    if (RISK_PRIORITY[f.risk] > RISK_PRIORITY[overallRisk]) {
      overallRisk = f.risk;
    }
  }

  return { command, overallRisk, findings };
}
