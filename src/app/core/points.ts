// Points mall rules (the same as the user app's Points mall screen, from prototypes/b-infinity-prototype.html).
// A user earns points (PM) for every valid member of their team (a member who has deposited): 3, 2, 2, 2, 1 and 1 PM
// per valid member of generations 1 to 6.
// The points total unlocks Star collector levels, each with a weekly salary.

/** PM per member of generation 1 … 6. */
export const POINTS_PER_MEMBER = [3, 2, 2, 2, 1, 1];

/** The Star collector levels: points needed and weekly salary (USDT). */
export const STAR_LEVELS = [
  { points: 150, salary: 10 },
  { points: 350, salary: 25 },
  { points: 800, salary: 70 },
  { points: 1100, salary: 150 },
  { points: 1800, salary: 250 },
  { points: 4000, salary: 3500 },
];

/** Points total from the member count of each generation (index 0 is generation 1). */
export const pointsFromMembers = (membersPerGeneration: number[]): number =>
  membersPerGeneration.reduce((total, members, index) => total + members * (POINTS_PER_MEMBER[index] ?? 0), 0);

/** The Star level reached with these points: 0 when below Star 1, otherwise 1 … 6. */
export const starLevelOf = (points: number): number => STAR_LEVELS.filter((star) => points >= star.points).length;

/** "Star 2 · 25 USDT/week", or "Not a Star yet". */
export const starLabelOf = (points: number): string => {
  const star = starLevelOf(points);
  return star ? `Star ${star} · ${STAR_LEVELS[star - 1].salary} USDT/week` : 'Not a Star yet';
};
