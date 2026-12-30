// The learning path through the interview guide. Stage 1 is the warm-up exercises; after it the
// guide's parts follow in study order (guide.path: basics first, hard questions last). Parts keep
// their original numbers, which are in their addresses.
export const STAGE_NAMES = {
  6: 'Basics: start here', 1: 'Core patterns', 2: 'More fundamentals', 9: 'Arrays in depth', 10: 'Strings in depth', 3: 'Trees, graphs and design',
  7: 'Arrays, binary search and stacks', 4: 'The remaining patterns', 8: 'Trees, graphs and DP in depth', 11: 'More arrays, strings and greedy',
  12: 'More stacks, intervals and binary search', 13: 'More linked lists', 14: 'More trees', 15: 'Heaps, tries and design', 16: 'More backtracking and graphs',
  17: 'More dynamic programming', 18: 'Bits and maths', 5: 'Hard problems',
};
export const stageOf = (guide, part) => guide.path.indexOf(part) + 2;
/** Questions in study order, so "next question" follows the path. */
export const studyOrder = (guide) => {
  const by = Object.fromEntries(guide.questions.map((q) => [q.n, q]));
  return guide.parts.flatMap((p) => p.questions.map((n) => by[n]));
};
