/**
 * When a workout counts as started (EZ-58).
 *
 * Opening a template used to start the clock, so a workout opened at home and
 * begun hours later in the gym recorded those hours as training time — one of
 * Marilyn's ran 3 h 40 min for 56 minutes of work. The clock now starts at the
 * first ticked set, backed off by a lead-in to cover that set being performed:
 * the tick is when a set ends, not when it began.
 */

/** Time allowed for the first set itself, before its tick. */
export const FIRST_SET_LEAD_IN_MS = 2 * 60 * 1000;

interface LogLike {
  completed: boolean;
}

interface WorkoutLike {
  start_time: string;
  exercises: { logs: LogLike[] }[];
}

export function hasCompletedSet(workout: WorkoutLike): boolean {
  return workout.exercises.some((ex) => ex.logs.some((log) => log.completed));
}

/**
 * The start time to record when a set is ticked at `completedAt`, or null when
 * the start should stay as it is.
 *
 * Only the first tick moves it: once any set is done the start is settled, and
 * an undo does not move it back. It never moves earlier than the moment the
 * workout was opened, so a clock skewed backwards cannot lengthen a session.
 */
export function startTimeForFirstSet(workout: WorkoutLike, completedAt: Date): string | null {
  if (hasCompletedSet(workout)) return null;

  const opened = new Date(workout.start_time).getTime();
  const start = completedAt.getTime() - FIRST_SET_LEAD_IN_MS;
  if (Number.isNaN(opened) || start <= opened) return null;

  return new Date(start).toISOString();
}

/**
 * Seconds to show on the workout clock. Zero until the first set is ticked:
 * the time before that is not part of the workout, so it is not counted.
 */
export function workoutElapsedSeconds(
  workout: WorkoutLike & { end_time: string | null },
  now: number,
): number {
  if (!hasCompletedSet(workout)) return 0;
  const start = new Date(workout.start_time).getTime();
  const end = workout.end_time ? new Date(workout.end_time).getTime() : now;
  return Math.max(0, Math.floor((end - start) / 1000));
}
