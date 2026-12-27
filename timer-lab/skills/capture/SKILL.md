# Capture ambiguity | a single pair of timestamps

A timer in continuous upcount mode visits 0 through ARR inclusive. Given two captures a and b from a stable timer, let M = ARR + 1. In whole ticks the possible positive intervals are r + k*M, with r = (b - a + M) mod M and k a nonnegative integer. Exclude zero only when the experiment guarantees at least one tick. k counts extra complete periods beyond the residue, not necessarily physical crossings of zero.

Before reporting a duration, request independently justified inclusive lower and upper bounds in ticks. Intersect that window with the progression. No candidate means incompatible assumptions. One gives a unique tick count. Two or more require abstention and two explicit witness traces. Without a finite upper bound there are infinitely many candidates. Ask for a tighter window or synchronized overflow counts. Never assume a single wrap just because b < a.

Example: ARR 999, captures 990 and 10, bounds 1 through 1020. Both 20 and 1020 ticks end at 10. A bound of 1019 excludes the latter. Check independently with node lab.mjs 999 990 10 1 1020.
