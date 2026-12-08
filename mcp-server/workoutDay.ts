/**
 * The calendar day a workout belongs to, as the MCP tools print it.
 *
 * Supabase returns start_time in UTC ("2026-01-16T05:30:00+00:00"), so
 * slicing the first ten characters puts any workout after 18:00 in Eric's
 * UTC-6 on the next day. Read the day in a real time zone instead: the one
 * given, else the process's own, which the container sets with TZ
 * (deploy/ez-workout-mcp/compose.yaml: America/Regina, UTC-6 all year).
 */
export function workoutDay(startTime: string | null | undefined, timeZone?: string): string {
  if (!startTime) return 'undated';
  const date = new Date(startTime);
  if (Number.isNaN(date.getTime())) return startTime.slice(0, 10);
  // en-CA formats as YYYY-MM-DD, the same shape the tools printed before.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
