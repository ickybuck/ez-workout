-- EZ-59: say on the workout screen when the logged weight is a pair of
-- dumbbells, or the reps count both sides. The convention itself is EZ-42
-- (2026-10-04); until now it lived only in two template descriptions.
--
-- Facts about the exercise, so they sit on the shared library row next to
-- is_plate_loaded, and are admin-only to change like the rest of it.

alter table public.exercises
  add column if not exists weight_is_pair boolean not null default false,
  add column if not exists reps_both_sides boolean not null default false;

comment on column public.exercises.weight_is_pair is
  'Both dumbbells together: the logged weight is the pair (two 30s is 60). EZ-42.';
comment on column public.exercises.reps_both_sides is
  'Done one side at a time: logged reps count both sides (15 is 8 + 7). EZ-42.';

-- The exercises EZ-42 named, plus Cable External Rotation (Eric, 2026-12-14).
update public.exercises set weight_is_pair = true
where name in (
  'Bicep Curls', 'Dumbbell Shoulder Press', 'Hammer Curls', 'Incline Dumbbell Curl',
  'Incline Dumbbell Press', 'Lateral Raises', 'Reverse Flyes', 'Farmer Carry'
);

update public.exercises set reps_both_sides = true
where name in ('Lunges', 'Split Squats', 'Suitcase Carry', 'Cable External Rotation');
