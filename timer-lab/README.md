# Between two edges

**A pulse starts at 990 and ends at 10. Is it 20 ticks wide?**

With auto-reload 999, a maximum of 1,019 ticks and a minimum of 1, yes. Increase just the maximum to 1,020 and the same observations fit two durations. Even a perfectly replayable retrieval leaves the ambiguity intact.

Open **index.html** offline. Click the 19, 1,019 and 1,020 presets to see inconsistent, unique and ambiguous observations. The counter crosses zero once for 20 ticks and twice for 1,020. The bars compare candidate widths to the upper bound. The large-window preset uses exact integers.

## Review without installing packages

Use Node 24 for the local lab.

    node lab.mjs 999 990 10 1 1020
    node lab.mjs 999 990 10 1 1019
    node lab.mjs 999 990 10 1 19
    node lab.mjs

Arguments are ARR, initial capture, final capture and inclusive minimum and maximum ticks. The solver counts the possibilities with integer arithmetic and returns the earliest two witnesses at most. The test simulates the register one tick at a time, explicitly resetting it after ARR. It checks all start and end values for ARR 1 through 10 and all positive windows up to three periods (186,411 windows), plus invalid inputs and very large numbers.

## Replay the archived query

From this directory, install the pinned packages once with npm ci --ignore-scripts --no-audit --no-fund. All of the following commands then run locally.

    node node_modules/@knolo/cli/bin/knolo.mjs verify release/skills.v5
    node node_modules/@knolo/cli/bin/knolo.mjs receipt verify release/query.json --pack release/skills.v5
    node node_modules/@knolo/cli/bin/knolo.mjs receipt cite release/query.json --pack release/skills.v5

Compare the two JSON results with release/verify.json and release/cite.json. The archived query is "capture ambiguity". It targets the skills image under the box:reader principal. Caller data is redacted.

| Archived image pin | Value |
| --- | --- |
| sha256 | 13e156032e31efba487c6c406fe38621d8c8dd9f77c597c851e54ff9233413b4 |
| stateRoot | sha256-5d7133d74e1c79e550e240ad5165b3d21c59c9ebbb2ace26511acc4684408824 |

The receipt checks integrity and replay of the recorded query. The independent simulation checks the timer arithmetic. Neither validates the configuration or accuracy of a physical board.

## Build and mount a fresh image

    node build.mjs

The script creates a fresh sibling trial directory. Run from a writable parent. It uses an isolated home, three original synthetic skills, no transcripts or private directories, local stdio and no model. It builds with @knolo/box 0.1.2, verifies and mounts via @knolo/cli 6.2.11, queries @knolo/mcp 0.2.4 and checks the top hits for **capture ambiguity**, **clock conversion** and **edge preflight**. It exports, verifies and cites the first query. The new release directory travels together. Fresh runs may have distinct receipt IDs and bundle hashes. Keep the original archive together for comparison.

## Agent handoff

Before answering a width question, check edge preflight. Obtain independent bounds. For no fit, request a configuration check. For multiple fits, show both traces and ask for synchronized overflow counts or tighter bounds. For a single fit, use clock conversion only if the active prescaler and input frequency are known. This lab assumes stable continuous upcount and a positive separation in ticks. Equal register readings can also represent sub-tick separation outside this model.

Created for the Knolo Open-Source Challenge, lane 3. All teaching notes and examples are synthetic. Apache-2.0 applies to this contribution. Dependencies retain their respective licenses.
