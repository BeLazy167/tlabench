# TLA+ model checker benchmark

12 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2027-01-01T20:31:54+0000.

Machine: AMD EPYC (Zen 5, family 26 model 68), 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 8 Boat `large` VMs; all 12 checkers for each model ran interleaved on the same VM. All shards reported the same CPU model, core count, RAM, and kernel. Calibration loop time ranged from 0.133s to 0.170s. CPU steal (`%st`) ranged from 0.03% to 1.74%.

Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s.

16 attempts did not pass the acceptance rule of this run and do not count: Philosophers7 2, CheckpointFailure 2, MCLamportMutex 5, Sailfish 2, TokenRing 1, Queue 1, DieHard 3.

The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and TLC, everystate and fasttlc, which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker. On EWD998PCal the comparison uses only TLC and everystate, because fasttlc did not get it right.

Load average before each run: median 1.8, highest 7.8, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 1.4, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [blood-tla](https://github.com/BeLazy167/blood-tla) | Blood | jit | 25/25 | 0 | 164x (25) | - | - |
| [sTLA+](https://github.com/vjeux/stlaplus) | Blood | jit | 25/25 | 0 | 66.2x (25) | 43.2x (25) | 44.5x (25) |
| [tla-next](https://github.com/erdos-ai/tla-next) | Rust | interpreter | 25/25 | 0 | 11.1x (25) | 10.0x (21) | 11.6x (21) |
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 8.9x (25) | 8.8x (25) | 10.6x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |
| [fasttlc](https://github.com/danialhasan/fasttlc) | Rust | interpreter | 24/25 | 0 | 10.1x (24) | 10.3x (24) | 12.0x (24) |
| [tlz](https://github.com/nevindra/tlz) | Zig | jit | 22/25 | 0 | 5.9x (22) | 6.4x (22) | 7.7x (22) |
| [SpectreTLC](https://github.com/akkeshavan/SpectreTLC) | Rust | interpreter | 21/25 | 0 | 5.2x (21) | 6.5x (21) | 8.7x (21) |
| [goat](https://github.com/taigrr/goat) | Go | interpreter | 16/25 | 2 | 2.1x (16) | 2.6x (16) | 3.3x (16) |
| [seirei-tla](https://github.com/seirei-app/seirei-tla) | Blood | interpreter | 15/25 | 0 | 0.7x (15) | - | - |
| [tla-blood (jidohyun)](https://github.com/jidohyun/tla-blood) | Blood | interpreter | 13/25 | 0 | 13.9x (13) | 16.8x (13) | 21.0x (13) |
| [Zorn](https://github.com/athif23/zorn) | Rust | interpreter | 8/25 | 0 | 27.5x (8) | 34.2x (8) | 40.4x (8) |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| blood-tla | 141x (1/1) | 185x (10/10) | 169x (5/5) | 126x (2/2) | 131x (5/5) | 205x (2/2) |
| sTLA+ | 39.5x (1/1) | 80.6x (10/10) | 64.7x (5/5) | 79.7x (2/2) | 35.9x (5/5) | 129x (2/2) |
| tla-next | 23.1x (1/1) | 10.1x (10/10) | 8.4x (5/5) | 20.0x (2/2) | 15.2x (5/5) | 6.3x (2/2) |
| everystate | 54.0x (1/1) | 6.9x (10/10) | 5.1x (5/5) | 6.7x (2/2) | 22.6x (5/5) | 6.6x (2/2) |
| fasttlc | 36.8x (1/1) | 11.2x (10/10) | 7.7x (4/5) | 2.2x (2/2) | 14.4x (5/5) | 10.6x (2/2) |
| tlz | 38.4x (1/1) | 3.7x (9/10) | 4.7x (5/5) | 1.9x (1/2) | 18.9x (4/5) | 5.7x (2/2) |
| SpectreTLC | 122x (1/1) | 2.3x (9/10) | 6.1x (3/5) | 3.5x (2/2) | 29.1x (4/5) | 1.7x (2/2) |
| goat | 0.0x (1/1) | 1.6x (6/10) | 2.4x (1/5) | 0.5x (1/2) | 12.5x (5/5) | 1.1x (2/2) |
| seirei-tla | - (0/1) | 0.4x (9/10) | 0.4x (2/5) | - (0/2) | 12.7x (3/5) | 0.2x (1/2) |
| tla-blood (jidohyun) | - (0/1) | 10.4x (8/10) | 1.5x (1/5) | - (0/2) | 237x (2/5) | 7.8x (2/2) |
| Zorn | 107x (1/1) | 11.8x (2/10) | 19.2x (1/5) | 8.4x (1/2) | 216x (2/5) | 2.9x (1/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | blood-tla | sTLA+ | tla-next | everystate | TLC | fasttlc | tlz | SpectreTLC | goat | seirei-tla | tla-blood (jidohyun) | Zorn |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DiningPhilosophers | startup | 58 states |  |  |  |  |  |  |  |  |  | error | error |  |
| Queue | safety | 44,044 states |  |  |  |  |  |  |  |  |  |  |  | error |
| GameOfLife | safety | 65,536 states |  |  |  |  |  |  |  |  |  |  |  | error |
| Sailfish | safety | 109,604 states |  |  |  |  |  |  | error |  | error |  | error | error |
| Philosophers | safety | 128,889 states |  |  |  |  |  |  |  |  |  |  |  |  |
| SlushSmall | safety | 274,678 states |  |  |  |  |  |  |  |  |  |  |  | error |
| Commit | safety | 282,251 states |  |  |  |  |  |  |  |  |  |  |  |  |
| MCbtree | safety | 374,727 states |  |  |  |  |  |  |  | error | error |  |  | error |
| NanoMedium | safety | 530,587 states |  |  |  |  |  |  |  |  | error | error | error | error |
| MCBakery | safety | 655,200 states |  |  |  |  |  |  |  |  | error |  |  | error |
| MCLamportMutex | safety | 724,274 states |  |  |  |  |  |  |  |  |  |  |  | error |
| BinarySearch | liveness | 27,953 states |  |  |  |  |  |  |  | timeout | error | error | error | error |
| TokenRing | liveness | 46,656 states |  |  |  |  |  |  |  |  |  | error | error | error |
| ACP_SB | liveness | 54,944 states |  |  |  |  |  |  |  |  | error |  |  |  |
| EWD998PCal | liveness | 321,370 states |  |  |  |  |  | error |  | error | error |  | error | error |
| CoffeeCan1000 | liveness | 501,500 states |  |  |  |  |  |  |  |  | error | error | error | error |
| FastPaxos | symmetry | 25,617 states |  |  |  |  |  |  | error |  | timeout, WRONG at 4w, WRONG at 8w | error | error |  |
| MultiPaxosSmall | symmetry | 343,796 states |  |  |  |  |  |  |  |  |  | error | error | error |
| DieHard | violation | invariant violation |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  |  |  |
| SlidingPuzzles | violation | invariant violation |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  | error | error |
| CheckpointFailure | violation | invariant violation |  |  | error at 4w, error at 8w |  |  |  | error |  |  | error | error | error |
| Deadlock | violation | deadlock violation |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  |  |  |
| ReplicatedLogLive | violation | liveness violation |  |  |  |  |  |  |  | error |  | error | error | error |
| PaxosCommit | large | 1,321,761 states |  |  |  |  |  |  |  |  |  | timeout |  | error |
| Philosophers7 | large | 14,267,241 states |  |  |  |  |  |  |  |  |  |  |  |  |

## Wall time in seconds, 1 worker

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | sTLA+ | tla-next | everystate | TLC | fasttlc | tlz | SpectreTLC | goat | seirei-tla | tla-blood (jidohyun) | Zorn |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.00** | 0.01 | 0.02 | 0.01 | 0.46 | 0.01 | 0.01 | 0.00 | 24.50 | error | error | 0.00 |
| Queue | 44,044 | **0.00** | 0.02 | 0.04 | 0.03 | 0.61 | 0.01 | 0.06 | 0.07 | 0.05 | 0.47 | 0.01 | error |
| GameOfLife | 65,536 | **0.01** | 0.03 | 1.01 | 0.86 | 8.27 | 0.01 | 5.42 | 6.12 | 23.38 | 34.92 | 0.12 | error |
| Sailfish | 109,604 | **0.08** | 0.45 | 2.97 | 17.48 | 25.48 | 21.04 | error | 11.37 | error | 83.07 | error | error |
| Philosophers | 128,889 | **0.01** | 0.03 | 0.13 | 0.12 | 1.34 | 0.02 | 0.54 | 0.51 | 0.81 | 2.99 | 0.11 | 0.15 |
| SlushSmall | 274,678 | **0.04** | 0.06 | 0.51 | 1.16 | 4.86 | 2.26 | 1.73 | 1.93 | 3.75 | 16.16 | 4.46 | error |
| Commit | 282,251 | **0.03** | 0.04 | 0.36 | 0.28 | 5.48 | 0.03 | 0.58 | 2.25 | 3.51 | 18.21 | 0.20 | 0.36 |
| MCbtree | 374,727 | **0.11** | 0.21 | 1.12 | 0.81 | 22.99 | 3.59 | 7.48 | error | error | 65.64 | 12.93 | error |
| NanoMedium | 530,587 | **0.11** | 0.17 | 1.79 | 8.34 | 13.96 | 9.79 | 6.84 | 5.99 | error | error | error | error |
| MCBakery | 655,200 | **0.06** | 0.11 | 0.90 | 1.20 | 7.01 | 4.10 | 1.36 | 5.05 | error | 22.52 | 1.14 | error |
| MCLamportMutex | 724,274 | **0.08** | 0.12 | 2.08 | 2.95 | 9.75 | 7.20 | 2.21 | 7.05 | 7.61 | 35.40 | 1.55 | error |
| BinarySearch | 27,953 | **0.01** | 0.04 | 0.30 | 0.58 | 1.67 | 0.64 | 0.47 | timeout | error | error | error | error |
| TokenRing | 46,656 | **0.01** | 0.02 | 0.22 | 0.19 | 1.62 | 0.06 | 0.13 | 0.43 | 0.67 | error | error | error |
| ACP_SB | 54,944 | **0.01** | 0.02 | 0.09 | 0.10 | 0.97 | 0.20 | 0.18 | 0.17 | error | 1.86 | 0.63 | 0.05 |
| EWD998PCal | 321,370 | **0.49** | 0.75 | 3.04 | 17.53 | 24.92 | error | 19.58 | error | error | 97.74 | error | error |
| CoffeeCan1000 | 501,500 | **0.05** | 0.11 | 2.27 | 2.35 | 24.63 | 2.52 | 3.30 | 2.31 | error | error | error | error |
| FastPaxos | 25,617 | **0.08** | 0.14 | 1.27 | 1.67 | 23.90 | 11.30 | error | 3.13 | timeout | error | error | 2.83 |
| MultiPaxosSmall | 343,796 | **0.32** | 0.43 | 0.78 | 5.24 | 16.59 | 7.47 | 8.73 | 10.45 | 35.60 | error | error | error |
| DieHard | invariant | 0.00 | 0.01 | 0.01 | 0.00 | 0.37 | 0.01 | 0.01 | 0.00 | 0.00 | 0.00 | **0.00** | 0.00 |
| SlidingPuzzles | invariant | **0.02** | 0.08 | 0.63 | 0.75 | 1.56 | 0.89 | 0.72 | 0.47 | 1.29 | 4.46 | error | error |
| CheckpointFailure | invariant | **0.08** | 0.20 | 0.47 | 2.89 | 10.41 | 4.81 | error | 2.50 | 27.50 | error | error | error |
| Deadlock | deadlock | 0.00 | 0.01 | 0.01 | 0.00 | 0.38 | 0.01 | 0.01 | 0.00 | 0.00 | 0.00 | 0.00 | **0.00** |
| ReplicatedLogLive | liveness | **0.00** | 0.01 | 0.04 | 0.01 | 0.54 | 0.01 | 0.02 | error | 0.01 | error | error | error |
| PaxosCommit | 1,321,761 | **0.25** | 0.43 | 12.51 | 15.55 | 102 | 35.50 | 18.38 | 43.17 | 69.64 | timeout | 9.61 | error |
| Philosophers7 | 14,267,241 | **1.05** | 1.53 | 22.20 | 16.21 | 108 | 2.75 | 18.36 | 91.83 | 132 | 435 | 18.73 | 37.09 |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | sTLA+ | tla-next | everystate | TLC | fasttlc | tlz | SpectreTLC | goat | seirei-tla | tla-blood (jidohyun) | Zorn |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | 0.01 | 0.02 | 0.01 | 0.50 | 0.01 | 0.01 | **0.00** | 1.65 | not run | error | 0.00 |
| Queue | 44,044 | not run | 0.02 | 0.02 | 0.02 | 0.61 | 0.01 | 0.04 | 0.03 | 0.04 | not run | **0.01** | error |
| GameOfLife | 65,536 | not run | 0.03 | 0.32 | 0.36 | 3.08 | **0.01** | 1.59 | 1.95 | 9.39 | not run | 0.05 | error |
| Sailfish | 109,604 | not run | **0.19** | 0.84 | 5.16 | 7.63 | 6.73 | error | 3.74 | error | not run | error | error |
| Philosophers | 128,889 | not run | 0.03 | 0.08 | 0.06 | 0.92 | **0.02** | 0.23 | 0.19 | 0.37 | not run | 0.04 | 0.07 |
| SlushSmall | 274,678 | not run | **0.06** | 0.23 | 0.44 | 2.37 | 0.72 | 0.56 | 0.63 | 1.29 | not run | 1.82 | error |
| Commit | 282,251 | not run | 0.04 | 0.15 | 0.14 | 2.17 | **0.02** | 0.19 | 0.65 | 1.42 | not run | 0.06 | 0.11 |
| MCbtree | 374,727 | not run | **0.12** | 0.37 | 0.42 | 8.18 | 1.22 | 2.02 | error | error | not run | 4.88 | error |
| NanoMedium | 530,587 | not run | **0.13** | 0.60 | 2.52 | 4.59 | 3.18 | 2.07 | 2.08 | error | not run | error | error |
| MCBakery | 655,200 | not run | **0.07** | 0.52 | 0.83 | 4.53 | 2.71 | 0.87 | 4.18 | error | not run | 0.83 | error |
| MCLamportMutex | 724,274 | not run | **0.08** | 0.96 | 1.09 | 4.19 | 1.99 | 0.78 | 2.63 | 2.86 | not run | 0.54 | error |
| BinarySearch | 27,953 | not run | **0.04** | 0.37 | 1.24 | 1.58 | 0.69 | 0.43 | timeout | error | not run | error | error |
| TokenRing | 46,656 | not run | **0.03** | 0.18 | 0.07 | 1.29 | 0.05 | 0.10 | 0.20 | 0.43 | not run | error | error |
| ACP_SB | 54,944 | not run | 0.02 | 0.05 | 0.05 | 0.87 | 0.08 | 0.13 | 0.07 | error | not run | 0.27 | **0.01** |
| EWD998PCal | 321,370 | not run | **0.21** | 0.79 | 4.85 | 8.54 | error | 7.11 | error | error | not run | error | error |
| CoffeeCan1000 | 501,500 | not run | **0.12** | 1.56 | 2.04 | 14.13 | 1.72 | 4.14 | 1.28 | error | not run | error | error |
| FastPaxos | 25,617 | not run | **0.14** | 0.70 | 0.56 | 7.71 | 3.44 | error | 1.17 | WRONG | not run | error | 1.13 |
| MultiPaxosSmall | 343,796 | not run | **0.41** | 0.47 | 2.36 | 5.86 | 3.07 | 2.74 | 3.34 | 13.64 | not run | error | error |
| DieHard | invariant | not run | 0.01 | error | 0.00 | 0.41 | 0.01 | 0.01 | 0.00 | 0.01 | not run | **0.00** | 0.00 |
| SlidingPuzzles | invariant | not run | **0.06** | error | 0.28 | 0.97 | 0.34 | 0.30 | 0.19 | 0.48 | not run | error | error |
| CheckpointFailure | invariant | not run | **0.13** | error | 1.25 | 4.56 | 1.45 | error | 0.66 | 10.20 | not run | error | error |
| Deadlock | deadlock | not run | 0.01 | error | 0.00 | 0.36 | 0.01 | 0.01 | 0.00 | 0.00 | not run | **0.00** | 0.00 |
| ReplicatedLogLive | liveness | not run | 0.01 | 0.04 | **0.01** | 0.40 | 0.01 | 0.01 | error | 0.01 | not run | error | error |
| PaxosCommit | 1,321,761 | not run | **0.29** | 4.60 | 6.21 | 26.04 | 13.87 | 5.73 | 10.56 | 28.44 | not run | 1.94 | error |
| Philosophers7 | 14,267,241 | not run | **0.51** | 8.26 | 5.81 | 41.37 | 1.09 | 10.69 | 23.38 | 41.91 | not run | 4.56 | 8.99 |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | sTLA+ | tla-next | everystate | TLC | fasttlc | tlz | SpectreTLC | goat | seirei-tla | tla-blood (jidohyun) | Zorn |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | 0.01 | 0.03 | 0.01 | 0.45 | 0.01 | 0.01 | 0.01 | 1.50 | not run | error | **0.00** |
| Queue | 44,044 | not run | 0.03 | 0.03 | 0.02 | 0.64 | 0.01 | 0.03 | 0.02 | 0.04 | not run | **0.01** | error |
| GameOfLife | 65,536 | not run | 0.03 | 0.21 | 0.22 | 2.67 | **0.01** | 0.92 | 1.13 | 5.96 | not run | 0.03 | error |
| Sailfish | 109,604 | not run | **0.13** | 0.53 | 3.02 | 4.96 | 3.73 | error | 1.78 | error | not run | error | error |
| Philosophers | 128,889 | not run | 0.03 | 0.06 | 0.06 | 0.91 | **0.02** | 0.13 | 0.11 | 0.21 | not run | 0.03 | 0.06 |
| SlushSmall | 274,678 | not run | **0.06** | 0.18 | 0.26 | 2.32 | 0.49 | 0.42 | 0.35 | 0.82 | not run | 1.33 | error |
| Commit | 282,251 | not run | 0.04 | 0.11 | 0.10 | 2.14 | **0.01** | 0.12 | 0.38 | 0.87 | not run | 0.05 | 0.07 |
| MCbtree | 374,727 | not run | **0.10** | 0.25 | 0.26 | 6.95 | 0.79 | 1.20 | error | error | not run | 4.26 | error |
| NanoMedium | 530,587 | not run | **0.13** | 0.41 | 1.69 | 3.70 | 1.90 | 1.35 | 1.14 | error | not run | error | error |
| MCBakery | 655,200 | not run | **0.06** | 0.47 | 0.53 | 4.42 | 2.32 | 0.82 | 4.13 | error | not run | 0.80 | error |
| MCLamportMutex | 724,274 | not run | **0.09** | 0.69 | 0.76 | 5.01 | 1.26 | 0.64 | 1.43 | 2.05 | not run | 0.35 | error |
| BinarySearch | 27,953 | not run | **0.03** | 0.36 | 1.43 | 1.73 | 0.71 | 0.44 | timeout | error | not run | error | error |
| TokenRing | 46,656 | not run | **0.03** | 0.21 | 0.06 | 1.42 | 0.05 | 0.10 | 0.15 | 0.34 | not run | error | error |
| ACP_SB | 54,944 | not run | 0.02 | 0.04 | 0.04 | 0.84 | 0.07 | 0.12 | 0.05 | error | not run | 0.22 | **0.01** |
| EWD998PCal | 321,370 | not run | **0.14** | 0.57 | 2.76 | 8.51 | error | 5.52 | error | error | not run | error | error |
| CoffeeCan1000 | 501,500 | not run | **0.13** | 1.49 | 1.82 | 14.22 | 1.51 | 3.28 | 0.94 | error | not run | error | error |
| FastPaxos | 25,617 | not run | **0.17** | 0.47 | 0.36 | 5.15 | 1.93 | error | 0.73 | WRONG | not run | error | 0.77 |
| MultiPaxosSmall | 343,796 | not run | **0.26** | 0.34 | 1.35 | 4.54 | 1.68 | 1.58 | 1.88 | 9.72 | not run | error | error |
| DieHard | invariant | not run | 0.01 | error | 0.01 | 0.39 | 0.01 | 0.01 | 0.00 | 0.01 | not run | **0.00** | 0.00 |
| SlidingPuzzles | invariant | not run | **0.05** | error | 0.21 | 1.02 | 0.23 | 0.23 | 0.15 | 0.34 | not run | error | error |
| CheckpointFailure | invariant | not run | **0.10** | error | 0.74 | 3.92 | 1.01 | error | 0.45 | 7.17 | not run | error | error |
| Deadlock | deadlock | not run | 0.01 | error | 0.01 | 0.34 | 0.01 | 0.01 | 0.00 | 0.00 | not run | **0.00** | 0.00 |
| ReplicatedLogLive | liveness | not run | 0.01 | 0.04 | **0.01** | 0.42 | 0.01 | 0.01 | error | 0.01 | not run | error | error |
| PaxosCommit | 1,321,761 | not run | **0.19** | 2.90 | 3.47 | 20.00 | 7.15 | 4.47 | 6.59 | 14.81 | not run | 1.27 | error |
| Philosophers7 | 14,267,241 | not run | **0.31** | 4.84 | 3.92 | 41.75 | 0.58 | 11.28 | 13.75 | 24.81 | not run | 2.70 | 4.99 |

## Peak memory in MB, 1 worker

| Model | blood-tla | sTLA+ | tla-next | everystate | TLC | fasttlc | tlz | SpectreTLC | goat | seirei-tla | tla-blood (jidohyun) | Zorn |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 5 | 25 | 24 | 12 | 142 | 23 | 12 | 4 | 144 | - | - | 5 |
| Queue | 5 | 30 | 20 | 16 | 175 | 14 | 9 | 12 | 19 | 301 | 7 | - |
| GameOfLife | 10 | 38 | 57 | 43 | 1,496 | 12 | 266 | 50 | 74 | 372 | 16 | - |
| Sailfish | 31 | 122 | 138 | 82 | 1,576 | 98 | - | 92 | - | 428 | - | - |
| Philosophers | 10 | 37 | 27 | 18 | 436 | 16 | 229 | 14 | 47 | 305 | 10 | 31 |
| SlushSmall | 32 | 62 | 38 | 32 | 1,347 | 75 | 261 | 34 | 122 | 349 | 173 | - |
| Commit | 28 | 54 | 32 | 34 | 1,253 | 20 | 226 | 41 | 97 | 377 | 22 | 15 |
| MCbtree | 47 | 92 | 52 | 37 | 1,588 | 71 | 33 | - | - | 457 | 1,431 | - |
| NanoMedium | 91 | 141 | 159 | 163 | 1,615 | 263 | 292 | 238 | - | - | - | - |
| MCBakery | 32 | 62 | 57 | 60 | 1,596 | 124 | 248 | 223 | - | 1,682 | 153 | - |
| MCLamportMutex | 36 | 66 | 129 | 72 | 1,629 | 167 | 267 | 107 | 274 | 388 | 67 | - |
| BinarySearch | 10 | 45 | 82 | 126 | 685 | 142 | 217 | - | - | - | - | - |
| TokenRing | 8 | 35 | 43 | 29 | 448 | 33 | 71 | 29 | 70 | - | - | - |
| ACP_SB | 6 | 30 | 23 | 16 | 287 | 27 | 74 | 11 | - | 311 | 87 | 6 |
| EWD998PCal | 55 | 77 | 149 | 57 | 1,833 | - | 269 | - | - | 330 | - | - |
| CoffeeCan1000 | 48 | 105 | 324 | 195 | 1,874 | 376 | 1,284 | 290 | - | - | - | - |
| FastPaxos | 56 | 135 | 94 | 22 | 1,517 | 249 | - | 16 | - | - | - | 24 |
| MultiPaxosSmall | 104 | 250 | 60 | 100 | 1,605 | 324 | 64 | 131 | 483 | - | - | - |
| DieHard | 4 | 23 | 18 | 12 | 118 | 21 | 10 | 4 | 7 | 6 | 4 | 5 |
| SlidingPuzzles | 9 | 53 | 41 | 15 | 417 | 31 | 243 | 6 | 21 | 118 | - | - |
| CheckpointFailure | 37 | 131 | 30 | 45 | 1,558 | 52 | - | 55 | 66 | - | - | - |
| Deadlock | 4 | 23 | 18 | 12 | 120 | 21 | 10 | 4 | 7 | 6 | 4 | 5 |
| ReplicatedLogLive | 5 | 31 | 25 | 14 | 190 | 23 | 11 | - | 10 | - | - | - |
| PaxosCommit | 119 | 254 | 263 | 306 | 1,858 | 651 | 336 | 372 | 1,142 | - | 81 | - |
| Philosophers7 | 444 | 532 | 387 | 463 | 2,087 | 444 | 316 | 873 | 4,389 | 549 | 633 | 2,183 |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| sTLA+ | 1.8x | 0.8x | 5.3x | 11 |
| tla-next | 3.2x | 1.5x | 5.3x | 11 |
| everystate | 3.5x | 1.3x | 6.4x | 11 |
| TLC | 2.7x | 1.6x | 5.1x | 11 |
| fasttlc | 3.7x | 1.7x | 5.7x | 10 |
| tlz | 3.3x | 1.0x | 6.2x | 11 |
| SpectreTLC | 4.4x | 1.2x | 6.7x | 9 |
| goat | 4.3x | 3.7x | 5.3x | 6 |
| tla-blood (jidohyun) | 3.9x | 1.4x | 7.6x | 7 |
| Zorn | 6.4x | 5.5x | 7.4x | 2 |

## Every cell that was not correct

| Checker | Model | Workers | Outcome | Reason | Output |
|---|---|---|---|---|---|
| tla-next | DieHard | 4 | error | did not finish (exit 1) | [log](logs/tla-next/DieHard.w4.r1.log) |
| tla-next | DieHard | 8 | error | did not finish (exit 1) | [log](logs/tla-next/DieHard.w8.r1.log) |
| tla-next | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](logs/tla-next/SlidingPuzzles.w4.r1.log) |
| tla-next | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](logs/tla-next/SlidingPuzzles.w8.r1.log) |
| tla-next | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](logs/tla-next/CheckpointFailure.w4.r1.log) |
| tla-next | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](logs/tla-next/CheckpointFailure.w8.r1.log) |
| tla-next | Deadlock | 4 | error | did not finish (exit 1) | [log](logs/tla-next/Deadlock.w4.r1.log) |
| tla-next | Deadlock | 8 | error | did not finish (exit 1) | [log](logs/tla-next/Deadlock.w8.r1.log) |
| fasttlc | EWD998PCal | 1 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w1.r1.log) |
| fasttlc | EWD998PCal | 4 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w4.r1.log) |
| fasttlc | EWD998PCal | 8 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w8.r1.log) |
| tlz | Sailfish | 1 | error | did not finish (exit 150) | [log](logs/tlz/Sailfish.w1.r1.log) |
| tlz | Sailfish | 4 | error | did not finish (exit 150) | [log](logs/tlz/Sailfish.w4.r1.log) |
| tlz | Sailfish | 8 | error | did not finish (exit 150) | [log](logs/tlz/Sailfish.w8.r1.log) |
| tlz | FastPaxos | 1 | error | did not finish (exit 150) | [log](logs/tlz/FastPaxos.w1.r1.log) |
| tlz | FastPaxos | 4 | error | did not finish (exit 150) | [log](logs/tlz/FastPaxos.w4.r1.log) |
| tlz | FastPaxos | 8 | error | did not finish (exit 150) | [log](logs/tlz/FastPaxos.w8.r1.log) |
| tlz | CheckpointFailure | 1 | error | did not finish (exit 150) | [log](logs/tlz/CheckpointFailure.w1.r1.log) |
| tlz | CheckpointFailure | 4 | error | did not finish (exit 150) | [log](logs/tlz/CheckpointFailure.w4.r1.log) |
| tlz | CheckpointFailure | 8 | error | did not finish (exit 150) | [log](logs/tlz/CheckpointFailure.w8.r1.log) |
| SpectreTLC | MCbtree | 1 | error | did not finish (exit 1) | [log](logs/spectretlc/MCbtree.w1.r1.log) |
| SpectreTLC | MCbtree | 4 | error | did not finish (exit 1) | [log](logs/spectretlc/MCbtree.w4.r1.log) |
| SpectreTLC | MCbtree | 8 | error | did not finish (exit 1) | [log](logs/spectretlc/MCbtree.w8.r1.log) |
| SpectreTLC | BinarySearch | 1 | timeout | no result in 300 s | [log](logs/spectretlc/BinarySearch.w1.r1.log) |
| SpectreTLC | BinarySearch | 4 | timeout | no result in 300 s | [log](logs/spectretlc/BinarySearch.w4.r1.log) |
| SpectreTLC | BinarySearch | 8 | timeout | no result in 300 s | [log](logs/spectretlc/BinarySearch.w8.r1.log) |
| SpectreTLC | EWD998PCal | 1 | error | did not finish (exit 1) | [log](logs/spectretlc/EWD998PCal.w1.r1.log) |
| SpectreTLC | EWD998PCal | 4 | error | did not finish (exit 1) | [log](logs/spectretlc/EWD998PCal.w4.r1.log) |
| SpectreTLC | EWD998PCal | 8 | error | did not finish (exit 1) | [log](logs/spectretlc/EWD998PCal.w8.r1.log) |
| SpectreTLC | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](logs/spectretlc/ReplicatedLogLive.w1.r1.log) |
| SpectreTLC | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](logs/spectretlc/ReplicatedLogLive.w4.r1.log) |
| SpectreTLC | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](logs/spectretlc/ReplicatedLogLive.w8.r1.log) |
| goat | Sailfish | 1 | error | did not finish (exit 2) | [log](logs/goat/Sailfish.w1.r1.log) |
| goat | Sailfish | 4 | error | did not finish (exit 2) | [log](logs/goat/Sailfish.w4.r1.log) |
| goat | Sailfish | 8 | error | did not finish (exit 2) | [log](logs/goat/Sailfish.w8.r1.log) |
| goat | MCbtree | 1 | error | did not finish (exit 2) | [log](logs/goat/MCbtree.w1.r1.log) |
| goat | MCbtree | 4 | error | did not finish (exit 2) | [log](logs/goat/MCbtree.w4.r1.log) |
| goat | MCbtree | 8 | error | did not finish (exit 2) | [log](logs/goat/MCbtree.w8.r1.log) |
| goat | NanoMedium | 1 | error | did not finish (exit 151) | [log](logs/goat/NanoMedium.w1.r1.log) |
| goat | NanoMedium | 4 | error | did not finish (exit 151) | [log](logs/goat/NanoMedium.w4.r1.log) |
| goat | NanoMedium | 8 | error | did not finish (exit 151) | [log](logs/goat/NanoMedium.w8.r1.log) |
| goat | MCBakery | 1 | error | did not finish (exit 150) | [log](logs/goat/MCBakery.w1.r1.log) |
| goat | MCBakery | 4 | error | did not finish (exit 150) | [log](logs/goat/MCBakery.w4.r1.log) |
| goat | MCBakery | 8 | error | did not finish (exit 150) | [log](logs/goat/MCBakery.w8.r1.log) |
| goat | BinarySearch | 1 | error | did not finish (exit 150) | [log](logs/goat/BinarySearch.w1.r1.log) |
| goat | BinarySearch | 4 | error | did not finish (exit 150) | [log](logs/goat/BinarySearch.w4.r1.log) |
| goat | BinarySearch | 8 | error | did not finish (exit 150) | [log](logs/goat/BinarySearch.w8.r1.log) |
| goat | ACP_SB | 1 | error | did not finish (exit 151) | [log](logs/goat/ACP_SB.w1.r1.log) |
| goat | ACP_SB | 4 | error | did not finish (exit 151) | [log](logs/goat/ACP_SB.w4.r1.log) |
| goat | ACP_SB | 8 | error | did not finish (exit 151) | [log](logs/goat/ACP_SB.w8.r1.log) |
| goat | EWD998PCal | 1 | error | did not finish (exit 150) | [log](logs/goat/EWD998PCal.w1.r1.log) |
| goat | EWD998PCal | 4 | error | did not finish (exit 150) | [log](logs/goat/EWD998PCal.w4.r1.log) |
| goat | EWD998PCal | 8 | error | did not finish (exit 150) | [log](logs/goat/EWD998PCal.w8.r1.log) |
| goat | CoffeeCan1000 | 1 | error | did not finish (exit 255) | [log](logs/goat/CoffeeCan1000.w1.r1.log) |
| goat | CoffeeCan1000 | 4 | error | did not finish (exit 255) | [log](logs/goat/CoffeeCan1000.w4.r1.log) |
| goat | CoffeeCan1000 | 8 | error | did not finish (exit 255) | [log](logs/goat/CoffeeCan1000.w8.r1.log) |
| goat | FastPaxos | 1 | timeout | no result in 300 s | [log](logs/goat/FastPaxos.w1.r1.log) |
| goat | FastPaxos | 4 | wrong | distinct states 388059, expected 25617 | [log](logs/goat/FastPaxos.w4.r1.log) |
| goat | FastPaxos | 8 | wrong | distinct states 388059, expected 25617 | [log](logs/goat/FastPaxos.w8.r1.log) |
| seirei-tla | DiningPhilosophers | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/DiningPhilosophers.w1.r1.log) |
| seirei-tla | NanoMedium | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/NanoMedium.w1.r1.log) |
| seirei-tla | BinarySearch | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/BinarySearch.w1.r1.log) |
| seirei-tla | TokenRing | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/TokenRing.w1.r1.log) |
| seirei-tla | CoffeeCan1000 | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/CoffeeCan1000.w1.r1.log) |
| seirei-tla | FastPaxos | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/FastPaxos.w1.r1.log) |
| seirei-tla | MultiPaxosSmall | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/MultiPaxosSmall.w1.r1.log) |
| seirei-tla | CheckpointFailure | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/CheckpointFailure.w1.r1.log) |
| seirei-tla | ReplicatedLogLive | 1 | error | did not finish (exit 255) | [log](logs/seirei-tla/ReplicatedLogLive.w1.r1.log) |
| seirei-tla | PaxosCommit | 1 | timeout | no result in 300 s | [log](logs/seirei-tla/PaxosCommit.w1.r1.log) |
| tla-blood (jidohyun) | DiningPhilosophers | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/DiningPhilosophers.w1.r1.log) |
| tla-blood (jidohyun) | DiningPhilosophers | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/DiningPhilosophers.w4.r1.log) |
| tla-blood (jidohyun) | DiningPhilosophers | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/DiningPhilosophers.w8.r1.log) |
| tla-blood (jidohyun) | Sailfish | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/Sailfish.w1.r1.log) |
| tla-blood (jidohyun) | Sailfish | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/Sailfish.w4.r1.log) |
| tla-blood (jidohyun) | Sailfish | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/Sailfish.w8.r1.log) |
| tla-blood (jidohyun) | NanoMedium | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/NanoMedium.w1.r1.log) |
| tla-blood (jidohyun) | NanoMedium | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/NanoMedium.w4.r1.log) |
| tla-blood (jidohyun) | NanoMedium | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/NanoMedium.w8.r1.log) |
| tla-blood (jidohyun) | BinarySearch | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/BinarySearch.w1.r1.log) |
| tla-blood (jidohyun) | BinarySearch | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/BinarySearch.w4.r1.log) |
| tla-blood (jidohyun) | BinarySearch | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/BinarySearch.w8.r1.log) |
| tla-blood (jidohyun) | TokenRing | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/TokenRing.w1.r1.log) |
| tla-blood (jidohyun) | TokenRing | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/TokenRing.w4.r1.log) |
| tla-blood (jidohyun) | TokenRing | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/TokenRing.w8.r1.log) |
| tla-blood (jidohyun) | EWD998PCal | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/EWD998PCal.w1.r1.log) |
| tla-blood (jidohyun) | EWD998PCal | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/EWD998PCal.w4.r1.log) |
| tla-blood (jidohyun) | EWD998PCal | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/EWD998PCal.w8.r1.log) |
| tla-blood (jidohyun) | CoffeeCan1000 | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/CoffeeCan1000.w1.r1.log) |
| tla-blood (jidohyun) | CoffeeCan1000 | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/CoffeeCan1000.w4.r1.log) |
| tla-blood (jidohyun) | CoffeeCan1000 | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/CoffeeCan1000.w8.r1.log) |
| tla-blood (jidohyun) | FastPaxos | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/FastPaxos.w1.r1.log) |
| tla-blood (jidohyun) | FastPaxos | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/FastPaxos.w4.r1.log) |
| tla-blood (jidohyun) | FastPaxos | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun/FastPaxos.w8.r1.log) |
| tla-blood (jidohyun) | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/MultiPaxosSmall.w1.r1.log) |
| tla-blood (jidohyun) | MultiPaxosSmall | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/MultiPaxosSmall.w4.r1.log) |
| tla-blood (jidohyun) | MultiPaxosSmall | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/MultiPaxosSmall.w8.r1.log) |
| tla-blood (jidohyun) | SlidingPuzzles | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/SlidingPuzzles.w1.r1.log) |
| tla-blood (jidohyun) | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/SlidingPuzzles.w4.r1.log) |
| tla-blood (jidohyun) | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/SlidingPuzzles.w8.r1.log) |
| tla-blood (jidohyun) | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/CheckpointFailure.w1.r1.log) |
| tla-blood (jidohyun) | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/CheckpointFailure.w4.r1.log) |
| tla-blood (jidohyun) | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/CheckpointFailure.w8.r1.log) |
| tla-blood (jidohyun) | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/ReplicatedLogLive.w1.r1.log) |
| tla-blood (jidohyun) | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/ReplicatedLogLive.w4.r1.log) |
| tla-blood (jidohyun) | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](logs/tla-blood-jidohyun/ReplicatedLogLive.w8.r1.log) |
| Zorn | Queue | 1 | error | did not finish (exit 1) | [log](logs/zorn/Queue.w1.r1.log) |
| Zorn | Queue | 4 | error | did not finish (exit 1) | [log](logs/zorn/Queue.w4.r1.log) |
| Zorn | Queue | 8 | error | did not finish (exit 1) | [log](logs/zorn/Queue.w8.r1.log) |
| Zorn | GameOfLife | 1 | error | did not finish (exit 1) | [log](logs/zorn/GameOfLife.w1.r1.log) |
| Zorn | GameOfLife | 4 | error | did not finish (exit 1) | [log](logs/zorn/GameOfLife.w4.r1.log) |
| Zorn | GameOfLife | 8 | error | did not finish (exit 1) | [log](logs/zorn/GameOfLife.w8.r1.log) |
| Zorn | Sailfish | 1 | error | did not finish (exit 1) | [log](logs/zorn/Sailfish.w1.r1.log) |
| Zorn | Sailfish | 4 | error | did not finish (exit 1) | [log](logs/zorn/Sailfish.w4.r1.log) |
| Zorn | Sailfish | 8 | error | did not finish (exit 1) | [log](logs/zorn/Sailfish.w8.r1.log) |
| Zorn | SlushSmall | 1 | error | did not finish (exit 1) | [log](logs/zorn/SlushSmall.w1.r1.log) |
| Zorn | SlushSmall | 4 | error | did not finish (exit 1) | [log](logs/zorn/SlushSmall.w4.r1.log) |
| Zorn | SlushSmall | 8 | error | did not finish (exit 1) | [log](logs/zorn/SlushSmall.w8.r1.log) |
| Zorn | MCbtree | 1 | error | did not finish (exit 1) | [log](logs/zorn/MCbtree.w1.r1.log) |
| Zorn | MCbtree | 4 | error | did not finish (exit 1) | [log](logs/zorn/MCbtree.w4.r1.log) |
| Zorn | MCbtree | 8 | error | did not finish (exit 1) | [log](logs/zorn/MCbtree.w8.r1.log) |
| Zorn | NanoMedium | 1 | error | did not finish (exit 1) | [log](logs/zorn/NanoMedium.w1.r1.log) |
| Zorn | NanoMedium | 4 | error | did not finish (exit 1) | [log](logs/zorn/NanoMedium.w4.r1.log) |
| Zorn | NanoMedium | 8 | error | did not finish (exit 1) | [log](logs/zorn/NanoMedium.w8.r1.log) |
| Zorn | MCBakery | 1 | error | did not finish (exit 1) | [log](logs/zorn/MCBakery.w1.r1.log) |
| Zorn | MCBakery | 4 | error | did not finish (exit 1) | [log](logs/zorn/MCBakery.w4.r1.log) |
| Zorn | MCBakery | 8 | error | did not finish (exit 1) | [log](logs/zorn/MCBakery.w8.r1.log) |
| Zorn | MCLamportMutex | 1 | error | did not finish (exit 1) | [log](logs/zorn/MCLamportMutex.w1.r1.log) |
| Zorn | MCLamportMutex | 4 | error | did not finish (exit 1) | [log](logs/zorn/MCLamportMutex.w4.r1.log) |
| Zorn | MCLamportMutex | 8 | error | did not finish (exit 1) | [log](logs/zorn/MCLamportMutex.w8.r1.log) |
| Zorn | BinarySearch | 1 | error | did not finish (exit 1) | [log](logs/zorn/BinarySearch.w1.r1.log) |
| Zorn | BinarySearch | 4 | error | did not finish (exit 1) | [log](logs/zorn/BinarySearch.w4.r1.log) |
| Zorn | BinarySearch | 8 | error | did not finish (exit 1) | [log](logs/zorn/BinarySearch.w8.r1.log) |
| Zorn | TokenRing | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/zorn/TokenRing.w1.r1.log) |
| Zorn | TokenRing | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/zorn/TokenRing.w4.r1.log) |
| Zorn | TokenRing | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/zorn/TokenRing.w8.r1.log) |
| Zorn | EWD998PCal | 1 | error | did not finish (exit 1) | [log](logs/zorn/EWD998PCal.w1.r1.log) |
| Zorn | EWD998PCal | 4 | error | did not finish (exit 1) | [log](logs/zorn/EWD998PCal.w4.r1.log) |
| Zorn | EWD998PCal | 8 | error | did not finish (exit 1) | [log](logs/zorn/EWD998PCal.w8.r1.log) |
| Zorn | CoffeeCan1000 | 1 | error | did not finish (exit 1) | [log](logs/zorn/CoffeeCan1000.w1.r1.log) |
| Zorn | CoffeeCan1000 | 4 | error | did not finish (exit 1) | [log](logs/zorn/CoffeeCan1000.w4.r1.log) |
| Zorn | CoffeeCan1000 | 8 | error | did not finish (exit 1) | [log](logs/zorn/CoffeeCan1000.w8.r1.log) |
| Zorn | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](logs/zorn/MultiPaxosSmall.w1.r1.log) |
| Zorn | MultiPaxosSmall | 4 | error | did not finish (exit 1) | [log](logs/zorn/MultiPaxosSmall.w4.r1.log) |
| Zorn | MultiPaxosSmall | 8 | error | did not finish (exit 1) | [log](logs/zorn/MultiPaxosSmall.w8.r1.log) |
| Zorn | SlidingPuzzles | 1 | error | did not finish (exit 1) | [log](logs/zorn/SlidingPuzzles.w1.r1.log) |
| Zorn | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](logs/zorn/SlidingPuzzles.w4.r1.log) |
| Zorn | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](logs/zorn/SlidingPuzzles.w8.r1.log) |
| Zorn | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](logs/zorn/CheckpointFailure.w1.r1.log) |
| Zorn | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](logs/zorn/CheckpointFailure.w4.r1.log) |
| Zorn | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](logs/zorn/CheckpointFailure.w8.r1.log) |
| Zorn | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](logs/zorn/ReplicatedLogLive.w1.r1.log) |
| Zorn | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](logs/zorn/ReplicatedLogLive.w4.r1.log) |
| Zorn | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](logs/zorn/ReplicatedLogLive.w8.r1.log) |
| Zorn | PaxosCommit | 1 | error | did not finish (exit 1) | [log](logs/zorn/PaxosCommit.w1.r1.log) |
| Zorn | PaxosCommit | 4 | error | did not finish (exit 1) | [log](logs/zorn/PaxosCommit.w4.r1.log) |
| Zorn | PaxosCommit | 8 | error | did not finish (exit 1) | [log](logs/zorn/PaxosCommit.w8.r1.log) |

## Run-to-run spread

For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.

| Checker | Median spread | Cells |
|---|---:|---:|
| blood-tla | 33% | 25 |
| sTLA+ | 39% | 75 |
| tla-next | 33% | 67 |
| everystate | 32% | 75 |
| TLC | 31% | 75 |
| fasttlc | 32% | 72 |
| tlz | 26% | 66 |
| SpectreTLC | 28% | 63 |
| goat | 31% | 48 |
| seirei-tla | 24% | 15 |
| tla-blood (jidohyun) | 38% | 39 |
| Zorn | 39% | 24 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| blood-tla | v0.2.0 (266b2e2) | blood-tla v0.2.0 (266b2e2) |
| sTLA+ | v1.55.0 (3712a8c) | sTLA+ v1.55.0 (3712a8c) |
| tla-next | v0.5.0 (adde7d8) | tla-next v0.5.0 (adde7d8) |
| everystate | npm everystate@0.4.14 | everystate 0.4.14 (npm) |
| TLC | v1.8.0, build 2026.12.24.191811 (a121004), Temurin JDK 25.0.5.1+2 | TLC v1.8.0, Version 2026.12.24.191811 (rev: a121004) |
| fasttlc | v0.7.0 (cf4fed2), release binary | fasttlc v0.7.0 (cf4fed28ab6d737cb3133576352219f4a1b85a98), release binary fasttlc-x86_64-unknown-linux-gnu.tar.gz |
| tlz | v0.7.0 (0f34eb8) | tlz v0.7.0 (0f34eb8) |
| SpectreTLC | main 4aed463 | SpectreTLC (4aed46335f9d9b3ea80b8eeb6037552be0b463a9) |
| goat | v0.0.2 (2c21cc8) | goat v0.0.2 (2c21cc8) |
| seirei-tla | main ecfc51b | seirei-tla (ecfc51ba0af8ace6ab101248a3c98b2a2b82858d), Blood 0.0.30 |
| tla-blood (jidohyun) | main 2e8b740 | tla-blood (2e8b7401341f1b1aa7748009626a2ac6cdbe1c4f), Blood 0.0.26 |
| Zorn | v0.3.1 (5f10cd5) | Zorn v0.3.1 (5f10cd5) |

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
