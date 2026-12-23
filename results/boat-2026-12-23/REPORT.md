# TLA+ model checker benchmark

3 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2026-12-23T03:03:41+0000.

Machine: AMD EPYC 4585PX 16-Core Processor, 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 6 Boat `large` VMs; all 3 checkers for each model ran interleaved on the same VM. Shards reported 2 distinct hardware configs: AMD EPYC (8c/8t, 16.8 GB, kernel 7.0.0-44-generic); AMD EPYC 4585PX 16-Core Processor (8c/8t, 16.8 GB, kernel 7.0.0-44-generic). Calibration loop time ranged from 0.144s to 0.171s. CPU steal (`%st`) ranged from 0.25% to 2.76%.

Load average before each run: median 2.9, highest 5.5, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 1.6, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 9.5x (25) | 10.1x (25) | 11.8x (25) |
| [Stateright-TLA](https://github.com/ANRGUSC/stateright-frontends) | Rust | interpreter | 25/25 | 0 | 1.8x (25) | 2.3x (25) | 2.8x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| everystate | 50.9x (1/1) | 7.4x (10/10) | 6.0x (5/5) | 6.3x (2/2) | 23.2x (5/5) | 7.2x (2/2) |
| Stateright-TLA | 10.2x (1/1) | 1.3x (10/10) | 1.8x (5/5) | 1.2x (2/2) | 3.1x (5/5) | 1.1x (2/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | everystate | Stateright-TLA | TLC |
|---|---|---|---|---|---|
| DiningPhilosophers | startup | 58 states |  |  |  |
| Queue | safety | 44,044 states |  |  |  |
| GameOfLife | safety | 65,536 states |  |  |  |
| Sailfish | safety | 109,604 states |  |  |  |
| Philosophers | safety | 128,889 states |  |  |  |
| SlushSmall | safety | 274,678 states |  |  |  |
| Commit | safety | 282,251 states |  |  |  |
| MCbtree | safety | 374,727 states |  |  |  |
| NanoMedium | safety | 530,587 states |  |  |  |
| MCBakery | safety | 655,200 states |  |  |  |
| MCLamportMutex | safety | 724,274 states |  |  |  |
| BinarySearch | liveness | 27,953 states |  |  |  |
| TokenRing | liveness | 46,656 states |  |  |  |
| ACP_SB | liveness | 54,944 states |  |  |  |
| EWD998PCal | liveness | 321,370 states |  |  |  |
| CoffeeCan1000 | liveness | 501,500 states |  |  |  |
| FastPaxos | symmetry | 25,617 states |  |  |  |
| MultiPaxosSmall | symmetry | 343,796 states |  |  |  |
| DieHard | violation | invariant violation |  |  |  |
| SlidingPuzzles | violation | invariant violation |  |  |  |
| CheckpointFailure | violation | invariant violation |  |  |  |
| Deadlock | violation | deadlock violation |  |  |  |
| ReplicatedLogLive | violation | liveness violation |  |  |  |
| PaxosCommit | large | 1,321,761 states |  |  |  |
| Philosophers7 | large | 14,267,241 states |  |  |  |

## Wall time in seconds, 1 worker

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | everystate | Stateright-TLA | TLC |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.01** | 0.05 | 0.47 |
| Queue | 44,044 | **0.02** | 0.11 | 0.47 |
| GameOfLife | 65,536 | **0.73** | 9.62 | 7.96 |
| Sailfish | 109,604 | **18.27** | 28.17 | 31.36 |
| Philosophers | 128,889 | **0.12** | 0.93 | 1.83 |
| SlushSmall | 274,678 | **1.16** | 5.30 | 6.43 |
| Commit | 282,251 | **0.36** | 4.08 | 5.43 |
| MCbtree | 374,727 | **0.73** | 14.15 | 22.65 |
| NanoMedium | 530,587 | **8.95** | 14.27 | 15.83 |
| MCBakery | 655,200 | **1.42** | 8.98 | 7.77 |
| MCLamportMutex | 724,274 | **3.43** | 12.30 | 11.15 |
| BinarySearch | 27,953 | 0.56 | **0.47** | 2.02 |
| TokenRing | 46,656 | **0.16** | 2.26 | 1.55 |
| ACP_SB | 54,944 | **0.10** | 0.41 | 1.01 |
| EWD998PCal | 321,370 | **14.98** | 18.99 | 26.84 |
| CoffeeCan1000 | 501,500 | **1.98** | 13.46 | 24.16 |
| FastPaxos | 25,617 | **1.43** | 12.77 | 21.57 |
| MultiPaxosSmall | 343,796 | **5.21** | 16.66 | 13.57 |
| DieHard | invariant | **0.00** | 0.04 | 0.42 |
| SlidingPuzzles | invariant | **0.62** | 1.39 | 1.15 |
| CheckpointFailure | invariant | **2.67** | 20.83 | 12.45 |
| Deadlock | deadlock | **0.00** | 0.03 | 0.36 |
| ReplicatedLogLive | liveness | **0.01** | 0.15 | 0.77 |
| PaxosCommit | 1,321,761 | **16.46** | 70.13 | 95.02 |
| Philosophers7 | 14,267,241 | **15.53** | 145 | 140 |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | everystate | Stateright-TLA | TLC |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.01** | 0.04 | 0.52 |
| Queue | 44,044 | **0.02** | 0.07 | 0.59 |
| GameOfLife | 65,536 | **0.29** | 3.33 | 3.38 |
| Sailfish | 109,604 | **5.92** | 10.06 | 12.37 |
| Philosophers | 128,889 | **0.07** | 0.33 | 0.91 |
| SlushSmall | 274,678 | **0.45** | 1.37 | 4.39 |
| Commit | 282,251 | **0.18** | 1.10 | 2.46 |
| MCbtree | 374,727 | **0.31** | 3.70 | 7.14 |
| NanoMedium | 530,587 | **2.33** | 4.52 | 5.41 |
| MCBakery | 655,200 | **0.86** | 4.11 | 6.49 |
| MCLamportMutex | 724,274 | **1.14** | 3.78 | 4.87 |
| BinarySearch | 27,953 | 1.27 | **0.39** | 2.03 |
| TokenRing | 46,656 | **0.05** | 2.00 | 1.17 |
| ACP_SB | 54,944 | **0.06** | 0.17 | 0.89 |
| EWD998PCal | 321,370 | **4.21** | 5.34 | 8.42 |
| CoffeeCan1000 | 501,500 | **1.53** | 12.21 | 14.20 |
| FastPaxos | 25,617 | **0.56** | 4.79 | 7.33 |
| MultiPaxosSmall | 343,796 | **2.12** | 4.74 | 5.90 |
| DieHard | invariant | **0.01** | 0.04 | 0.50 |
| SlidingPuzzles | invariant | **0.24** | 0.48 | 0.82 |
| CheckpointFailure | invariant | **1.03** | 8.16 | 4.93 |
| Deadlock | deadlock | **0.00** | 0.04 | 0.33 |
| ReplicatedLogLive | liveness | **0.01** | 0.16 | 0.76 |
| PaxosCommit | 1,321,761 | **4.92** | 18.43 | 23.34 |
| Philosophers7 | 14,267,241 | **6.89** | 46.93 | 64.53 |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | everystate | Stateright-TLA | TLC |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.01** | 0.05 | 0.52 |
| Queue | 44,044 | **0.02** | 0.05 | 0.52 |
| GameOfLife | 65,536 | **0.23** | 2.20 | 2.67 |
| Sailfish | 109,604 | **3.23** | 6.79 | 7.01 |
| Philosophers | 128,889 | **0.05** | 0.21 | 1.20 |
| SlushSmall | 274,678 | **0.36** | 0.87 | 7.00 |
| Commit | 282,251 | **0.15** | 0.73 | 2.25 |
| MCbtree | 374,727 | **0.20** | 2.03 | 5.78 |
| NanoMedium | 530,587 | **1.45** | 2.68 | 5.91 |
| MCBakery | 655,200 | **0.51** | 4.38 | 4.76 |
| MCLamportMutex | 724,274 | **0.80** | 2.14 | 4.52 |
| BinarySearch | 27,953 | 1.28 | **0.41** | 2.08 |
| TokenRing | 46,656 | **0.05** | 1.99 | 1.15 |
| ACP_SB | 54,944 | **0.05** | 0.14 | 1.09 |
| EWD998PCal | 321,370 | **2.12** | 2.68 | 5.68 |
| CoffeeCan1000 | 501,500 | **1.75** | 10.90 | 13.42 |
| FastPaxos | 25,617 | **0.35** | 2.86 | 5.43 |
| MultiPaxosSmall | 343,796 | **1.31** | 2.79 | 4.83 |
| DieHard | invariant | **0.01** | 0.05 | 0.48 |
| SlidingPuzzles | invariant | **0.18** | 0.32 | 0.97 |
| CheckpointFailure | invariant | **0.64** | 5.14 | 4.17 |
| Deadlock | deadlock | **0.01** | 0.03 | 0.38 |
| ReplicatedLogLive | liveness | **0.01** | 0.15 | 0.57 |
| PaxosCommit | 1,321,761 | **3.08** | 10.79 | 16.79 |
| Philosophers7 | 14,267,241 | **5.50** | 27.03 | 62.84 |

## Peak memory in MB, 1 worker

| Model | everystate | Stateright-TLA | TLC |
|---|---:|---:|---:|
| DiningPhilosophers | 12 | 14 | 145 |
| Queue | 16 | 26 | 176 |
| GameOfLife | 43 | 94 | 1,502 |
| Sailfish | 84 | 108 | 1,620 |
| Philosophers | 18 | 28 | 434 |
| SlushSmall | 31 | 49 | 1,347 |
| Commit | 33 | 69 | 1,266 |
| MCbtree | 37 | 78 | 1,616 |
| NanoMedium | 189 | 257 | 1,616 |
| MCBakery | 62 | 474 | 1,591 |
| MCLamportMutex | 71 | 103 | 1,617 |
| BinarySearch | 125 | 66 | 684 |
| TokenRing | 29 | 265 | 453 |
| ACP_SB | 16 | 24 | 291 |
| EWD998PCal | 57 | 120 | 1,844 |
| CoffeeCan1000 | 198 | 1,545 | 1,880 |
| FastPaxos | 22 | 23 | 1,495 |
| MultiPaxosSmall | 100 | 119 | 1,603 |
| DieHard | 12 | 13 | 119 |
| SlidingPuzzles | 15 | 16 | 422 |
| CheckpointFailure | 45 | 100 | 1,574 |
| Deadlock | 12 | 14 | 122 |
| ReplicatedLogLive | 14 | 18 | 185 |
| PaxosCommit | 304 | 431 | 1,797 |
| Philosophers7 | 463 | 1,442 | 2,165 |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| everystate | 3.5x | 1.1x | 7.1x | 11 |
| Stateright-TLA | 4.7x | 1.2x | 7.1x | 11 |
| TLC | 2.5x | 0.9x | 5.7x | 11 |

## Every cell that was not correct

None.

## Run-to-run spread

For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.

| Checker | Median spread | Cells |
|---|---:|---:|
| everystate | 49% | 75 |
| Stateright-TLA | 43% | 75 |
| TLC | 65% | 75 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| everystate | npm everystate@0.4.13 | everystate 0.4.13 (npm) |
| Stateright-TLA | tla-v0.1.0 (c0195f5); parser and evaluator from tlx 0.3.0 | stateright-tla tla-v0.1.0 (c0195f5ed41499d4941ef5d06add9ab88f2af316) |
| TLC | v1.8.0 (tla2tools.jar), Temurin JDK 25.0.5.1+2 | TLC 1.8.0 |

- Models `examples`: https://github.com/tlaplus/Examples at `ca168055339d5cbcee95b7eefcb97c1ee59f9914`
- Models `tla-ts`: https://github.com/aidenybai/tla-ts at `82f0499a9a835079c36eb63eba480a1b9ba0a6fb`

## Checkers that could not take part

- **bboxy450-tlc**: bboxy450-tlc (https://github.com/bboxy450/bboxy450-tlc) is a Rust library. It checks models that are ([details](../../checkers/bboxy450-tlc/EXCLUDED.md))
- **formal-verification**: `danialhasan/formal-verification` is the predecessor repository of `danialhasan/fasttlc`, not a ([details](../../checkers/formal-verification/EXCLUDED.md))
- **jdanger-tla-mc**: `launchdarkly-labs/jdanger-tla-mc` is a copy of `ddalton/tla-mc`, not a separate checker. It builds and ([details](../../checkers/jdanger-tla-mc/EXCLUDED.md))
- **spectacle**: Spectacle (https://github.com/will62794/spectacle) is a browser app for exploring TLA+ specs. Its ([details](../../checkers/spectacle/EXCLUDED.md))
- **tla2**: tla2 (https://github.com/joweeba/tla2, "TLA2 0.9.1" by Andrew Yates) has a `tla2 check` command for ([details](../../checkers/tla2/EXCLUDED.md))
- **tlzig**: tlzig (https://github.com/pfeodrippe/tlzig) has a command that checks a `.tla` file with a `.cfg` file ([details](../../checkers/tlzig/EXCLUDED.md))
