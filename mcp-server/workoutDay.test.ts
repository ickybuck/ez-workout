import { describe, expect, it } from 'vitest';
import { workoutDay } from './workoutDay';

// Eric's local time is UTC-6 all year (America/Regina). Supabase hands
// start_time back in UTC, so a late-evening workout is already "tomorrow"
// in the raw string.
describe('workoutDay', () => {
  // 23:30 UTC-6 on 15 January = 05:30 UTC on 16 January.
  const lateEvening = '2026-01-16T05:30:00+00:00';

  it('counts a workout logged at 23:30 UTC-6 on 15 January on 15 January', () => {
    expect(workoutDay(lateEvening, 'America/Regina')).toBe('2026-01-15');
  });

  it("uses the process time zone (the container's TZ) when none is given", () => {
    const tz = process.env.TZ;
    process.env.TZ = 'America/Regina';
    try {
      expect(workoutDay(lateEvening)).toBe('2026-01-15');
    } finally {
      if (tz === undefined) delete process.env.TZ;
      else process.env.TZ = tz;
    }
  });

  it('stays UTC-6 in summer (no daylight time)', () => {
    expect(workoutDay('2026-07-16T05:30:00Z', 'America/Regina')).toBe('2026-07-15');
  });

  it('says undated when there is no start time', () => {
    expect(workoutDay(null)).toBe('undated');
    expect(workoutDay(undefined)).toBe('undated');
  });
});
