import { execSync } from 'node:child_process';

/**
 * Datos del build para el pie de página: commit corto y fecha.
 * En GitHub Actions el commit viene en GITHUB_SHA; en local se le pregunta a git.
 */
function commitCorto(): string {
  const deCi = process.env.GITHUB_SHA;
  if (deCi) return deCi.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
}

export const build = {
  commit: commitCorto() || 'local',
  fecha: new Date().toISOString().slice(0, 10),
};
