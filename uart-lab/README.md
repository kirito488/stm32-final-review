# The missing stop bit

**A receiver reads 0x80 when the sender sent 0x00. Why does the framing flag appear only the second time?**

Open **index.html** from a local copy of this folder. No server or installation is needed. Compare **Isolated byte** and **Back to back**. Select D7 or Stop to see the exact slot that the receiver sampled. **On an edge** moves a sample onto a transition. **Match RX to TX** fixes the mismatch.

| TX → RX (baud) | After 0x00 | Reconstructed byte | Stop sample | Observation |
| --- | --- | --- | --- | --- |
| 9600 → 9000 | Idle | 0x80 | High | Silent data error |
| 9600 → 9000 | 0x55 | 0x80 | Low | Framing error |
| 9600 → 9120 | 0x55 | 0x00 | Unknown | Exactly on a falling edge |
| 9600 → 9600 | 0x55 | 0x00 | High | Matches |

At 9000 baud, D7 samples the high stop bit at 136/15 transmitter bit periods. The stop check at 152/15 sees whatever follows that bit. A gap keeps the line high. A new start bit pulls it low. Both produce the same data bits.

## Three questions for an agent

| Ask in Knolo | Source | Recorded query | Verify | Cite |
| --- | --- | --- | --- | --- |
| framing witness | [Counterexample](skills/framing/SKILL.md) | [Bundle](release/query.json) | [Output](release/verify.json) | [Output](release/cite.json) |
| sampling margin | [Timing bound](skills/sampling/SKILL.md) | [Bundle](release/sampling/query.json) | [Output](release/sampling/verify.json) | [Output](release/sampling/cite.json) |
| bench checklist | [Measurements](skills/bench/SKILL.md) | [Bundle](release/bench/query.json) | [Output](release/bench/verify.json) | [Output](release/bench/cite.json) |

If someone reports a framing flag only during a burst, request the actual clock rates, data pattern and gap. Retrieve the witness and compute both traces. Use the margin to check whether the sampled positions explain the observation. Ask for the bench measurements before diagnosing a board. The receipt establishes which text was retrieved. The model supplies a conditional prediction. Only measurements can establish what happened on the wire.

## Review locally

Run from this directory with Node 24. The first command has no package dependencies.

    node test.cjs
    npm ci --ignore-scripts --no-audit --no-fund
    node replay.mjs
    node build.mjs

The test compares the model against a separate event simulator. It covers all 256 input bytes, three distinguishable tails and 31 RX/TX ratios, including every reachable sampling boundary and a representative between adjacent boundaries. That is 23,808 frames. The counts describe test coverage, not estimated failure rates.

Replay checks the archived V5 image and all three redacted receipts. It compares the verification and citation results with the saved JSON, checks retrieved content against the source notes and runs the two witness cases. To verify the first bundle manually after installation, run

    node node_modules/@knolo/cli/bin/knolo.mjs verify release/skills.v5
    node node_modules/@knolo/cli/bin/knolo.mjs receipt verify release/query.json --pack release/skills.v5
    node node_modules/@knolo/cli/bin/knolo.mjs receipt cite release/query.json --pack release/skills.v5

| Archived [Knowledge Image](release/skills.v5) | Pin |
| --- | --- |
| sha256 | 3bc7ba2000690eb56baf33d15f52fb68a0b7d111cfaa5083bef0dacb069e0d5e |
| stateRoot | sha256-56945d315a41801504267497e0c4f2b5f455eb64bfc73d8ac6b7e9e736ebcae6 |

The build creates a new sibling trial folder in a writable parent, uses an isolated home and packs only synthetic notes with @knolo/box 0.1.2. It verifies and pins the mount with @knolo/cli 6.2.11, queries @knolo/mcp 0.2.4 over local stdio, and exports, verifies and cites each result. Run **node replay.mjs "PATH"** with the printed release directory to check that fresh set. Fresh receipts have their own identifiers and bundle hashes. Keep each set together.

## Scope

The single-frame, idle-high 8N1 model starts exactly on the falling edge. TX and RX are integer baud rates from 1,200 through 1,000,000, with RX/TX between 0.85 and 1.15. Sampling decisions use integer ticks. The waveform shows the first twelve transmitted bit periods. The next frame only supplies line levels. There is no recovery model, majority vote, jitter or analog threshold. A UART may drop a byte after a framing error.

All examples are synthetic. This contribution is licensed under [Apache-2.0](LICENSE). Dependencies retain their respective licenses. Knolo Open-Source Challenge, lane 3.
