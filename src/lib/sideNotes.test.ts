import { describe, it, expect } from 'vitest';
import { sideNotes } from './sideNotes';
import { toKg } from './weight';

describe('sideNotes', () => {
  it('says nothing for an ordinary exercise', () => {
    expect(sideNotes({}, { weight: 50, reps: 10 }, 'lb')).toEqual([]);
  });

  it('splits a pair weight per hand', () => {
    expect(sideNotes({ weight_is_pair: true }, { weight: toKg(60, 'lb'), reps: 10 }, 'lb')).toEqual([
      'Weight is both dumbbells: 60 lb = 30 lb each hand',
    ]);
  });

  it('splits odd reps across sides', () => {
    expect(sideNotes({ reps_both_sides: true }, { weight: 10, reps: 15 }, 'lb')).toEqual([
      'Reps count both sides: 15 total = 8 + 7',
    ]);
  });

  it('splits even reps evenly', () => {
    expect(sideNotes({ reps_both_sides: true }, { weight: 10, reps: 20 }, 'lb')).toEqual([
      'Reps count both sides: 20 total = 10 each side',
    ]);
  });

  it('gives both notes when both apply, and a plain note with no set', () => {
    expect(sideNotes({ weight_is_pair: true, reps_both_sides: true }, undefined, 'kg')).toEqual([
      'Weight is both dumbbells together',
      'Reps count both sides',
    ]);
  });
});
