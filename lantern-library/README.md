# Lantern Library

**Problem 01 · Business operations**  
**Track 05 · Best RL environment**

Can a single projection kit go to the school on Friday and the annex on Thursday? The cinema desk needs a night for inspection. A promise to one venue can quietly cost two others their screenings. Lantern Library lets a planning agent try six nights of equipment loans and see exactly which promises it kept.

[Download the two-minute demo](./Lantern-demo.mp4) · [Browser app](./Lantern.html) · [Example actions and scores](./examples.json)

## Two-minute walkthrough

Save the raw Lantern.html file and open it locally in a modern browser. The app runs entirely from this one file. Select Hard, then Largest first. The mandatory shows are booked, yet only 200 seats are served. Choose Plan. Assigning School to Cedar and Loft to Birch opens two screenings for 110 extra viewers. This is the widest gap in the 70 difficult cases.

On Plan, select Arcade. Change the turnout estimate to 48, 49 and 80. At 49, Arcade replaces Annex on night four. At 80, the best attainable total is 342. The browser computes this from the requests on each change. Reset restores the original case. The companion MP4 presents actual captured browser states and local test reports as an edited, silent walkthrough.

## Environment and agent

The Python environment exposes the public requests, kit capabilities, inspection rule and blocked nights. A policy returns an ordered array of booking actions and a final finish action. The episode has a terminal reward. A legal schedule with every mandatory booking earns the fraction of the optimal audience it serves. A full pass requires reaching the optimum. An invalid episode earns zero. The reference agent uses memoized search over bookings and blocked nights. The comparison policy keeps fixed commitments first and then considers larger audiences first. The environment is synthetic and the reference policy is deterministic. No learned model, hosted inference or actual reservations are involved.

## Hallucination controls

The Python replay accepts only known venues, valid kit capabilities and requested evenings. It checks maintenance dates, consecutive loans, repeated bookings and promised screenings. A finish action cannot supply its own score. A separate solver enumerates feasible sets for each kit and combines nonoverlapping sets to establish the achievable total. The replay derives audience counts from the original requests. Future AGI Agent Learning Kit checks the canonical delivery notes for each required show and the target audience. Text matching alone cannot validate scheduling feasibility.

## Reproduce offline

The simulation uses the Python standard library. The browser uses plain HTML, CSS and JavaScript. The evaluation uses Node.js with the included local evaluator from @future-agi/agent-learning-kit 0.4.1. Tested on Python 3.13.5 and Node.js 24.18.0. This project lives in the lantern-library folder on the lantern-library branch. Run from that folder without API keys or a server. Download just the project with the following optional sparse checkout or use GitHub’s ZIP and open the folder on this branch.

    git clone --depth=1 --branch lantern-library --single-branch --sparse https://github.com/kirito488/stm32-final-review.git lantern-review
    cd lantern-review
    git sparse-checkout set lantern-library
    cd lantern-library

To test and regenerate the data (including tasks.json and logs.json for the last step), run these commands in sequence.

    python -B lantern.py 3 31150 observe
    python -B lantern.py 3 31150 planner
    python -B lantern.py 3 31150 greedy
    python -B lantern.py 3 31150 claim
    python -B verify.py
    node check-alk.mjs

For a custom policy, pipe a JSON array to the replay option. Each booking has exactly four fields, for example {"op":"book","request":"Pier","kit":"Amber","day":2}. End with {"op":"finish"}. Replace the seed with another integer to generate a new case. The observation omits reference answers.

The verification script rebuilds tasks.json, logs.json, examples.json and summary.json. The final command prints JSON. Compare its totals to [alk-totals.json](alk-totals.json). The selected examples and the browser are only for exploration. Use the Python environment for scoring.

| Policy | Easy | Medium | Hard | Total |
| --- | ---: | ---: | ---: | ---: |
| Plan | 70 | 70 | 70 | 210 |
| Largest first | 65 | 41 | 25 | 131 |
| Do nothing | 0 | 0 | 0 | 0 |
| Claim points | 0 | 0 | 0 | 0 |

Each difficulty has 70 cases. We also tested 600 malformed traces and 70 altered schedules. The local evaluator checked 2,520 criteria over 840 dispatch notes. The four pass totals agree with the independent replay on these generated outputs. These are local results. No remote trace, organizer score or bonus has been established.

## Scope and evaluation limits

This is a small single-decision environment with a structured plan as the action. It has no external booking system. The goals assume perfect turnout information. The exact policy scales to these short instances only. The three interactive examples were selected to illustrate difficult cases. They are not a random sample of the evaluation set.

## Third-party components

The included subset of Future AGI Agent Learning Kit retains its original code, LICENSE and NOTICE under local-eval/vendor/agent-learning-kit. See local-eval/registry.json for package provenance. All examples are synthetic. Third-party licensing applies to the included dependency.
