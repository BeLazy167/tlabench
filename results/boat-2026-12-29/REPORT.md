# TLA+ model checker benchmark

10 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2026-12-29T19:55:06+0000.

Machine: AMD EPYC (Zen 5, family 26 model 2), 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 10 Boat `large` VMs; all 10 checkers for each model ran interleaved on the same VM. Shards reported 2 distinct hardware configs: AMD EPYC (Zen 5, family 26 model 2) (8c/8t, 16.8 GB, kernel 7.0.0-44-generic); AMD EPYC (Zen 5, family 26 model 68) (8c/8t, 16.8 GB, kernel 7.0.0-44-generic). Calibration loop time ranged from 0.142s to 0.169s. CPU steal (`%st`) ranged from 0.01% to 1.74%.

Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s.

15 attempts did not pass the acceptance rule of this run and do not count: PaxosCommit 1, Sailfish 2, NanoMedium 1, GameOfLife 1, SlushSmall 2, Philosophers 1, Deadlock 7.

The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and TLC, everystate and fasttlc, which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker. On EWD998PCal the comparison uses only TLC and everystate, because fasttlc did not get it right. The owner of this benchmark accepted Sailfish (1.41 times, with CPU steal of 0.20%; it was stopped early, so some cells have 4 runs instead of 5) and NanoMedium (0.79 times, with CPU steal of 1.02%) as exceptions after the times were seen.

Load average before each run: median 1.9, highest 6.8, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 1.3, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [tlx](https://github.com/tlaplus-x/tlx) | Rust | jit | 25/25 | 0 | 12.9x (25) | 12.4x (25) | 14.2x (25) |
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 9.6x (25) | 8.7x (25) | 11.3x (25) |
| [tla-ts (Node)](https://github.com/aidenybai/tla-ts) | TypeScript | interpreter | 25/25 | 0 | 4.4x (25) | 3.3x (25) | 2.9x (25) |
| [tla-ts (Bun)](https://github.com/aidenybai/tla-ts) | TypeScript | interpreter | 25/25 | 0 | 3.7x (25) | 2.5x (25) | 2.2x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |
| [tlc-static](https://github.com/yashikota/tlc-static) | Java (GraalVM native-image) | interpreter | 25/25 | 0 | 0.6x (25) | 0.6x (25) | 0.8x (25) |
| [fasttlc](https://github.com/danialhasan/fasttlc) | Rust | interpreter | 24/25 | 0 | 10.2x (24) | 10.2x (24) | 11.6x (24) |
| [tlac](https://github.com/sedited/tlac) | Java + C | aot | 21/25 | 0 | 22.7x (21) | 25.5x (21) | 34.0x (21) |
| [diodor](https://github.com/enode/diodor) | Rust | interpreter | 20/25 | 0 | 11.0x (20) | 10.1x (20) | 11.6x (20) |
| [AemiFormal](https://github.com/g-cqd/AemiFormal) | Swift | interpreter | 0/25 | 0 | - | - | - |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| tlx | 17.9x (1/1) | 12.3x (10/10) | 13.1x (5/5) | 12.1x (2/2) | 12.2x (5/5) | 17.1x (2/2) |
| everystate | 84.5x (1/1) | 6.7x (10/10) | 6.0x (5/5) | 6.9x (2/2) | 26.9x (5/5) | 6.6x (2/2) |
| tla-ts (Node) | 2.3x (1/1) | 4.9x (10/10) | 3.9x (5/5) | 8.4x (2/2) | 2.6x (5/5) | 8.7x (2/2) |
| tla-ts (Bun) | 1.5x (1/1) | 4.5x (10/10) | 3.3x (5/5) | 7.1x (2/2) | 1.8x (5/5) | 9.0x (2/2) |
| tlc-static | 4.4x (1/1) | 0.4x (10/10) | 0.3x (5/5) | 0.5x (2/2) | 1.8x (5/5) | 0.4x (2/2) |
| fasttlc | 46.5x (1/1) | 10.8x (10/10) | 8.7x (4/5) | 2.1x (2/2) | 14.2x (5/5) | 10.0x (2/2) |
| tlac | 79.1x (1/1) | 18.5x (10/10) | 16.0x (3/5) | 33.4x (2/2) | 41.6x (3/5) | 15.8x (2/2) |
| diodor | 96.9x (1/1) | 7.6x (9/10) | 7.7x (3/5) | 25.8x (1/2) | 22.6x (4/5) | 5.0x (2/2) |
| AemiFormal | - (0/1) | - (0/10) | - (0/5) | - (0/2) | - (0/5) | - (0/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | tlx | everystate | tla-ts (Node) | tla-ts (Bun) | TLC | tlc-static | fasttlc | tlac | diodor | AemiFormal |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DiningPhilosophers | startup | 58 states |  |  |  |  |  |  |  |  |  | error |
| Queue | safety | 44,044 states |  |  |  |  |  |  |  |  |  | error |
| GameOfLife | safety | 65,536 states |  |  |  |  |  |  |  |  |  | error |
| Sailfish | safety | 109,604 states |  |  |  |  |  |  |  |  |  | error |
| Philosophers | safety | 128,889 states |  |  |  |  |  |  |  |  |  | error |
| SlushSmall | safety | 274,678 states |  |  |  |  |  |  |  |  |  | error |
| Commit | safety | 282,251 states |  |  |  |  |  |  |  |  |  | error |
| MCbtree | safety | 374,727 states |  |  |  |  |  |  |  |  |  | error |
| NanoMedium | safety | 530,587 states |  |  |  |  |  |  |  |  |  | error |
| MCBakery | safety | 655,200 states |  |  |  |  |  |  |  |  | error | error |
| MCLamportMutex | safety | 724,274 states |  |  |  |  |  |  |  |  |  | error |
| BinarySearch | liveness | 27,953 states |  |  |  |  |  |  |  |  | error | error |
| TokenRing | liveness | 46,656 states |  |  |  |  |  |  |  | error |  | error |
| ACP_SB | liveness | 54,944 states |  |  |  |  |  |  |  |  |  | error |
| EWD998PCal | liveness | 321,370 states |  |  |  |  |  |  | error | error | error | error |
| CoffeeCan1000 | liveness | 501,500 states |  |  |  |  |  |  |  |  |  | error |
| FastPaxos | symmetry | 25,617 states |  |  |  |  |  |  |  |  |  | error |
| MultiPaxosSmall | symmetry | 343,796 states |  |  |  |  |  |  |  |  | error | error |
| DieHard | violation | invariant violation |  |  |  |  |  |  |  |  |  | error |
| SlidingPuzzles | violation | invariant violation |  |  |  |  |  |  |  | error |  | error |
| CheckpointFailure | violation | invariant violation |  |  |  |  |  |  |  |  |  | error |
| Deadlock | violation | deadlock violation |  |  |  |  |  |  |  |  |  | error |
| ReplicatedLogLive | violation | liveness violation |  |  |  |  |  |  |  | error | error | error |
| PaxosCommit | large | 1,321,761 states |  |  |  |  |  |  |  |  |  | error |
| Philosophers7 | large | 14,267,241 states |  |  |  |  |  |  |  |  |  | error |

## Wall time in seconds, 1 worker

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | tlx | everystate | tla-ts (Node) | tla-ts (Bun) | TLC | tlc-static | fasttlc | tlac | diodor | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | 0.03 | 0.01 | 0.23 | 0.35 | 0.52 | 0.12 | 0.01 | 0.01 | **0.01** | error |
| Queue | 44,044 | 0.06 | 0.03 | 0.29 | 0.36 | 0.53 | 0.93 | **0.01** | 0.01 | 0.04 | error |
| GameOfLife | 65,536 | 0.25 | 0.76 | 0.70 | 1.05 | 7.83 | 39.59 | **0.01** | 0.49 | 2.15 | error |
| Sailfish | 109,604 | 7.99 | 22.71 | 9.47 | 7.66 | 30.91 | 116 | 28.63 | 8.03 | **2.03** | error |
| Philosophers | 128,889 | 0.09 | 0.11 | 0.31 | 0.36 | 1.40 | 2.35 | **0.02** | 0.04 | 0.04 | error |
| SlushSmall | 274,678 | **0.28** | 1.13 | 0.97 | 1.16 | 4.85 | 9.76 | 2.13 | 0.48 | 2.24 | error |
| Commit | 282,251 | 0.24 | 0.27 | 0.36 | 0.42 | 4.04 | 7.60 | **0.03** | 0.08 | 0.10 | error |
| MCbtree | 374,727 | 3.51 | 0.77 | 2.65 | 3.06 | 22.86 | 52.85 | 3.70 | **0.52** | 3.85 | error |
| NanoMedium | 530,587 | **0.79** | 7.77 | 2.87 | 3.20 | 12.99 | 31.06 | 10.12 | 4.30 | 27.80 | error |
| MCBakery | 655,200 | 0.50 | 1.16 | 2.21 | 1.79 | 6.40 | 16.36 | 4.37 | **0.22** | error | error |
| MCLamportMutex | 724,274 | 0.87 | 3.08 | 2.25 | 2.03 | 9.12 | 43.57 | 7.20 | **0.41** | 0.65 | error |
| BinarySearch | 27,953 | 0.17 | 0.63 | 0.70 | 0.70 | 1.94 | 13.88 | 0.73 | **0.16** | error | error |
| TokenRing | 46,656 | 0.14 | 0.18 | 0.36 | 0.54 | 1.46 | 4.62 | **0.05** | error | 0.73 | error |
| ACP_SB | 54,944 | 0.06 | 0.10 | 0.34 | 0.44 | 0.88 | 0.95 | 0.18 | 0.03 | **0.02** | error |
| EWD998PCal | 321,370 | **2.87** | 15.45 | 5.24 | 6.22 | 28.56 | 113 | error | error | error | error |
| CoffeeCan1000 | 501,500 | **1.80** | 2.07 | 6.58 | 6.98 | 38.68 | 142 | 2.69 | 2.83 | 6.87 | error |
| FastPaxos | 25,617 | 1.50 | 1.46 | 1.38 | 1.95 | 25.19 | 35.23 | 11.83 | **0.69** | 0.98 | error |
| MultiPaxosSmall | 343,796 | 1.52 | 4.76 | 3.42 | 3.44 | 13.25 | 36.67 | 6.52 | **0.43** | error | error |
| DieHard | invariant | 0.02 | 0.00 | 0.23 | 0.37 | 0.50 | 0.09 | 0.00 | 0.00 | **0.00** | error |
| SlidingPuzzles | invariant | 0.39 | 0.76 | 0.71 | 0.82 | 1.48 | 2.66 | 0.93 | error | **0.33** | error |
| CheckpointFailure | invariant | 0.58 | 2.79 | 1.29 | 1.71 | 11.43 | 25.81 | 5.22 | **0.41** | 3.07 | error |
| Deadlock | deadlock | 0.02 | **0.00** | 0.18 | 0.31 | 0.35 | 0.07 | 0.01 | 0.01 | 0.00 | error |
| ReplicatedLogLive | liveness | 0.06 | **0.01** | 0.27 | 0.40 | 0.44 | 0.19 | 0.01 | error | error | error |
| PaxosCommit | 1,321,761 | **3.62** | 16.66 | 13.04 | 14.87 | 93.68 | 196 | 38.20 | 6.68 | 25.71 | error |
| Philosophers7 | 14,267,241 | 12.47 | 18.20 | 13.60 | 10.99 | 142 | 431 | **3.45** | 7.96 | 20.44 | error |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | tlx | everystate | tla-ts (Node) | tla-ts (Bun) | TLC | tlc-static | fasttlc | tlac | diodor | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | 0.02 | 0.01 | 0.23 | 0.33 | 0.41 | 0.12 | 0.01 | 0.01 | **0.01** | error |
| Queue | 44,044 | 0.05 | 0.02 | 0.28 | 0.40 | 0.56 | 0.43 | 0.01 | **0.01** | 0.02 | error |
| GameOfLife | 65,536 | 0.22 | 0.26 | 0.45 | 0.65 | 2.74 | 10.75 | **0.01** | 0.13 | 0.79 | error |
| Sailfish | 109,604 | 4.81 | 6.39 | 3.26 | 3.39 | 10.29 | 34.70 | 8.03 | 2.44 | **1.18** | error |
| Philosophers | 128,889 | 0.05 | 0.06 | 0.30 | 0.48 | 0.92 | 1.08 | **0.02** | 0.02 | 0.04 | error |
| SlushSmall | 274,678 | **0.13** | 0.35 | 0.72 | 1.00 | 2.50 | 3.97 | 0.69 | 0.13 | 1.24 | error |
| Commit | 282,251 | 0.08 | 0.15 | 0.32 | 0.48 | 1.70 | 2.78 | **0.02** | 0.03 | 0.05 | error |
| MCbtree | 374,727 | 1.27 | 0.32 | 1.54 | 2.14 | 7.64 | 17.21 | 1.21 | **0.19** | 1.33 | error |
| NanoMedium | 530,587 | **0.52** | 2.43 | 2.12 | 3.14 | 5.67 | 17.62 | 3.13 | 1.46 | 10.71 | error |
| MCBakery | 655,200 | 0.29 | 0.78 | 1.53 | 1.30 | 4.85 | 10.98 | 2.82 | **0.14** | error | error |
| MCLamportMutex | 724,274 | 0.24 | 0.94 | 0.86 | 1.11 | 3.59 | 15.51 | 1.62 | **0.13** | 0.22 | error |
| BinarySearch | 27,953 | 0.13 | 1.44 | 0.63 | 0.83 | 1.82 | 12.56 | 0.76 | **0.13** | error | error |
| TokenRing | 46,656 | 0.13 | 0.09 | 0.36 | 0.49 | 1.07 | 1.75 | **0.06** | error | 0.34 | error |
| ACP_SB | 54,944 | 0.04 | 0.05 | 0.33 | 0.47 | 0.73 | 0.44 | 0.08 | **0.01** | 0.03 | error |
| EWD998PCal | 321,370 | **0.75** | 4.81 | 1.67 | 2.37 | 8.26 | 32.70 | error | error | error | error |
| CoffeeCan1000 | 501,500 | **0.94** | 2.27 | 4.36 | 4.23 | 16.38 | 80.88 | 2.10 | 1.83 | 4.97 | error |
| FastPaxos | 25,617 | 0.82 | 0.52 | 1.33 | 1.49 | 8.66 | 9.16 | 2.77 | **0.28** | 0.43 | error |
| MultiPaxosSmall | 343,796 | 0.71 | 1.95 | 1.59 | 1.89 | 4.47 | 12.41 | 2.29 | **0.13** | error | error |
| DieHard | invariant | 0.02 | 0.00 | 0.24 | 0.33 | 0.45 | 0.08 | 0.01 | 0.01 | **0.00** | error |
| SlidingPuzzles | invariant | **0.19** | 0.35 | 0.77 | 0.80 | 1.03 | 1.16 | 0.37 | error | 0.21 | error |
| CheckpointFailure | invariant | 0.23 | 1.11 | 1.10 | 1.34 | 4.75 | 9.53 | 1.64 | **0.12** | 1.14 | error |
| Deadlock | deadlock | 0.02 | 0.01 | 0.19 | 0.30 | 0.34 | 0.07 | 0.01 | 0.01 | **0.00** | error |
| ReplicatedLogLive | liveness | 0.06 | **0.01** | 0.26 | 0.37 | 0.41 | 0.13 | 0.01 | error | error | error |
| PaxosCommit | 1,321,761 | **0.99** | 5.54 | 4.17 | 6.11 | 28.05 | 65.28 | 12.43 | 1.76 | 15.05 | error |
| Philosophers7 | 14,267,241 | 4.57 | 8.55 | 7.05 | 6.80 | 65.52 | 235 | **1.33** | 3.14 | 8.89 | error |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | tlx | everystate | tla-ts (Node) | tla-ts (Bun) | TLC | tlc-static | fasttlc | tlac | diodor | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | 0.02 | 0.01 | 0.22 | 0.31 | 0.42 | 0.10 | 0.01 | **0.01** | 0.01 | error |
| Queue | 44,044 | 0.04 | 0.02 | 0.31 | 0.39 | 0.54 | 0.44 | 0.01 | **0.01** | 0.02 | error |
| GameOfLife | 65,536 | 0.16 | 0.18 | 0.44 | 0.73 | 2.10 | 6.35 | **0.01** | 0.08 | 0.52 | error |
| Sailfish | 109,604 | 3.60 | 3.34 | 3.50 | 3.69 | 6.32 | 20.63 | 4.34 | 1.27 | **0.84** | error |
| Philosophers | 128,889 | 0.05 | 0.05 | 0.35 | 0.52 | 0.90 | 0.76 | **0.01** | 0.01 | 0.03 | error |
| SlushSmall | 274,678 | 0.10 | 0.24 | 0.80 | 1.00 | 2.25 | 2.89 | 0.38 | **0.08** | 0.85 | error |
| Commit | 282,251 | 0.06 | 0.11 | 0.37 | 0.52 | 1.64 | 1.99 | **0.02** | 0.02 | 0.05 | error |
| MCbtree | 374,727 | 1.11 | 0.22 | 1.97 | 2.78 | 6.52 | 11.19 | 0.68 | **0.11** | 0.84 | error |
| NanoMedium | 530,587 | **0.28** | 1.33 | 1.72 | 2.87 | 4.37 | 13.45 | 1.90 | 0.67 | 6.24 | error |
| MCBakery | 655,200 | 0.31 | 0.50 | 1.69 | 1.61 | 4.51 | 10.05 | 2.43 | **0.15** | error | error |
| MCLamportMutex | 724,274 | 0.15 | 0.60 | 0.90 | 1.31 | 3.57 | 11.17 | 0.91 | **0.07** | 0.20 | error |
| BinarySearch | 27,953 | 0.15 | 2.16 | 0.73 | 0.70 | 2.32 | 12.83 | 0.92 | **0.14** | error | error |
| TokenRing | 46,656 | 0.10 | 0.07 | 0.33 | 0.47 | 1.33 | 1.39 | **0.04** | error | 0.25 | error |
| ACP_SB | 54,944 | 0.04 | 0.04 | 0.35 | 0.48 | 0.87 | 0.33 | 0.05 | **0.01** | 0.02 | error |
| EWD998PCal | 321,370 | **0.55** | 2.67 | 1.98 | 2.95 | 9.54 | 23.60 | error | error | error | error |
| CoffeeCan1000 | 501,500 | **0.81** | 1.70 | 3.68 | 3.43 | 13.97 | 40.66 | 1.97 | 1.70 | 3.17 | error |
| FastPaxos | 25,617 | 0.71 | 0.33 | 1.35 | 2.21 | 5.71 | 6.74 | 1.96 | **0.18** | 0.37 | error |
| MultiPaxosSmall | 343,796 | 0.58 | 0.98 | 2.28 | 2.31 | 3.65 | 9.06 | 1.26 | **0.08** | error | error |
| DieHard | invariant | 0.02 | 0.00 | 0.22 | 0.34 | 0.46 | 0.09 | 0.01 | 0.01 | **0.00** | error |
| SlidingPuzzles | invariant | **0.10** | 0.25 | 0.74 | 0.90 | 1.16 | 0.78 | 0.30 | error | 0.14 | error |
| CheckpointFailure | invariant | 0.19 | 0.71 | 1.44 | 1.49 | 4.00 | 6.38 | 1.08 | **0.07** | 0.90 | error |
| Deadlock | deadlock | 0.02 | 0.01 | 0.20 | 0.31 | 0.34 | 0.07 | 0.02 | 0.01 | **0.00** | error |
| ReplicatedLogLive | liveness | 0.06 | **0.01** | 0.24 | 0.38 | 0.42 | 0.13 | 0.01 | error | error | error |
| PaxosCommit | 1,321,761 | **0.64** | 3.07 | 3.31 | 6.36 | 18.42 | 46.69 | 6.73 | 0.97 | 9.94 | error |
| Philosophers7 | 14,267,241 | 2.46 | 4.58 | 7.51 | 6.88 | 56.37 | 197 | **0.92** | 1.77 | 5.77 | error |

## Peak memory in MB, 1 worker

| Model | tlx | everystate | tla-ts (Node) | tla-ts (Bun) | TLC | tlc-static | fasttlc | tlac | diodor | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 85 | 12 | 105 | 126 | 139 | 202 | 23 | 22 | 12 | - |
| Queue | 70 | 16 | 118 | 142 | 174 | 295 | 14 | 16 | 15 | - |
| GameOfLife | 104 | 43 | 114 | 152 | 1,492 | 316 | 12 | 9 | 58 | - |
| Sailfish | 138 | 82 | 191 | 254 | 1,576 | 397 | 98 | 34 | 111 | - |
| Philosophers | 71 | 18 | 110 | 130 | 436 | 337 | 16 | 18 | 20 | - |
| SlushSmall | 122 | 32 | 149 | 210 | 1,345 | 384 | 75 | 27 | 38 | - |
| Commit | 83 | 34 | 117 | 135 | 1,249 | 463 | 21 | 25 | 36 | - |
| MCbtree | 267 | 37 | 211 | 266 | 1,600 | 566 | 71 | 28 | 53 | - |
| NanoMedium | 204 | 163 | 219 | 270 | 1,619 | 563 | 263 | 45 | 2,157 | - |
| MCBakery | 146 | 60 | 160 | 213 | 1,597 | 604 | 124 | 41 | - | - |
| MCLamportMutex | 128 | 72 | 165 | 231 | 1,615 | 737 | 168 | 39 | 77 | - |
| BinarySearch | 118 | 126 | 377 | 411 | 685 | 396 | 143 | 83 | - | - |
| TokenRing | 79 | 29 | 124 | 165 | 448 | 364 | 33 | - | 98 | - |
| ACP_SB | 98 | 16 | 120 | 171 | 289 | 301 | 27 | 17 | 16 | - |
| EWD998PCal | 148 | 57 | 174 | 216 | 1,854 | 664 | - | - | - | - |
| CoffeeCan1000 | 153 | 195 | 385 | 579 | 1,826 | 1,054 | 377 | 107 | 741 | - |
| FastPaxos | 119 | 22 | 138 | 193 | 1,211 | 385 | 249 | 37 | 41 | - |
| MultiPaxosSmall | 208 | 100 | 234 | 262 | 1,596 | 697 | 325 | 33 | - | - |
| DieHard | 65 | 12 | 104 | 119 | 118 | 186 | 21 | 13 | 11 | - |
| SlidingPuzzles | 73 | 15 | 130 | 171 | 430 | 358 | 31 | - | 28 | - |
| CheckpointFailure | 158 | 45 | 169 | 214 | 1,567 | 486 | 52 | 17 | 50 | - |
| Deadlock | 66 | 12 | 104 | 121 | 120 | 186 | 21 | 13 | 11 | - |
| ReplicatedLogLive | 97 | 15 | 122 | 155 | 174 | 241 | 23 | - | - | - |
| PaxosCommit | 209 | 305 | 241 | 310 | 1,919 | 978 | 651 | 154 | 536 | - |
| Philosophers7 | 839 | 463 | 404 | 528 | 2,104 | 3,106 | 444 | 597 | 701 | - |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| tlx | 3.5x | 1.6x | 5.8x | 11 |
| everystate | 3.8x | 1.2x | 5.8x | 11 |
| tla-ts (Node) | 1.7x | 1.0x | 3.9x | 11 |
| tla-ts (Bun) | 1.4x | 0.8x | 2.3x | 11 |
| TLC | 2.8x | 1.4x | 5.1x | 11 |
| tlc-static | 3.3x | 1.6x | 4.8x | 11 |
| fasttlc | 3.8x | 1.4x | 7.9x | 10 |
| tlac | 4.2x | 1.5x | 6.9x | 10 |
| diodor | 3.0x | 1.9x | 4.6x | 8 |

## Build time of checkers that compile each model

These checkers build a program for the model before they check it. The tables above time the check alone. This table adds the build, in seconds, median per model.

| Checker | Model | Build | Check | Build and check |
|---|---|---:|---:|---:|
| tlac | DiningPhilosophers | 0.63 | 0.01 | 0.63 |
| tlac | Queue | 0.45 | 0.01 | 0.46 |
| tlac | GameOfLife | 0.75 | 0.49 | 1.24 |
| tlac | Sailfish | 1.07 | 8.03 | 9.10 |
| tlac | Philosophers | 0.62 | 0.04 | 0.66 |
| tlac | SlushSmall | 0.73 | 0.48 | 1.20 |
| tlac | Commit | 0.43 | 0.08 | 0.51 |
| tlac | MCbtree | 1.14 | 0.52 | 1.66 |
| tlac | NanoMedium | 0.99 | 4.30 | 5.30 |
| tlac | MCBakery | 0.81 | 0.22 | 1.03 |
| tlac | MCLamportMutex | 0.59 | 0.41 | 1.00 |
| tlac | BinarySearch | 0.99 | 0.16 | 1.15 |
| tlac | TokenRing | 0.32 | - | - |
| tlac | ACP_SB | 0.58 | 0.03 | 0.61 |
| tlac | EWD998PCal | 0.76 | - | - |
| tlac | CoffeeCan1000 | 1.28 | 2.83 | 4.11 |
| tlac | FastPaxos | 1.34 | 0.69 | 2.03 |
| tlac | MultiPaxosSmall | 0.88 | 0.43 | 1.31 |
| tlac | DieHard | 0.37 | 0.00 | 0.38 |
| tlac | SlidingPuzzles | 0.76 | - | - |
| tlac | CheckpointFailure | 1.09 | 0.41 | 1.50 |
| tlac | Deadlock | 0.48 | 0.01 | 0.49 |
| tlac | ReplicatedLogLive | 0.32 | - | - |
| tlac | PaxosCommit | 0.87 | 6.68 | 7.55 |
| tlac | Philosophers7 | 0.68 | 7.96 | 8.64 |

## Every cell that was not correct

| Checker | Model | Workers | Outcome | Reason | Output |
|---|---|---|---|---|---|
| fasttlc | EWD998PCal | 1 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w1.r1.log) |
| fasttlc | EWD998PCal | 4 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w4.r1.log) |
| fasttlc | EWD998PCal | 8 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w8.r1.log) |
| tlac | TokenRing | 1 | error | the per-model build step failed | [log](logs/tlac/TokenRing.w1.r1.log.prepare) |
| tlac | TokenRing | 4 | error | the per-model build step failed | [log](logs/tlac/TokenRing.w4.r1.log.prepare) |
| tlac | TokenRing | 8 | error | the per-model build step failed | [log](logs/tlac/TokenRing.w8.r1.log.prepare) |
| tlac | EWD998PCal | 1 | error | the per-model build step failed | [log](logs/tlac/EWD998PCal.w1.r1.log.prepare) |
| tlac | EWD998PCal | 4 | error | the per-model build step failed | [log](logs/tlac/EWD998PCal.w4.r1.log.prepare) |
| tlac | EWD998PCal | 8 | error | the per-model build step failed | [log](logs/tlac/EWD998PCal.w8.r1.log.prepare) |
| tlac | SlidingPuzzles | 1 | error | did not finish (exit 6) | [log](logs/tlac/SlidingPuzzles.w1.r1.log) |
| tlac | SlidingPuzzles | 4 | error | did not finish (exit 6) | [log](logs/tlac/SlidingPuzzles.w4.r1.log) |
| tlac | SlidingPuzzles | 8 | error | did not finish (exit 6) | [log](logs/tlac/SlidingPuzzles.w8.r1.log) |
| tlac | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](logs/tlac/ReplicatedLogLive.w1.r1.log.prepare) |
| tlac | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](logs/tlac/ReplicatedLogLive.w4.r1.log.prepare) |
| tlac | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](logs/tlac/ReplicatedLogLive.w8.r1.log.prepare) |
| diodor | MCBakery | 1 | error | did not finish (exit 3) | [log](logs/diodor/MCBakery.w1.r1.log) |
| diodor | MCBakery | 4 | error | did not finish (exit 3) | [log](logs/diodor/MCBakery.w4.r1.log) |
| diodor | MCBakery | 8 | error | did not finish (exit 3) | [log](logs/diodor/MCBakery.w8.r1.log) |
| diodor | BinarySearch | 1 | error | did not finish (exit 3) | [log](logs/diodor/BinarySearch.w1.r1.log) |
| diodor | BinarySearch | 4 | error | did not finish (exit 3) | [log](logs/diodor/BinarySearch.w4.r1.log) |
| diodor | BinarySearch | 8 | error | did not finish (exit 3) | [log](logs/diodor/BinarySearch.w8.r1.log) |
| diodor | EWD998PCal | 1 | error | did not finish (exit 3) | [log](logs/diodor/EWD998PCal.w1.r1.log) |
| diodor | EWD998PCal | 4 | error | did not finish (exit 3) | [log](logs/diodor/EWD998PCal.w4.r1.log) |
| diodor | EWD998PCal | 8 | error | did not finish (exit 3) | [log](logs/diodor/EWD998PCal.w8.r1.log) |
| diodor | MultiPaxosSmall | 1 | error | did not finish (exit 3) | [log](logs/diodor/MultiPaxosSmall.w1.r1.log) |
| diodor | MultiPaxosSmall | 4 | error | did not finish (exit 3) | [log](logs/diodor/MultiPaxosSmall.w4.r1.log) |
| diodor | MultiPaxosSmall | 8 | error | did not finish (exit 3) | [log](logs/diodor/MultiPaxosSmall.w8.r1.log) |
| diodor | ReplicatedLogLive | 1 | error | did not finish (exit 3) | [log](logs/diodor/ReplicatedLogLive.w1.r1.log) |
| diodor | ReplicatedLogLive | 4 | error | did not finish (exit 3) | [log](logs/diodor/ReplicatedLogLive.w4.r1.log) |
| diodor | ReplicatedLogLive | 8 | error | did not finish (exit 3) | [log](logs/diodor/ReplicatedLogLive.w8.r1.log) |
| AemiFormal | DiningPhilosophers | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/DiningPhilosophers.w1.r1.log) |
| AemiFormal | DiningPhilosophers | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/DiningPhilosophers.w4.r1.log) |
| AemiFormal | DiningPhilosophers | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/DiningPhilosophers.w8.r1.log) |
| AemiFormal | Queue | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/Queue.w1.r1.log) |
| AemiFormal | Queue | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/Queue.w4.r1.log) |
| AemiFormal | Queue | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/Queue.w8.r1.log) |
| AemiFormal | GameOfLife | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/GameOfLife.w1.r1.log) |
| AemiFormal | GameOfLife | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/GameOfLife.w4.r1.log) |
| AemiFormal | GameOfLife | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/GameOfLife.w8.r1.log) |
| AemiFormal | Sailfish | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/Sailfish.w1.r1.log) |
| AemiFormal | Sailfish | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/Sailfish.w4.r1.log) |
| AemiFormal | Sailfish | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/Sailfish.w8.r1.log) |
| AemiFormal | Philosophers | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/Philosophers.w1.r1.log) |
| AemiFormal | Philosophers | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/Philosophers.w4.r1.log) |
| AemiFormal | Philosophers | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/Philosophers.w8.r1.log) |
| AemiFormal | SlushSmall | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/SlushSmall.w1.r1.log) |
| AemiFormal | SlushSmall | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/SlushSmall.w4.r1.log) |
| AemiFormal | SlushSmall | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/SlushSmall.w8.r1.log) |
| AemiFormal | Commit | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/Commit.w1.r1.log) |
| AemiFormal | Commit | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/Commit.w4.r1.log) |
| AemiFormal | Commit | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/Commit.w8.r1.log) |
| AemiFormal | MCbtree | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/MCbtree.w1.r1.log) |
| AemiFormal | MCbtree | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/MCbtree.w4.r1.log) |
| AemiFormal | MCbtree | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/MCbtree.w8.r1.log) |
| AemiFormal | NanoMedium | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/NanoMedium.w1.r1.log) |
| AemiFormal | NanoMedium | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/NanoMedium.w4.r1.log) |
| AemiFormal | NanoMedium | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/NanoMedium.w8.r1.log) |
| AemiFormal | MCBakery | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/MCBakery.w1.r1.log) |
| AemiFormal | MCBakery | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/MCBakery.w4.r1.log) |
| AemiFormal | MCBakery | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/MCBakery.w8.r1.log) |
| AemiFormal | MCLamportMutex | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/MCLamportMutex.w1.r1.log) |
| AemiFormal | MCLamportMutex | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/MCLamportMutex.w4.r1.log) |
| AemiFormal | MCLamportMutex | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/MCLamportMutex.w8.r1.log) |
| AemiFormal | BinarySearch | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/BinarySearch.w1.r1.log) |
| AemiFormal | BinarySearch | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/BinarySearch.w4.r1.log) |
| AemiFormal | BinarySearch | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/BinarySearch.w8.r1.log) |
| AemiFormal | TokenRing | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/TokenRing.w1.r1.log) |
| AemiFormal | TokenRing | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/TokenRing.w4.r1.log) |
| AemiFormal | TokenRing | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/TokenRing.w8.r1.log) |
| AemiFormal | ACP_SB | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/ACP_SB.w1.r1.log) |
| AemiFormal | ACP_SB | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/ACP_SB.w4.r1.log) |
| AemiFormal | ACP_SB | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/ACP_SB.w8.r1.log) |
| AemiFormal | EWD998PCal | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/EWD998PCal.w1.r1.log) |
| AemiFormal | EWD998PCal | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/EWD998PCal.w4.r1.log) |
| AemiFormal | EWD998PCal | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/EWD998PCal.w8.r1.log) |
| AemiFormal | CoffeeCan1000 | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/CoffeeCan1000.w1.r1.log) |
| AemiFormal | CoffeeCan1000 | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/CoffeeCan1000.w4.r1.log) |
| AemiFormal | CoffeeCan1000 | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/CoffeeCan1000.w8.r1.log) |
| AemiFormal | FastPaxos | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/FastPaxos.w1.r1.log) |
| AemiFormal | FastPaxos | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/FastPaxos.w4.r1.log) |
| AemiFormal | FastPaxos | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/FastPaxos.w8.r1.log) |
| AemiFormal | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/MultiPaxosSmall.w1.r1.log) |
| AemiFormal | MultiPaxosSmall | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/MultiPaxosSmall.w4.r1.log) |
| AemiFormal | MultiPaxosSmall | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/MultiPaxosSmall.w8.r1.log) |
| AemiFormal | DieHard | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/DieHard.w1.r1.log) |
| AemiFormal | DieHard | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/DieHard.w4.r1.log) |
| AemiFormal | DieHard | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/DieHard.w8.r1.log) |
| AemiFormal | SlidingPuzzles | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/SlidingPuzzles.w1.r1.log) |
| AemiFormal | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/SlidingPuzzles.w4.r1.log) |
| AemiFormal | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/SlidingPuzzles.w8.r1.log) |
| AemiFormal | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/CheckpointFailure.w1.r1.log) |
| AemiFormal | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/CheckpointFailure.w4.r1.log) |
| AemiFormal | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/CheckpointFailure.w8.r1.log) |
| AemiFormal | Deadlock | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/Deadlock.w1.r1.log) |
| AemiFormal | Deadlock | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/Deadlock.w4.r1.log) |
| AemiFormal | Deadlock | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/Deadlock.w8.r1.log) |
| AemiFormal | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/ReplicatedLogLive.w1.r1.log) |
| AemiFormal | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/ReplicatedLogLive.w4.r1.log) |
| AemiFormal | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/ReplicatedLogLive.w8.r1.log) |
| AemiFormal | PaxosCommit | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/PaxosCommit.w1.r1.log) |
| AemiFormal | PaxosCommit | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/PaxosCommit.w4.r1.log) |
| AemiFormal | PaxosCommit | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/PaxosCommit.w8.r1.log) |
| AemiFormal | Philosophers7 | 1 | error | did not finish (exit 1) | [log](logs/aemiformal/Philosophers7.w1.r1.log) |
| AemiFormal | Philosophers7 | 4 | error | did not finish (exit 1) | [log](logs/aemiformal/Philosophers7.w4.r1.log) |
| AemiFormal | Philosophers7 | 8 | error | did not finish (exit 1) | [log](logs/aemiformal/Philosophers7.w8.r1.log) |

## Run-to-run spread

For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.

| Checker | Median spread | Cells |
|---|---:|---:|
| tlx | 31% | 75 |
| everystate | 26% | 75 |
| tla-ts (Node) | 27% | 75 |
| tla-ts (Bun) | 30% | 75 |
| TLC | 23% | 75 |
| tlc-static | 25% | 75 |
| fasttlc | 32% | 72 |
| tlac | 33% | 63 |
| diodor | 30% | 60 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| tlx | v0.4.0 (02b691a), release binary x86_64-unknown-linux-gnu | tlx v0.4.0 (02b691a3961cffe47ab98dc56461da3fd1e48468) release binary x86_64-unknown-linux-gnu |
| everystate | npm everystate@0.4.14 | everystate 0.4.14 (npm) |
| tla-ts (Node) | npm tla-ts@0.0.36 | tla-ts 0.0.36 (npm), node v26.14.0 |
| tla-ts (Bun) | npm tla-ts@0.0.36 | tla-ts 0.0.36 (npm), bun 1.4.5 |
| TLC | v1.8.0, build 2026.12.24.191811 (a121004), Temurin JDK 25.0.5.1+2 | TLC v1.8.0, Version 2026.12.24.191811 (rev: a121004) |
| tlc-static | v2026.12.24.195643 (64195d2), upstream tlaplus cc8aa01 | tlc-static v2026.12.24.195643 (64195d291497e81aec7b6d53f7dd34946e78a2b3) |
| fasttlc | v0.7.0 (cf4fed2), release binary | fasttlc v0.7.0 (cf4fed28ab6d737cb3133576352219f4a1b85a98), release binary fasttlc-x86_64-unknown-linux-gnu.tar.gz |
| tlac | 32678ce (no releases), Temurin JDK 21.0.13.1+2, tla2tools.jar v1.7.4 | tlac 32678ceabf143a139000216c48bd2a28e99dd7fd |
| diodor | v0.2.1 (cdc4547), release binary | diodor v0.2.1 (cdc4547a728a66e8eb58df7907074226900810b1), release binary x86_64-unknown-linux-gnu |
| AemiFormal | v1.1.21 (cc1cd89), Swift 6.4.0 | AemiFormal v1.1.21 (cc1cd89a3d494ec76aacd816cdcd38e7ad3e1545) |

- Models `examples`: https://github.com/tlaplus/Examples at `ca168055339d5cbcee95b7eefcb97c1ee59f9914`
- Models `tla-ts`: https://github.com/aidenybai/tla-ts at `82f0499a9a835079c36eb63eba480a1b9ba0a6fb`

## Checkers that could not take part

- **bboxy450-tlc**: bboxy450-tlc (https://github.com/bboxy450/bboxy450-tlc) is a Rust library. It checks models that are ([details](../../checkers/bboxy450-tlc/EXCLUDED.md))
- **formal-verification**: `danialhasan/formal-verification` is the predecessor repository of `danialhasan/fasttlc`, not a ([details](../../checkers/formal-verification/EXCLUDED.md))
- **jdanger-tla-mc**: `launchdarkly-labs/jdanger-tla-mc` is a copy of `ddalton/tla-mc`, not a separate checker. It builds and ([details](../../checkers/jdanger-tla-mc/EXCLUDED.md))
- **spectacle**: Spectacle (https://github.com/will62794/spectacle) is a browser app for exploring TLA+ specs. Its ([details](../../checkers/spectacle/EXCLUDED.md))
- **tla2**: tla2 (https://github.com/joweeba/tla2, "TLA2 0.9.1" by Andrew Yates) has a `tla2 check` command for ([details](../../checkers/tla2/EXCLUDED.md))
- **tlzig**: tlzig (https://github.com/pfeodrippe/tlzig) has a command that checks a `.tla` file with a `.cfg` file ([details](../../checkers/tlzig/EXCLUDED.md))
- **ttla-aot**: `ttla-aot` ran tiger-tla (`voiys/tiger-tla`) with `--aot`, which wrote C for each model and compiled it with ([details](../../checkers/ttla-aot/EXCLUDED.md))
