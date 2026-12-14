/**
 * The EZ-42 logging convention, said out loud on the workout screen (EZ-59).
 *
 * Both dumbbells together: the weight logged is the pair (two 30s is 60).
 * One side at a time: the reps logged count both sides (15 is 8 + 7).
 * Until now this was written only in two template descriptions, so the
 * question "is that per side or total?" got asked mid-set.
 */
import { format, type WeightUnit } from './weight';

export interface SideFlags {
  weight_is_pair?: boolean | null;
  reps_both_sides?: boolean | null;
}

/** Lines to show for the set about to be done, or none. */
export function sideNotes(
  flags: SideFlags,
  set: { weight: number; reps: number } | undefined,
  unit: WeightUnit,
): string[] {
  const notes: string[] = [];

  if (flags.weight_is_pair) {
    notes.push(
      set && set.weight > 0
        ? `Weight is both dumbbells: ${format(set.weight, unit)} = ${format(set.weight / 2, unit)} each hand`
        : 'Weight is both dumbbells together',
    );
  }

  if (flags.reps_both_sides) {
    if (set && set.reps > 1) {
      const more = Math.ceil(set.reps / 2);
      const less = Math.floor(set.reps / 2);
      const split = more === less ? `${more} each side` : `${more} + ${less}`;
      notes.push(`Reps count both sides: ${set.reps} total = ${split}`);
    } else {
      notes.push('Reps count both sides');
    }
  }

  return notes;
}
