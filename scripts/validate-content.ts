import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  ConfigTemplateEntrySchema,
  DiagnosticQuestionSchema,
  ModuleContentSchema,
  RadarCommandEntrySchema,
  RadarErrorEntrySchema,
  TrackMetaSchema,
} from '../src/schemas/contentSchema';

const TRACKS_DIR = path.resolve(process.cwd(), 'content/tracks');
const RADAR_FILE = path.resolve(process.cwd(), 'content/radar/commands.json');
const ERRORS_FILE = path.resolve(process.cwd(), 'content/radar/errors.json');
const TEMPLATES_FILE = path.resolve(process.cwd(), 'content/radar/templates.json');

function readJson(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}

function validateAll(): void {
  if (!fs.existsSync(TRACKS_DIR)) {
    console.error(`Tracks directory not found: ${TRACKS_DIR}`);
    process.exit(1);
  }

  const trackDirs = fs
    .readdirSync(TRACKS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  if (trackDirs.length === 0) {
    console.error('No tracks found in content/tracks');
    process.exit(1);
  }

  let totalModules = 0;
  let totalQuestions = 0;
  let hasErrors = false;

  for (const dir of trackDirs) {
    const trackDir = path.join(TRACKS_DIR, dir);
    const trackFile = path.join(trackDir, 'track.json');

    if (!fs.existsSync(trackFile)) {
      console.error(`[${dir}] Missing track.json`);
      hasErrors = true;
      continue;
    }

    const parsedMeta = TrackMetaSchema.safeParse(readJson(trackFile));
    if (!parsedMeta.success) {
      console.error(`[${dir}] Invalid track.json:`, parsedMeta.error.format());
      hasErrors = true;
      continue;
    }

    const meta = parsedMeta.data;
    const moduleIds = new Set<string>();

    for (const moduleFile of meta.moduleFiles) {
      const modulePath = path.join(trackDir, 'modules', moduleFile);
      if (!fs.existsSync(modulePath)) {
        console.error(`[${dir}] Missing module file: modules/${moduleFile}`);
        hasErrors = true;
        continue;
      }

      const parsedModule = ModuleContentSchema.safeParse(readJson(modulePath));
      if (!parsedModule.success) {
        console.error(
          `[${dir}] Invalid module modules/${moduleFile}:`,
          parsedModule.error.format()
        );
        hasErrors = true;
        continue;
      }

      moduleIds.add(parsedModule.data.id);
      totalModules++;
    }

    const diagFile = path.join(trackDir, 'diagnostics.json');
    if (fs.existsSync(diagFile)) {
      const parsedDiag = z.array(DiagnosticQuestionSchema).safeParse(readJson(diagFile));
      if (!parsedDiag.success) {
        console.error(`[${dir}] Invalid diagnostics.json:`, parsedDiag.error.format());
        hasErrors = true;
      } else {
        for (const q of parsedDiag.data) {
          if (meta.status === 'active' && !moduleIds.has(q.moduleId)) {
            console.error(
              `[${dir}] Diagnostic question "${q.id}" references unknown moduleId "${q.moduleId}"`
            );
            hasErrors = true;
          }
          totalQuestions++;
        }
      }
    }
  }

  let radarCount = 0;
  if (fs.existsSync(RADAR_FILE)) {
    const parsedRadar = z.array(RadarCommandEntrySchema).safeParse(readJson(RADAR_FILE));
    if (!parsedRadar.success) {
      console.error('Invalid content/radar/commands.json:', parsedRadar.error.format());
      hasErrors = true;
    } else {
      radarCount = parsedRadar.data.length;
    }
  }

  let errorCount = 0;
  if (fs.existsSync(ERRORS_FILE)) {
    const parsedErrors = z.array(RadarErrorEntrySchema).safeParse(readJson(ERRORS_FILE));
    if (!parsedErrors.success) {
      console.error('Invalid content/radar/errors.json:', parsedErrors.error.format());
      hasErrors = true;
    } else {
      errorCount = parsedErrors.data.length;
    }
  }

  let templateCount = 0;
  if (fs.existsSync(TEMPLATES_FILE)) {
    const parsedTemplates = z.array(ConfigTemplateEntrySchema).safeParse(readJson(TEMPLATES_FILE));
    if (!parsedTemplates.success) {
      console.error('Invalid content/radar/templates.json:', parsedTemplates.error.format());
      hasErrors = true;
    } else {
      templateCount = parsedTemplates.data.length;
    }
  }

  if (hasErrors) {
    process.exit(1);
  }

  console.log(
    `Content validation passed: ${trackDirs.length} tracks, ${totalModules} modules, ${totalQuestions} diagnostic questions, ${radarCount} radar commands, ${errorCount} error guides, ${templateCount} templates.`
  );
}

validateAll();
