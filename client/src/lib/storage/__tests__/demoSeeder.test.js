import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import { computeOperationalInsights } from '../../analytics/insightsAggregator';
import { createSohojSevaDb } from '../db';
import {
  clearSyntheticDemoSessions,
  isSyntheticDemoSessionId,
  seedSyntheticDemoSessions,
} from '../demoSeeder';
import {
  createSession,
  listAnalyticsRecords,
  listSessions,
} from '../sessionRepository';

describe('Synthetic Demo Seeder (Stage 9)', () => {
  const testDbs = [];

  afterEach(async () => {
    while (testDbs.length > 0) {
      const { name, instance } = testDbs.pop();
      instance.close();
      await Dexie.delete(name);
    }
  });

  it('seeds 5 clearly labelled synthetic sessions compatible with Insights threshold', async () => {
    const dbName = `sohoj_seva_demo_${Math.random().toString(36).slice(2, 8)}`;
    const testDb = createSohojSevaDb(dbName);
    testDbs.push({ name: dbName, instance: testDb });

    const ids = await seedSyntheticDemoSessions(testDb);
    expect(ids).toHaveLength(5);
    expect(ids.every((id) => isSyntheticDemoSessionId(id))).toBe(true);

    const sessions = await listSessions({}, testDb);
    expect(sessions).toHaveLength(5);

    const analyticsData = await listAnalyticsRecords(testDb);
    const insights = computeOperationalInsights(analyticsData, {
      schemeConfig: getSchemeConfig('annapurna-yojana', '1.0.0'),
    });
    expect(insights.overview.totalSessions).toBe(5);
    expect(insights.cohortSuppressed).toBe(false);
  });

  it('clears only synthetic demo sessions while preserving operator sessions', async () => {
    const dbName = `sohoj_seva_demo_reset_${Math.random().toString(36).slice(2, 8)}`;
    const testDb = createSohojSevaDb(dbName);
    testDbs.push({ name: dbName, instance: testDb });

    await createSession({ id: 'SS-OPERATOR-1' }, testDb);
    await seedSyntheticDemoSessions(testDb);

    const removed = await clearSyntheticDemoSessions(testDb);
    expect(removed).toBe(5);

    const remaining = await listSessions({}, testDb);
    expect(remaining.map((s) => s.id)).toEqual(['SS-OPERATOR-1']);
  });
});
