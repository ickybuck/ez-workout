import { describe, it, expect } from 'vitest';
import { startTimeForFirstSet, workoutElapsedSeconds, FIRST_SET_LEAD_IN_MS } from './workoutStart';

const opened = '2026-12-07T12:51:53.000Z';

const workout = (completed: boolean[], start = opened, end: string | null = null) => ({
  start_time: start,
  end_time: end,
  exercises: [{ logs: completed.map((c) => ({ completed: c })) }],
});

describe('startTimeForFirstSet', () => {
  it('starts the workout two minutes before the first ticked set', () => {
    const tick = new Date('2026-12-07T15:38:28.000Z');
    expect(startTimeForFirstSet(workout([false, false]), tick)).toBe(
      new Date(tick.getTime() - FIRST_SET_LEAD_IN_MS).toISOString(),
    );
  });

  it('leaves the start alone once a set is already done', () => {
    expect(startTimeForFirstSet(workout([true, false]), new Date('2026-12-07T16:00:00.000Z'))).toBeNull();
  });

  it('never moves the start earlier than when the workout was opened', () => {
    // First set ticked within two minutes of opening.
    expect(startTimeForFirstSet(workout([false]), new Date('2026-12-07T12:53:00.000Z'))).toBeNull();
  });
});

describe('workoutElapsedSeconds', () => {
  it('shows zero until a set is ticked', () => {
    expect(workoutElapsedSeconds(workout([false]), Date.parse('2026-12-07T15:00:00.000Z'))).toBe(0);
  });

  it('counts from the start once a set is done', () => {
    expect(workoutElapsedSeconds(workout([true]), Date.parse(opened) + 90_000)).toBe(90);
  });

  it('stops at the end time', () => {
    const end = '2026-12-07T13:51:53.000Z';
    expect(workoutElapsedSeconds(workout([true], opened, end), Date.parse(end) + 999_999)).toBe(3600);
  });
});
