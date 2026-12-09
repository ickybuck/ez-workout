import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { localDay, localDayStart, localDayEnd, dayLabelDate } from './localDay';

describe('localDay', () => {
  it('puts an evening workout on its own day (UTC-6 winter)', () => {
    expect(localDay('2026-12-15T05:30:00Z')).toBe('2026-12-14');
    expect(localDay('2026-12-15T06:30:00Z')).toBe('2026-12-15');
  });
  it('stays UTC-6 in July (no daylight saving)', () => {
    expect(localDay('2026-07-15T05:30:00Z')).toBe('2026-07-14');
    expect(localDay('2026-07-15T06:30:00Z')).toBe('2026-07-15');
  });
  it('handles empty and unparsable input', () => {
    expect(localDay(null)).toBe('');
    expect(localDay('nonsense-date')).toBe('nonsense-d');
  });
  it('turns a day key into range bounds', () => {
    expect(localDayStart('2026-12-14')).toBe('2026-12-14T06:00:00.000Z');
    expect(localDayEnd('2026-12-14')).toBe('2026-12-15T05:59:59.999Z');
  });
  it('dayLabelDate prints the same calendar day', () => {
    expect(dayLabelDate('2026-12-14').toLocaleDateString('en-CA', { timeZone: 'America/Regina' })).toBe('2026-12-14');
  });
});

describe('call sites', () => {
  it('summarisePerformance counts sessions by local day', async () => {
    vi.resetModules();
    vi.doMock('./supabase', () => ({ supabase: {} }));
    const { summarisePerformance } = await import('./templateBundleExport');
    const row = (at: string) => ({
      weight: 100, reps: 10, failed_reps: 0, created_at: at,
      workout_exercise: { exercise: { name: 'Squats' }, workout: { user_id: 'u', end_time: at } },
    });
    // 05:30Z is the evening before in UTC-6, 06:30Z the next morning: two days, not one.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const out = summarisePerformance([row('2026-12-15T05:30:00.000Z'), row('2026-12-15T06:30:00.000Z')] as any, 'u', 'kg');
    expect(out[0].sessions).toBe(2);
  });

  it('fetchWorkoutsForExport dates an evening workout on the local day', async () => {
    vi.resetModules();
    const builder: Record<string, unknown> = {};
    const result = {
      data: [{ id: 'w', name: 'Legs', start_time: '2026-12-15T05:30:00+00:00', end_time: null, workout_exercises: [] }],
      error: null,
    };
    for (const k of ['select', 'eq', 'not', 'gte', 'lte']) builder[k] = () => builder;
    builder.order = () => Promise.resolve(result);
    vi.doMock('./supabase', () => ({ supabase: { from: () => builder } }));
    const { fetchWorkoutsForExport } = await import('./workoutExport');
    const out = await fetchWorkoutsForExport('u', null, null, 'kg');
    expect(out[0].date).toBe('2026-12-14');
  });

  it('ProgressChart gives an evening workout and the next morning their own days', async () => {
    vi.resetModules();
    vi.doMock('../hooks/useWeightUnit', () => ({ useWeightUnit: () => ({ unit: 'kg', convertWeight: (n: number) => n }) }));
    vi.doMock('../hooks/useWorkoutHistory', () => ({
      useWorkoutHistory: () => ({
        loading: false,
        data: [
          { start_time: '2026-12-15T05:30:00+00:00', workout_exercises: [] },
          { start_time: '2026-12-15T06:30:00+00:00', workout_exercises: [] },
        ],
      }),
    }));
    vi.doMock('./volumeUtils', () => ({ calculateWorkoutVolume: () => 1000 }));
    const { default: ProgressChart } = await import('../components/insights/ProgressChart');
    const html = renderToStaticMarkup(React.createElement(ProgressChart, { timeRange: '30' }));
    // The evening one is the 14th, the next-morning one the 15th: two bars, each under its own date.
    expect(html).toContain('>12/14<');
    expect(html).toContain('>12/15<');
  });
});
