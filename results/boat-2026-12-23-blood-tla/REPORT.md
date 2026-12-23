# TLA+ model checker benchmark

3 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2026-12-23T20:14:15+0000.

Machine: AMD EPYC, 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 4 Boat `large` VMs; all 3 checkers for each model ran interleaved on the same VM. All shards reported the same CPU model, core count, RAM, and kernel. Calibration loop time ranged from 0.132s to 0.163s. CPU steal (`%st`) ranged from 0.18% to 1.98%.

Load average before each run: median 2.8, highest 5.0, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 0.9, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [blood-tla](https://github.com/BeLazy167/blood-tla) | Blood | jit | 25/25 | 0 | 162x (25) | - | - |
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 9.5x (25) | 9.7x (25) | 11.6x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| blood-tla | 136x (1/1) | 193x (10/10) | 163x (5/5) | 115x (2/2) | 120x (5/5) | 225x (2/2) |
| everystate | 76.5x (1/1) | 7.1x (10/10) | 5.6x (5/5) | 6.1x (2/2) | 24.9x (5/5) | 7.6x (2/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | blood-tla | everystate | TLC |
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

| Model | Distinct states | blood-tla | everystate | TLC |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.00** | 0.01 | 0.54 |
| Queue | 44,044 | **0.00** | 0.04 | 0.86 |
| GameOfLife | 65,536 | **0.01** | 0.80 | 8.98 |
| Sailfish | 109,604 | **0.10** | 17.42 | 26.39 |
| Philosophers | 128,889 | **0.01** | 0.15 | 1.77 |
| SlushSmall | 274,678 | **0.03** | 1.13 | 4.78 |
| Commit | 282,251 | **0.03** | 0.27 | 4.32 |
| MCbtree | 374,727 | **0.09** | 0.66 | 20.60 |
| NanoMedium | 530,587 | **0.10** | 7.40 | 12.86 |
| MCBakery | 655,200 | **0.07** | 1.50 | 8.94 |
| MCLamportMutex | 724,274 | **0.07** | 3.07 | 9.67 |
| BinarySearch | 27,953 | **0.01** | 0.60 | 1.85 |
| TokenRing | 46,656 | **0.01** | 0.20 | 1.93 |
| ACP_SB | 54,944 | **0.01** | 0.09 | 0.82 |
| EWD998PCal | 321,370 | **0.60** | 18.66 | 32.13 |
| CoffeeCan1000 | 501,500 | **0.06** | 2.69 | 31.54 |
| FastPaxos | 25,617 | **0.07** | 1.58 | 20.48 |
| MultiPaxosSmall | 343,796 | **0.38** | 6.13 | 17.67 |
| DieHard | invariant | **0.00** | 0.00 | 0.31 |
| SlidingPuzzles | invariant | **0.02** | 0.69 | 1.28 |
| CheckpointFailure | invariant | **0.10** | 2.81 | 11.92 |
| Deadlock | deadlock | **0.00** | 0.01 | 0.44 |
| ReplicatedLogLive | liveness | **0.01** | 0.01 | 0.58 |
| PaxosCommit | 1,321,761 | **0.21** | 11.28 | 83.34 |
| Philosophers7 | 14,267,241 | **1.07** | 17.41 | 135 |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | everystate | TLC |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | **0.01** | 0.49 |
| Queue | 44,044 | not run | **0.03** | 0.76 |
| GameOfLife | 65,536 | not run | **0.31** | 3.28 |
| Sailfish | 109,604 | not run | **4.97** | 8.33 |
| Philosophers | 128,889 | not run | **0.08** | 1.25 |
| SlushSmall | 274,678 | not run | **0.39** | 2.35 |
| Commit | 282,251 | not run | **0.14** | 1.73 |
| MCbtree | 374,727 | not run | **0.31** | 6.82 |
| NanoMedium | 530,587 | not run | **2.24** | 4.56 |
| MCBakery | 655,200 | not run | **0.96** | 6.62 |
| MCLamportMutex | 724,274 | not run | **0.97** | 3.68 |
| BinarySearch | 27,953 | not run | **1.26** | 2.20 |
| TokenRing | 46,656 | not run | **0.09** | 1.63 |
| ACP_SB | 54,944 | not run | **0.04** | 0.69 |
| EWD998PCal | 321,370 | not run | **5.24** | 10.45 |
| CoffeeCan1000 | 501,500 | not run | **2.11** | 16.02 |
| FastPaxos | 25,617 | not run | **0.52** | 7.12 |
| MultiPaxosSmall | 343,796 | not run | **2.94** | 6.64 |
| DieHard | invariant | not run | **0.00** | 0.34 |
| SlidingPuzzles | invariant | not run | **0.27** | 1.11 |
| CheckpointFailure | invariant | not run | **1.12** | 5.38 |
| Deadlock | deadlock | not run | **0.01** | 0.47 |
| ReplicatedLogLive | liveness | not run | **0.01** | 0.66 |
| PaxosCommit | 1,321,761 | not run | **3.81** | 22.20 |
| Philosophers7 | 14,267,241 | not run | **9.14** | 53.07 |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | everystate | TLC |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | **0.01** | 0.48 |
| Queue | 44,044 | not run | **0.03** | 0.76 |
| GameOfLife | 65,536 | not run | **0.20** | 2.84 |
| Sailfish | 109,604 | not run | **2.90** | 5.41 |
| Philosophers | 128,889 | not run | **0.08** | 1.34 |
| SlushSmall | 274,678 | not run | **0.23** | 2.14 |
| Commit | 282,251 | not run | **0.10** | 1.80 |
| MCbtree | 374,727 | not run | **0.18** | 5.25 |
| NanoMedium | 530,587 | not run | **1.46** | 4.38 |
| MCBakery | 655,200 | not run | **0.65** | 6.30 |
| MCLamportMutex | 724,274 | not run | **0.53** | 3.62 |
| BinarySearch | 27,953 | not run | **1.42** | 2.11 |
| TokenRing | 46,656 | not run | **0.07** | 1.92 |
| ACP_SB | 54,944 | not run | **0.04** | 0.71 |
| EWD998PCal | 321,370 | not run | **2.96** | 8.95 |
| CoffeeCan1000 | 501,500 | not run | **2.25** | 16.74 |
| FastPaxos | 25,617 | not run | **0.35** | 4.78 |
| MultiPaxosSmall | 343,796 | not run | **1.76** | 5.82 |
| DieHard | invariant | not run | **0.00** | 0.34 |
| SlidingPuzzles | invariant | not run | **0.20** | 1.28 |
| CheckpointFailure | invariant | not run | **0.68** | 3.84 |
| Deadlock | deadlock | not run | **0.01** | 0.50 |
| ReplicatedLogLive | liveness | not run | **0.01** | 0.65 |
| PaxosCommit | 1,321,761 | not run | **2.24** | 14.09 |
| Philosophers7 | 14,267,241 | not run | **5.35** | 54.38 |

## Peak memory in MB, 1 worker

| Model | blood-tla | everystate | TLC |
|---|---:|---:|---:|
| DiningPhilosophers | 4 | 12 | 145 |
| Queue | 5 | 16 | 175 |
| GameOfLife | 10 | 43 | 1,497 |
| Sailfish | 31 | 83 | 1,582 |
| Philosophers | 10 | 18 | 436 |
| SlushSmall | 32 | 31 | 1,347 |
| Commit | 28 | 33 | 1,251 |
| MCbtree | 45 | 37 | 1,580 |
| NanoMedium | 89 | 189 | 1,616 |
| MCBakery | 31 | 62 | 1,606 |
| MCLamportMutex | 35 | 73 | 1,613 |
| BinarySearch | 9 | 125 | 684 |
| TokenRing | 8 | 29 | 449 |
| ACP_SB | 6 | 16 | 289 |
| EWD998PCal | 53 | 57 | 1,837 |
| CoffeeCan1000 | 47 | 198 | 1,841 |
| FastPaxos | 55 | 22 | 1,517 |
| MultiPaxosSmall | 103 | 100 | 1,594 |
| DieHard | 4 | 12 | 119 |
| SlidingPuzzles | 8 | 15 | 415 |
| CheckpointFailure | 35 | 45 | 1,563 |
| Deadlock | 3 | 12 | 122 |
| ReplicatedLogLive | 4 | 14 | 188 |
| PaxosCommit | 119 | 304 | 1,844 |
| Philosophers7 | 443 | 463 | 2,195 |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| everystate | 3.6x | 1.2x | 6.3x | 11 |
| TLC | 2.8x | 1.4x | 5.9x | 11 |

## Every cell that was not correct

None.

## Run-to-run spread

For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.

| Checker | Median spread | Cells |
|---|---:|---:|
| blood-tla | 41% | 25 |
| everystate | 36% | 75 |
| TLC | 36% | 75 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| blood-tla | v0.1.0 (52f68b6) | blood-tla v0.1.0 (52f68b6) |
| everystate | npm everystate@0.4.13 | everystate 0.4.13 (npm) |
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
