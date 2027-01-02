# TLA+ model checker benchmark

4 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2027-01-01T22:19:00+0000.

Machine: AMD EPYC (Zen 5, family 26 model 68), 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 7 Boat `large` VMs; all 4 checkers for each model ran interleaved on the same VM. All shards reported the same CPU model, core count, RAM, and kernel. Calibration loop time ranged from 0.133s to 0.170s. CPU steal (`%st`) ranged from 0.03% to 1.42%.

Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s.

15 attempts did not pass the acceptance rule of this run and do not count: CheckpointFailure 2, MCLamportMutex 5, Sailfish 1, TokenRing 1, Queue 1, DieHard 3, FastPaxos 1, MultiPaxosSmall 1.

The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and TLC, everystate and fasttlc, which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker. On EWD998PCal the comparison uses only TLC and everystate, because fasttlc did not get it right.

Load average before each run: median 1.7, highest 6.4, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 0.7, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 8.8x (25) | 8.7x (25) | 10.6x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |
| [fasttlc](https://github.com/danialhasan/fasttlc) | Rust | interpreter | 24/25 | 0 | 10.0x (24) | 10.3x (24) | 11.9x (24) |
| [tla-blood (jidohyun, compiled)](https://github.com/jidohyun/tla-blood) | Blood | aot | 10/25 | 0 | 105x (10) | 87.9x (10) | 103x (10) |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| everystate | 54.0x (1/1) | 6.9x (10/10) | 5.2x (5/5) | 5.9x (2/2) | 22.6x (5/5) | 6.1x (2/2) |
| fasttlc | 36.8x (1/1) | 11.2x (10/10) | 7.8x (4/5) | 1.9x (2/2) | 14.4x (5/5) | 9.7x (2/2) |
| tla-blood (jidohyun, compiled) | - (0/1) | 93.6x (6/10) | - (0/5) | - (0/2) | 293x (2/5) | 52.0x (2/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | everystate | TLC | fasttlc | tla-blood (jidohyun, compiled) |
|---|---|---|---|---|---|---|
| DiningPhilosophers | startup | 58 states |  |  |  | error |
| Queue | safety | 44,044 states |  |  |  |  |
| GameOfLife | safety | 65,536 states |  |  |  |  |
| Sailfish | safety | 109,604 states |  |  |  | error |
| Philosophers | safety | 128,889 states |  |  |  |  |
| SlushSmall | safety | 274,678 states |  |  |  | error |
| Commit | safety | 282,251 states |  |  |  |  |
| MCbtree | safety | 374,727 states |  |  |  | error |
| NanoMedium | safety | 530,587 states |  |  |  | error |
| MCBakery | safety | 655,200 states |  |  |  |  |
| MCLamportMutex | safety | 724,274 states |  |  |  |  |
| BinarySearch | liveness | 27,953 states |  |  |  | error |
| TokenRing | liveness | 46,656 states |  |  |  | error |
| ACP_SB | liveness | 54,944 states |  |  |  | error |
| EWD998PCal | liveness | 321,370 states |  |  | error | error |
| CoffeeCan1000 | liveness | 501,500 states |  |  |  | error |
| FastPaxos | symmetry | 25,617 states |  |  |  | error |
| MultiPaxosSmall | symmetry | 343,796 states |  |  |  | error |
| DieHard | violation | invariant violation |  |  |  |  |
| SlidingPuzzles | violation | invariant violation |  |  |  | error |
| CheckpointFailure | violation | invariant violation |  |  |  | error |
| Deadlock | violation | deadlock violation |  |  |  |  |
| ReplicatedLogLive | violation | liveness violation |  |  |  | error |
| PaxosCommit | large | 1,321,761 states |  |  |  |  |
| Philosophers7 | large | 14,267,241 states |  |  |  |  |

## Wall time in seconds, 1 worker

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | everystate | TLC | fasttlc | tla-blood (jidohyun, compiled) |
|---|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.01** | 0.46 | 0.01 | error |
| Queue | 44,044 | 0.03 | 0.61 | 0.01 | **0.00** |
| GameOfLife | 65,536 | 0.86 | 8.27 | 0.01 | **0.01** |
| Sailfish | 109,604 | **17.48** | 25.48 | 21.04 | error |
| Philosophers | 128,889 | 0.12 | 1.34 | 0.02 | **0.02** |
| SlushSmall | 274,678 | **1.16** | 4.86 | 2.26 | error |
| Commit | 282,251 | 0.28 | 5.48 | **0.03** | 0.06 |
| MCbtree | 374,727 | **0.81** | 22.99 | 3.59 | error |
| NanoMedium | 530,587 | **8.34** | 13.96 | 9.79 | error |
| MCBakery | 655,200 | 1.20 | 7.01 | 4.10 | **0.29** |
| MCLamportMutex | 724,274 | 2.95 | 9.75 | 7.20 | **0.28** |
| BinarySearch | 27,953 | **0.56** | 1.74 | 0.62 | error |
| TokenRing | 46,656 | 0.19 | 1.62 | **0.06** | error |
| ACP_SB | 54,944 | **0.10** | 0.97 | 0.20 | error |
| EWD998PCal | 321,370 | **17.53** | 24.92 | error | error |
| CoffeeCan1000 | 501,500 | **2.35** | 24.63 | 2.52 | error |
| FastPaxos | 25,617 | **1.51** | 21.43 | 10.71 | error |
| MultiPaxosSmall | 343,796 | **5.75** | 14.05 | 7.71 | error |
| DieHard | invariant | 0.00 | 0.37 | 0.01 | **0.00** |
| SlidingPuzzles | invariant | **0.75** | 1.56 | 0.89 | error |
| CheckpointFailure | invariant | **2.89** | 10.41 | 4.81 | error |
| Deadlock | deadlock | 0.00 | 0.38 | 0.01 | **0.00** |
| ReplicatedLogLive | liveness | **0.01** | 0.54 | 0.01 | error |
| PaxosCommit | 1,321,761 | 16.60 | 92.13 | 39.00 | **0.87** |
| Philosophers7 | 14,267,241 | 16.21 | 108 | **2.75** | 4.23 |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | everystate | TLC | fasttlc | tla-blood (jidohyun, compiled) |
|---|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.01** | 0.50 | 0.01 | error |
| Queue | 44,044 | 0.02 | 0.61 | 0.01 | **0.01** |
| GameOfLife | 65,536 | 0.36 | 3.08 | **0.01** | 0.01 |
| Sailfish | 109,604 | **5.16** | 7.63 | 6.73 | error |
| Philosophers | 128,889 | 0.06 | 0.92 | 0.02 | **0.01** |
| SlushSmall | 274,678 | **0.44** | 2.37 | 0.72 | error |
| Commit | 282,251 | 0.14 | 2.17 | **0.02** | 0.03 |
| MCbtree | 374,727 | **0.42** | 8.18 | 1.22 | error |
| NanoMedium | 530,587 | **2.52** | 4.59 | 3.18 | error |
| MCBakery | 655,200 | 0.83 | 4.53 | 2.71 | **0.15** |
| MCLamportMutex | 724,274 | 1.09 | 4.19 | 1.99 | **0.13** |
| BinarySearch | 27,953 | 1.20 | 1.58 | **0.66** | error |
| TokenRing | 46,656 | 0.07 | 1.29 | **0.05** | error |
| ACP_SB | 54,944 | **0.05** | 0.87 | 0.08 | error |
| EWD998PCal | 321,370 | **4.85** | 8.54 | error | error |
| CoffeeCan1000 | 501,500 | 2.04 | 14.13 | **1.72** | error |
| FastPaxos | 25,617 | **0.54** | 6.99 | 3.23 | error |
| MultiPaxosSmall | 343,796 | **2.40** | 5.29 | 2.78 | error |
| DieHard | invariant | 0.00 | 0.41 | 0.01 | **0.00** |
| SlidingPuzzles | invariant | **0.28** | 0.97 | 0.34 | error |
| CheckpointFailure | invariant | **1.25** | 4.56 | 1.45 | error |
| Deadlock | deadlock | 0.00 | 0.36 | 0.01 | **0.00** |
| ReplicatedLogLive | liveness | **0.01** | 0.40 | 0.01 | error |
| PaxosCommit | 1,321,761 | 6.88 | 27.12 | 13.20 | **0.38** |
| Philosophers7 | 14,267,241 | 5.81 | 41.37 | **1.09** | 1.79 |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | everystate | TLC | fasttlc | tla-blood (jidohyun, compiled) |
|---|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.01** | 0.45 | 0.01 | error |
| Queue | 44,044 | 0.02 | 0.64 | 0.01 | **0.01** |
| GameOfLife | 65,536 | 0.22 | 2.67 | 0.01 | **0.01** |
| Sailfish | 109,604 | **3.02** | 4.96 | 3.73 | error |
| Philosophers | 128,889 | 0.06 | 0.91 | 0.02 | **0.01** |
| SlushSmall | 274,678 | **0.26** | 2.32 | 0.49 | error |
| Commit | 282,251 | 0.10 | 2.14 | **0.01** | 0.02 |
| MCbtree | 374,727 | **0.26** | 6.95 | 0.79 | error |
| NanoMedium | 530,587 | **1.69** | 3.70 | 1.90 | error |
| MCBakery | 655,200 | 0.53 | 4.42 | 2.32 | **0.14** |
| MCLamportMutex | 724,274 | 0.76 | 5.01 | 1.26 | **0.09** |
| BinarySearch | 27,953 | 1.29 | 1.77 | **0.66** | error |
| TokenRing | 46,656 | 0.06 | 1.42 | **0.05** | error |
| ACP_SB | 54,944 | **0.04** | 0.84 | 0.07 | error |
| EWD998PCal | 321,370 | **2.76** | 8.51 | error | error |
| CoffeeCan1000 | 501,500 | 1.82 | 14.22 | **1.51** | error |
| FastPaxos | 25,617 | **0.34** | 4.59 | 1.71 | error |
| MultiPaxosSmall | 343,796 | **1.30** | 4.23 | 1.59 | error |
| DieHard | invariant | 0.01 | 0.39 | 0.01 | **0.00** |
| SlidingPuzzles | invariant | **0.21** | 1.02 | 0.23 | error |
| CheckpointFailure | invariant | **0.74** | 3.92 | 1.01 | error |
| Deadlock | deadlock | 0.01 | 0.34 | 0.01 | **0.00** |
| ReplicatedLogLive | liveness | **0.01** | 0.42 | 0.01 | error |
| PaxosCommit | 1,321,761 | 3.71 | 18.18 | 7.73 | **0.25** |
| Philosophers7 | 14,267,241 | 3.92 | 41.75 | **0.58** | 1.14 |

## Peak memory in MB, 1 worker

| Model | everystate | TLC | fasttlc | tla-blood (jidohyun, compiled) |
|---|---:|---:|---:|---:|
| DiningPhilosophers | 12 | 142 | 23 | - |
| Queue | 16 | 175 | 14 | 5 |
| GameOfLife | 43 | 1,496 | 12 | 7 |
| Sailfish | 82 | 1,576 | 98 | - |
| Philosophers | 18 | 436 | 16 | 8 |
| SlushSmall | 32 | 1,347 | 75 | - |
| Commit | 34 | 1,253 | 20 | 21 |
| MCbtree | 37 | 1,588 | 71 | - |
| NanoMedium | 163 | 1,615 | 263 | - |
| MCBakery | 60 | 1,596 | 124 | 119 |
| MCLamportMutex | 72 | 1,629 | 167 | 60 |
| BinarySearch | 126 | 678 | 142 | - |
| TokenRing | 29 | 448 | 33 | - |
| ACP_SB | 16 | 287 | 27 | - |
| EWD998PCal | 57 | 1,833 | - | - |
| CoffeeCan1000 | 195 | 1,874 | 376 | - |
| FastPaxos | 22 | 1,213 | 249 | - |
| MultiPaxosSmall | 100 | 1,596 | 325 | - |
| DieHard | 12 | 118 | 21 | 3 |
| SlidingPuzzles | 15 | 417 | 31 | - |
| CheckpointFailure | 45 | 1,558 | 52 | - |
| Deadlock | 12 | 120 | 21 | 3 |
| ReplicatedLogLive | 14 | 190 | 23 | - |
| PaxosCommit | 304 | 1,798 | 651 | 70 |
| Philosophers7 | 463 | 2,087 | 444 | 689 |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| everystate | 3.5x | 1.3x | 6.4x | 11 |
| TLC | 2.7x | 1.6x | 5.1x | 11 |
| fasttlc | 3.7x | 1.7x | 5.7x | 10 |
| tla-blood (jidohyun, compiled) | 3.0x | 2.0x | 3.7x | 5 |

## Build time of checkers that compile each model

These checkers build a program for the model before they check it. The tables above time the check alone. This table adds the build, in seconds, median per model.

| Checker | Model | Build | Check | Build and check |
|---|---|---:|---:|---:|
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | Queue | 1.40 | 0.00 | 1.41 |
| tla-blood (jidohyun, compiled) | GameOfLife | 1.58 | 0.01 | 1.59 |
| tla-blood (jidohyun, compiled) | Sailfish | 0.07 | - | - |
| tla-blood (jidohyun, compiled) | Philosophers | 1.19 | 0.02 | 1.21 |
| tla-blood (jidohyun, compiled) | SlushSmall | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | Commit | 1.44 | 0.06 | 1.50 |
| tla-blood (jidohyun, compiled) | MCbtree | 0.03 | - | - |
| tla-blood (jidohyun, compiled) | NanoMedium | 0.03 | - | - |
| tla-blood (jidohyun, compiled) | MCBakery | 2.14 | 0.29 | 2.43 |
| tla-blood (jidohyun, compiled) | MCLamportMutex | 1.44 | 0.28 | 1.72 |
| tla-blood (jidohyun, compiled) | BinarySearch | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | TokenRing | 1.51 | - | - |
| tla-blood (jidohyun, compiled) | ACP_SB | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | EWD998PCal | 0.02 | - | - |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 0.03 | - | - |
| tla-blood (jidohyun, compiled) | FastPaxos | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | DieHard | 1.24 | 0.00 | 1.24 |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | Deadlock | 1.21 | 0.00 | 1.21 |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 0.01 | - | - |
| tla-blood (jidohyun, compiled) | PaxosCommit | 4.83 | 0.87 | 5.70 |
| tla-blood (jidohyun, compiled) | Philosophers7 | 1.52 | 4.23 | 5.75 |

## Every cell that was not correct

| Checker | Model | Workers | Outcome | Reason | Output |
|---|---|---|---|---|---|
| fasttlc | EWD998PCal | 1 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w1.r1.log) |
| fasttlc | EWD998PCal | 4 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w4.r1.log) |
| fasttlc | EWD998PCal | 8 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w8.r1.log) |
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/DiningPhilosophers.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/DiningPhilosophers.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/DiningPhilosophers.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | Sailfish | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/Sailfish.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | Sailfish | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/Sailfish.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | Sailfish | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/Sailfish.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlushSmall | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/SlushSmall.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlushSmall | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/SlushSmall.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlushSmall | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/SlushSmall.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MCbtree | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/MCbtree.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MCbtree | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/MCbtree.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MCbtree | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/MCbtree.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | NanoMedium | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/NanoMedium.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | NanoMedium | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/NanoMedium.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | NanoMedium | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/NanoMedium.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | BinarySearch | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/BinarySearch.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | BinarySearch | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/BinarySearch.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | BinarySearch | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/BinarySearch.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | TokenRing | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun-compile/TokenRing.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | TokenRing | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun-compile/TokenRing.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | TokenRing | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](logs/tla-blood-jidohyun-compile/TokenRing.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ACP_SB | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/ACP_SB.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ACP_SB | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/ACP_SB.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ACP_SB | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/ACP_SB.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | EWD998PCal | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/EWD998PCal.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | EWD998PCal | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/EWD998PCal.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | EWD998PCal | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/EWD998PCal.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/CoffeeCan1000.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/CoffeeCan1000.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/CoffeeCan1000.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | FastPaxos | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/FastPaxos.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | FastPaxos | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/FastPaxos.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | FastPaxos | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/FastPaxos.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/MultiPaxosSmall.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/MultiPaxosSmall.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/MultiPaxosSmall.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/SlidingPuzzles.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/SlidingPuzzles.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/SlidingPuzzles.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/CheckpointFailure.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/CheckpointFailure.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/CheckpointFailure.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/ReplicatedLogLive.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/ReplicatedLogLive.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](logs/tla-blood-jidohyun-compile/ReplicatedLogLive.w8.r1.log.prepare) |

## Run-to-run spread

For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.

| Checker | Median spread | Cells |
|---|---:|---:|
| everystate | 31% | 75 |
| TLC | 29% | 75 |
| fasttlc | 30% | 72 |
| tla-blood (jidohyun, compiled) | 33% | 30 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| everystate | npm everystate@0.4.14 | everystate 0.4.14 (npm) |
| TLC | v1.8.0, build 2026.12.24.191811 (a121004), Temurin JDK 25.0.5.1+2 | TLC v1.8.0, Version 2026.12.24.191811 (rev: a121004) |
| fasttlc | v0.7.0 (cf4fed2), release binary | fasttlc v0.7.0 (cf4fed28ab6d737cb3133576352219f4a1b85a98), release binary fasttlc-x86_64-unknown-linux-gnu.tar.gz |
| tla-blood (jidohyun, compiled) | main 2e8b740, -compile | tla-blood (2e8b7401341f1b1aa7748009626a2ac6cdbe1c4f), Blood 0.0.26, -compile |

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
