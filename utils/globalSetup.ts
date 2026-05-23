import { mkdirSync } from 'fs';

/**
 * Global setup — runs once before the entire test suite.
 * Creates required directories so tests never fail on missing paths.
 */
async function globalSetup() {
  const dirs = [
    'reports/html',
    'reports/screenshots',
    'reports/test-results',
  ];
  for (const dir of dirs) {
    mkdirSync(dir, { recursive: true });
  }
}

export default globalSetup;
