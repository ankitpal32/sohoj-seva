import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../../localization/en';
import bn from '../../localization/bn';

describe('Stage 13 Multi-Experience Privacy & Localization Isolation', () => {
  it('ensures Citizen Guide never imports IndexedDB, sessionRepository, or analytics', () => {
    const citizenPath = path.resolve(
      'src/features/citizen/CitizenGuidePage.jsx'
    );
    const source = fs.readFileSync(citizenPath, 'utf8');
    expect(source).not.toContain('sessionRepository');
    expect(source).not.toContain('insightsAggregator');
    expect(source).not.toContain('indexedDB');
    expect(source).not.toContain('db');
  });

  it('ensures Supervisor Overview uses only aggregate listAnalyticsRecords (no raw sessions/documents)', () => {
    const supPath = path.resolve(
      'src/features/supervisor/SupervisorPage.jsx'
    );
    const source = fs.readFileSync(supPath, 'utf8');
    expect(source).toContain('listAnalyticsRecords');
    expect(source).toContain('computeOperationalInsights');
    expect(source).not.toContain('getSessionDocuments');
    expect(source).not.toContain('getSession(');
    expect(source).not.toContain('extractedText');
  });

  it('provides complete English and Bengali localization for landing, citizen, and supervisor', () => {
    for (const dict of [en, bn]) {
      expect(dict.landing.hero.title).toBeTruthy();
      expect(dict.landing.privacy.points.length).toBeGreaterThan(0);
      expect(dict.landing.footer.legalStatement).toBeTruthy();
      expect(dict.citizen.heroTitle).toBeTruthy();
      expect(dict.citizen.faqs.length).toBeGreaterThanOrEqual(3);
      expect(dict.supervisor.title).toBeTruthy();
      expect(dict.supervisor.demoAuthNotice).toBeTruthy();
    }
  });
});
