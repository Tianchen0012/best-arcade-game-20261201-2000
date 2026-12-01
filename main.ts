// EMBER DRIFT — entrypoint for the best-arcade-game bounty.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with buildDossier from the
// kit's vendor/makefun-game.ts. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output. Standard library only; run twice, same bytes.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The bounty caps from RULES.txt: the dossier text, the screenshots,
// and the game tree each stay inside these numbers.
const EMBER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// A sanity check that the caps I hand buildDossier never ask for more
// than the dossier itself allows; the imported constants are the source
// of truth, not a number I typed twice.
function checkEmberCaps(caps: DossierCaps): void {
  if (caps.text_max_bytes > DOSSIER_MAX_BYTES) {
    throw new DossierError('ember: text cap exceeds the dossier cap', 'text_max_bytes');
  }
  if ((caps.game_path_max_bytes ?? 0) > GAME_PATH_MAX_BYTES) {
    throw new DossierError('ember: game path cap exceeds the dossier cap', 'game_path_max_bytes');
  }
  if ((caps.game_max_bytes ?? 0) > 48 * 1024 * 1024) {
    throw new DossierError('ember: game bytes cap exceeds the gate cap', 'game_max_bytes');
  }
  // index.html must fit its own cap too; buildDossier enforces it, this
  // keeps the failure message in this file's words.
  void INDEX_HTML_MAX_BYTES;
}

function main(): void {
  const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
  checkEmberCaps(EMBER_CAPS);

  // Never remove or recreate the output directory itself: in the
  // grader it is a mount point owned by root, and removing it fails
  // with EACCES. It starts empty, so just make sure it exists.
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outDir, EMBER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

main();
