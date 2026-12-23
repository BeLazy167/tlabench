# TLA+ model checker benchmark

30 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2026-12-21T03:39:56+0000.

Machine: AMD EPYC (Zen 5, family 26 model 68, 4292 MHz), 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 7 Boat `large` VMs; all 28 checkers for each model ran interleaved on the same VM. All shards reported the same CPU model, core count, RAM, and kernel. Calibration loop time ranged from 0.139s to 0.168s. CPU steal (`%st`) ranged from 0.10% to 1.20%.

**Stateright-TLA was timed later**, on 2026-12-23, on 6 other VMs with the same CPU model. TLC ran beside it, and every speed against TLC for Stateright-TLA uses those runs. TLC was slower there than in the main run: 14% at 1 worker, 21% at 4 workers, 25% at 8 workers. The times in seconds for Stateright-TLA are therefore a little high beside the other checkers. The runs are in [boat-2026-12-23](../boat-2026-12-23/REPORT.md).

**blood-tla was timed later**, on 2026-12-23, on 4 other VMs with the same CPU model. TLC ran beside it, and every speed against TLC for blood-tla uses those runs. TLC was slower there than in the main run: 14% at 1 worker, 17% at 4 workers, 21% at 8 workers. The times in seconds for blood-tla are therefore a little high beside the other checkers. The runs are in [boat-2026-12-23-blood-tla](../boat-2026-12-23-blood-tla/REPORT.md).

Load average before each run: median 2.1, highest 12.1, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 1.3, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [blood-tla](https://github.com/BeLazy167/blood-tla) | Blood | jit | 25/25 | 0 | 162x (25) | - | - |
| [tiger-tla](https://github.com/voiys/tiger-tla) | Zig | jit | 25/25 | 0 | 30.1x (25) | 26.1x (25) | 25.3x (25) |
| [tlx](https://github.com/tlaplus-x/tlx) | Rust | jit | 25/25 | 0 | 14.0x (25) | 13.7x (25) | 14.3x (25) |
| [tiger-tla (AOT)](https://github.com/voiys/tiger-tla) | Zig | aot | 25/25 | 0 | 12.7x (25) | 9.5x (25) | 8.8x (25) |
| [Manyan](https://github.com/soasme/manyan) | C | interpreter | 25/25 | 0 | 10.5x (25) | 11.1x (25) | 13.4x (25) |
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 9.2x (25) | 9.7x (25) | 10.8x (25) |
| [tlc-rs (taehoon1lee/tla-rs)](https://github.com/taehoon1lee/tla-rs) | Rust | interpreter | 25/25 | 0 | 4.4x (25) | 4.1x (25) | 4.2x (25) |
| [Statehound](https://github.com/allthingssecurity/statehound) | Rust | interpreter | 25/25 | 0 | 2.9x (25) | 3.2x (25) | 3.2x (25) |
| [Stateright-TLA](https://github.com/ANRGUSC/stateright-frontends) | Rust | interpreter | 25/25 | 0 | 1.8x (25) | 2.3x (25) | 2.8x (25) |
| [tla-rs (bbcvc)](https://github.com/bbcvc/tla-rs) | Rust | interpreter | 25/25 | 0 | 1.4x (25) | 1.3x (25) | 1.5x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |
| [tlc-static](https://github.com/yashikota/tlc-static) | Java (GraalVM native-image) | interpreter | 25/25 | 0 | 0.5x (25) | 0.6x (25) | 0.7x (25) |
| [fasttlc](https://github.com/danialhasan/fasttlc) | Rust | interpreter | 24/25 | 0 | 10.1x (24) | 10.3x (24) | 11.4x (24) |
| [tla-ts (Bun)](https://github.com/aidenybai/tla-ts) | TypeScript | interpreter | 24/25 | 3 | 5.2x (24) | 3.6x (24) | 2.9x (24) |
| [tla-ts (Node)](https://github.com/aidenybai/tla-ts) | TypeScript | interpreter | 24/25 | 3 | 5.0x (24) | 4.0x (24) | 3.3x (24) |
| [WarpSpec](https://github.com/praveenperera/warpspec) | Rust | jit | 24/25 | 0 | 4.1x (24) | 3.3x (24) | 3.0x (24) |
| [dive](https://github.com/jeffreykentjr/dive) | Rust | interpreter | 24/25 | 0 | 4.0x (24) | 4.3x (24) | 4.7x (24) |
| [tla-mc (compiled)](https://github.com/ddalton/tla-mc) | Rust | aot | 22/25 | 0 | 4.5x (22) | 6.0x (22) | 7.5x (22) |
| [tla-mc](https://github.com/ddalton/tla-mc) | Rust | interpreter | 22/25 | 0 | 2.8x (22) | 3.8x (22) | 4.5x (22) |
| [tlac](https://github.com/sedited/tlac) | Java + C | aot | 21/25 | 0 | 27.5x (21) | 32.6x (21) | 37.1x (21) |
| [Manyan (JIT)](https://github.com/soasme/manyan) | C | jit | 21/25 | 0 | 11.1x (21) | 12.5x (21) | 14.1x (22) |
| [IronTLA](https://github.com/miolini/irontla) | LLVM IR | interpreter | 21/25 | 6 | 5.4x (21) | 6.5x (21) | 8.4x (21) |
| [diodor](https://github.com/enode/diodor) | Rust | interpreter | 20/25 | 0 | 9.6x (20) | 10.6x (20) | 11.3x (20) |
| [tlc-rs](https://github.com/samuraisatoshi/tlc-rs) | Rust | interpreter | 19/25 | 0 | 2.3x (19) | 3.0x (19) | 4.1x (19) |
| [tla-lean](https://github.com/alok/tla-lean) | Lean 4 | interpreter | 19/25 | 0 | 1.0x (19) | 0.7x (18) | 0.8x (17) |
| [tlago](https://github.com/glycerine/tlago) | Go | interpreter | 17/25 | 0 | 0.2x (17) | 0.1x (14) | 0.1x (14) |
| [moon-tla](https://github.com/Sam-Hui-dot/moon-tla) | MoonBit | interpreter | 16/25 | 0 | 3.1x (16) | - | - |
| [TLA++](https://github.com/zoratu/tlaplusplus) | Rust | interpreter | 13/25 | 13 | 0.2x (13) | 0.2x (16) | 0.3x (16) |
| [tla-rs](https://github.com/fabracht/tla-rs) | Rust | interpreter | 11/25 | 0 | 1.6x (11) | - | - |
| [AemiFormal](https://github.com/g-cqd/AemiFormal) | Swift | interpreter | 0/25 | 0 | - | - | - |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| blood-tla | 136x (1/1) | 193x (10/10) | 163x (5/5) | 115x (2/2) | 120x (5/5) | 225x (2/2) |
| tiger-tla | 111x (1/1) | 34.9x (10/10) | 18.5x (5/5) | 13.6x (2/2) | 33.2x (5/5) | 42.5x (2/2) |
| tlx | 15.5x (1/1) | 14.5x (10/10) | 15.8x (5/5) | 10.9x (2/2) | 11.4x (5/5) | 18.1x (2/2) |
| tiger-tla (AOT) | 87.0x (1/1) | 8.3x (10/10) | 17.5x (5/5) | 13.7x (2/2) | 8.7x (5/5) | 44.6x (2/2) |
| Manyan | 87.0x (1/1) | 6.1x (10/10) | 8.6x (5/5) | 9.9x (2/2) | 29.3x (5/5) | 6.8x (2/2) |
| everystate | 95.3x (1/1) | 6.6x (10/10) | 5.3x (5/5) | 5.9x (2/2) | 24.6x (5/5) | 7.2x (2/2) |
| tlc-rs (taehoon1lee/tla-rs) | 78.2x (1/1) | 2.6x (10/10) | 2.8x (5/5) | 2.9x (2/2) | 17.7x (5/5) | 2.1x (2/2) |
| Statehound | 18.7x (1/1) | 1.8x (10/10) | 2.9x (5/5) | 1.8x (2/2) | 7.8x (5/5) | 2.0x (2/2) |
| Stateright-TLA | 10.2x (1/1) | 1.3x (10/10) | 1.8x (5/5) | 1.2x (2/2) | 3.1x (5/5) | 1.1x (2/2) |
| tla-rs (bbcvc) | 34.5x (1/1) | 0.7x (10/10) | 1.4x (5/5) | 0.6x (2/2) | 5.7x (5/5) | 0.5x (2/2) |
| tlc-static | 3.3x (1/1) | 0.4x (10/10) | 0.3x (5/5) | 0.5x (2/2) | 1.6x (5/5) | 0.4x (2/2) |
| fasttlc | 53.1x (1/1) | 10.3x (10/10) | 7.7x (4/5) | 2.0x (2/2) | 15.8x (5/5) | 10.8x (2/2) |
| tla-ts (Bun) | 3.2x (1/1) | 6.2x (10/10) | 5.6x (5/5) | 9.7x (2/2) | 4.1x (5/5) | 0.8x (1/2) |
| tla-ts (Node) | 3.1x (1/1) | 6.1x (10/10) | 5.5x (5/5) | 9.4x (2/2) | 3.4x (5/5) | 1.1x (1/2) |
| WarpSpec | 23.1x (1/1) | 3.7x (10/10) | 2.2x (5/5) | 2.0x (2/2) | 3.1x (4/5) | 44.3x (2/2) |
| dive | 38.7x (1/1) | 2.9x (10/10) | 3.2x (5/5) | 2.6x (2/2) | 11.1x (4/5) | 2.3x (2/2) |
| tla-mc (compiled) | 42.1x (1/1) | 3.7x (8/10) | 3.9x (5/5) | 0.9x (2/2) | 12.0x (4/5) | 3.6x (2/2) |
| tla-mc | 38.2x (1/1) | 1.7x (8/10) | 2.6x (5/5) | 0.7x (2/2) | 10.6x (4/5) | 1.5x (2/2) |
| tlac | 67.9x (1/1) | 22.1x (10/10) | 17.3x (3/5) | 31.0x (2/2) | 76.0x (3/5) | 20.1x (2/2) |
| Manyan (JIT) | 57.1x (1/1) | 6.6x (9/10) | 9.3x (4/5) | 10.0x (2/2) | 24.5x (5/5) | - (0/2) |
| IronTLA | 109x (1/1) | 2.1x (8/10) | 2.7x (4/5) | 20.0x (1/2) | 26.0x (5/5) | 2.0x (2/2) |
| diodor | 82.5x (1/1) | 7.0x (9/10) | 6.3x (3/5) | 15.0x (1/2) | 19.5x (4/5) | 4.8x (2/2) |
| tlc-rs | 41.4x (1/1) | 1.2x (8/10) | 3.1x (2/5) | 1.0x (2/2) | 7.2x (4/5) | 1.2x (2/2) |
| tla-lean | 58.2x (1/1) | 0.7x (8/10) | 0.4x (2/5) | 0.1x (2/2) | 3.2x (4/5) | 1.3x (2/2) |
| tlago | 2.3x (1/1) | 0.1x (7/10) | 0.1x (3/5) | 0.1x (1/2) | 0.7x (5/5) | - (0/2) |
| moon-tla | 101x (1/1) | 0.8x (7/10) | 3.7x (2/5) | - (0/2) | 26.6x (4/5) | 0.7x (2/2) |
| TLA++ | 0.3x (1/1) | 0.1x (5/10) | 0.4x (4/5) | - (0/2) | 0.1x (3/5) | - (0/2) |
| tla-rs | 79.1x (1/1) | 0.2x (5/10) | 0.5x (2/5) | - (0/2) | 19.8x (3/5) | - (0/2) |
| AemiFormal | - (0/1) | - (0/10) | - (0/5) | - (0/2) | - (0/5) | - (0/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | blood-tla | tiger-tla | tlx | tiger-tla (AOT) | Manyan | everystate | tlc-rs (taehoon1lee/tla-rs) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | tla-ts (Bun) | tla-ts (Node) | WarpSpec | dive | tla-mc (compiled) | tla-mc | tlac | Manyan (JIT) | IronTLA | diodor | tlc-rs | tla-lean | tlago | moon-tla | TLA++ | tla-rs | AemiFormal |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DiningPhilosophers | startup | 58 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| Queue | safety | 44,044 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| GameOfLife | safety | 65,536 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |
| Sailfish | safety | 109,604 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |  | error | error |  |  | timeout | timeout | error | WRONG | error | error |
| Philosophers | safety | 128,889 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| SlushSmall | safety | 274,678 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout at 4w, timeout at 8w |  | error |  | error |
| Commit | safety | 282,251 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| MCbtree | safety | 374,727 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  | timeout | error | WRONG | error | error |
| NanoMedium | safety | 530,587 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |  |  |  |  |  | error | error | error | WRONG | error | error |
| MCBakery | safety | 655,200 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |  |  |  |  | error | error |
| MCLamportMutex | safety | 724,274 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | WRONG |  |  |  | timeout at 4w, timeout at 8w |  | error |  | error |
| BinarySearch | liveness | 27,953 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error | timeout |  | error |  | error | error |
| TokenRing | liveness | 46,656 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  | error |  |  |  | WRONG |  | error |
| ACP_SB | liveness | 54,944 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| EWD998PCal | liveness | 321,370 states |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  |  |  |  | error | error |  | error | error | error | timeout | error |  | error | error |
| CoffeeCan1000 | liveness | 501,500 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  | error | timeout | error |  | error | error |
| FastPaxos | symmetry | 25,617 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout at 4w, timeout at 8w | timeout | timeout | timeout | error | error |
| MultiPaxosSmall | symmetry | 343,796 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | WRONG | error |  |  | timeout at 4w, timeout at 8w | error | timeout, WRONG at 8w | timeout | error |
| DieHard | violation | invariant violation |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| SlidingPuzzles | violation | invariant violation |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  |  |  |  |  |  |  | error |
| CheckpointFailure | violation | invariant violation |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  |  |  |  |  |  |  | timeout at 4w, timeout at 8w | error | error | error | error |
| Deadlock | violation | deadlock violation |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| ReplicatedLogLive | violation | liveness violation |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error | error | error |  |  | error | error | error |  |  | timeout | error | error |
| PaxosCommit | large | 1,321,761 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  | timeout at 8w | timeout |  | timeout | timeout | error |
| Philosophers7 | large | 14,267,241 states |  |  |  |  |  |  |  |  |  |  |  |  |  | WRONG | WRONG |  |  |  |  |  | error |  |  |  |  | timeout |  | timeout | timeout | error |

## Wall time in seconds, 1 worker

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | tiger-tla | tlx | tiger-tla (AOT) | Manyan | everystate | tlc-rs (taehoon1lee/tla-rs) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | tla-ts (Bun) | tla-ts (Node) | WarpSpec | dive | tla-mc (compiled) | tla-mc | tlac | Manyan (JIT) | IronTLA | diodor | tlc-rs | tla-lean | tlago | moon-tla | TLA++ | tla-rs | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | **0.00** | 0.00 | 0.03 | 0.01 | 0.01 | 0.00 | 0.01 | 0.03 | 0.05 | 0.01 | 0.48 | 0.15 | 0.01 | 0.15 | 0.15 | 0.02 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.01 | 0.21 | 0.00 | 1.39 | 0.01 | error |
| Queue | 44,044 | **0.00** | 0.01 | 0.05 | 0.14 | 0.03 | 0.02 | 0.05 | 0.08 | 0.11 | 0.13 | 0.45 | 0.74 | 0.01 | 0.11 | 0.11 | 0.13 | 0.05 | 0.05 | 0.07 | 0.01 | 0.03 | 0.03 | 0.03 | 0.08 | 0.02 | 1.30 | 0.15 | 1.39 | 0.25 | error |
| GameOfLife | 65,536 | 0.01 | **0.00** | 0.23 | 0.12 | 1.67 | 0.74 | 4.19 | 6.07 | 9.62 | 20.89 | 7.25 | 39.48 | 0.01 | 1.06 | 0.61 | 1.03 | 4.88 | 13.09 | 26.77 | 0.54 | 1.49 | 15.51 | 2.29 | 15.12 | 140 | 160 | 28.72 | 55.95 | error | error |
| Sailfish | 109,604 | **0.10** | 1.54 | 0.57 | 3.32 | 7.33 | 16.38 | 13.34 | 20.55 | 28.17 | 39.50 | 23.22 | 85.92 | 20.55 | 5.66 | 6.38 | 56.18 | 17.17 | error | error | 4.29 | error | error | 1.47 | 35.01 | timeout | timeout | error | WRONG | error | error |
| Philosophers | 128,889 | **0.01** | 0.01 | 0.12 | 0.18 | 0.13 | 0.10 | 0.49 | 0.51 | 0.93 | 1.81 | 1.39 | 2.55 | 0.02 | 0.16 | 0.20 | 0.14 | 0.24 | 0.28 | 0.62 | 0.04 | 0.13 | 0.80 | 0.05 | 0.64 | 0.14 | 16.32 | 0.90 | 10.85 | 6.38 | error |
| SlushSmall | 274,678 | **0.03** | 0.20 | 0.33 | 1.56 | 0.70 | 1.10 | 2.21 | 2.48 | 5.30 | 6.37 | 4.70 | 9.15 | 2.16 | 0.89 | 0.84 | 0.31 | 2.06 | 1.04 | 2.57 | 0.40 | 0.70 | 2.09 | 2.93 | 4.00 | 40.88 | 76.18 | 6.03 | error | 44.71 | error |
| Commit | 282,251 | **0.03** | 0.03 | 0.26 | 0.16 | 0.83 | 0.39 | 2.58 | 3.06 | 4.08 | 7.35 | 4.41 | 7.67 | 0.05 | 0.30 | 0.32 | 0.26 | 1.11 | 0.93 | 2.70 | 0.08 | 0.80 | 2.09 | 0.15 | 3.03 | 0.42 | 98.23 | 5.03 | 39.88 | 15.91 | error |
| MCbtree | 374,727 | **0.09** | 0.39 | 3.03 | 0.47 | 1.64 | 0.65 | 3.65 | 7.59 | 14.15 | 27.07 | 20.66 | 46.42 | 3.26 | 2.28 | 1.99 | 3.41 | 2.93 | 1.66 | 3.44 | 0.45 | 1.75 | 7.43 | 3.41 | error | 69.17 | timeout | error | WRONG | error | error |
| NanoMedium | 530,587 | **0.10** | 1.29 | 0.71 | 1.32 | 2.10 | 7.22 | 5.28 | 9.20 | 14.27 | 17.01 | 12.06 | 27.13 | 8.64 | 2.15 | 2.16 | 19.87 | 4.58 | error | error | 2.05 | 2.30 | 5.59 | 22.72 | 16.64 | error | error | error | WRONG | error | error |
| MCBakery | 655,200 | **0.07** | 6.64 | 0.52 | 6.54 | 1.36 | 1.18 | 2.73 | 5.65 | 8.98 | 11.72 | 6.35 | 15.41 | 4.08 | 1.26 | 1.98 | 15.95 | 3.24 | 2.92 | 6.94 | 0.16 | 1.48 | 5.54 | error | error | 44.30 | 145 | 10.13 | 69.99 | error | error |
| MCLamportMutex | 724,274 | **0.07** | 1.18 | 1.05 | 1.95 | 3.59 | 3.27 | 5.29 | 6.72 | 12.30 | 20.56 | 10.04 | 48.86 | 7.87 | 2.35 | 2.51 | 0.78 | 8.27 | 4.47 | 8.59 | 0.33 | 3.84 | WRONG | 0.80 | 11.31 | 63.67 | 180 | 18.86 | error | 131 | error |
| BinarySearch | 27,953 | **0.01** | 0.05 | 0.12 | 0.05 | 0.24 | 0.54 | 0.70 | 0.73 | 0.47 | 1.48 | 1.51 | 12.02 | 0.61 | 0.29 | 0.37 | 1.96 | 0.47 | 1.16 | 0.62 | 0.13 | 0.27 | 0.84 | error | error | timeout | 20.95 | error | 5.38 | error | error |
| TokenRing | 46,656 | **0.01** | 0.05 | 0.10 | 0.05 | 0.14 | 0.14 | 0.42 | 0.31 | 2.26 | 0.62 | 1.27 | 4.09 | 0.04 | 0.18 | 0.18 | 0.25 | 0.56 | 0.26 | 0.41 | error | 0.14 | 0.26 | 0.65 | error | 3.24 | 12.92 | 0.22 | WRONG | 0.87 | error |
| ACP_SB | 54,944 | **0.01** | 0.04 | 0.07 | 0.06 | 0.10 | 0.10 | 0.24 | 0.29 | 0.41 | 0.89 | 0.87 | 0.96 | 0.21 | 0.20 | 0.20 | 0.14 | 0.22 | 0.11 | 0.23 | 0.03 | 0.10 | 0.21 | 0.03 | 0.38 | 2.38 | 8.27 | 0.37 | 7.56 | 4.30 | error |
| EWD998PCal | 321,370 | **0.60** | 2.91 | 1.14 | 2.88 | 3.57 | 13.69 | 8.01 | 18.84 | 18.99 | 32.35 | 21.05 | 73.36 | error | 3.22 | 3.01 | 91.10 | 7.03 | 8.61 | 26.92 | error | error | 13.40 | error | error | error | timeout | error | 39.50 | error | error |
| CoffeeCan1000 | 501,500 | **0.06** | 1.13 | 1.02 | 1.13 | 1.59 | 2.13 | 8.68 | 3.63 | 13.46 | 6.84 | 24.81 | 117 | 2.53 | 4.77 | 4.54 | 2.82 | 6.34 | 3.68 | 5.10 | 1.66 | 1.52 | error | 5.90 | 5.76 | error | timeout | error | 11.46 | error | error |
| FastPaxos | 25,617 | **0.07** | 1.30 | 1.24 | 1.34 | 0.96 | 1.33 | 4.35 | 8.40 | 12.77 | 27.67 | 19.00 | 28.64 | 8.98 | 0.81 | 0.81 | 2.79 | 7.56 | 44.52 | 49.91 | 0.59 | 0.96 | 0.95 | 1.27 | 19.88 | 184 | timeout | timeout | timeout | error | error |
| MultiPaxosSmall | 343,796 | **0.38** | 0.99 | 1.62 | 0.94 | 2.52 | 5.09 | 6.70 | 8.60 | 16.66 | 24.07 | 12.47 | 40.13 | 6.36 | 3.09 | 3.30 | 20.26 | 4.63 | 6.76 | 9.11 | 0.42 | 2.48 | WRONG | error | 10.97 | 117 | 192 | error | timeout | timeout | error |
| DieHard | invariant | **0.00** | 0.00 | 0.03 | 0.13 | 0.00 | 0.01 | 0.00 | 0.03 | 0.04 | 0.01 | 0.45 | 0.11 | 0.01 | 0.14 | 0.20 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.01 | 0.01 | 0.11 | 0.00 | 1.61 | 0.00 | error |
| SlidingPuzzles | invariant | **0.02** | 0.52 | 0.31 | 0.53 | 0.35 | 0.58 | 0.78 | 0.77 | 1.39 | 1.85 | 1.38 | 2.40 | 0.71 | 0.38 | 0.46 | 10.33 | 0.82 | 0.42 | 0.75 | error | 0.36 | 0.62 | 0.21 | 1.92 | 5.24 | 11.10 | 2.69 | 37.45 | 2.66 | error |
| CheckpointFailure | invariant | **0.10** | 0.38 | 0.52 | 0.44 | 0.89 | 2.50 | 5.05 | 3.75 | 20.83 | 21.67 | 10.85 | 21.19 | 4.38 | 0.90 | 0.99 | error | 2.33 | 2.93 | 3.67 | 0.29 | 0.93 | 3.28 | 4.11 | 10.00 | 50.33 | 183 | error | error | error | error |
| Deadlock | deadlock | **0.00** | 0.01 | 0.02 | 0.12 | 0.00 | 0.00 | 0.01 | 0.03 | 0.03 | 0.01 | 0.41 | 0.11 | 0.01 | 0.14 | 0.16 | 0.02 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.00 | 0.01 | 0.01 | 0.01 | 0.10 | 0.01 | 1.38 | 0.00 | error |
| ReplicatedLogLive | liveness | 0.01 | 0.01 | 0.08 | 0.01 | 0.02 | 0.01 | 0.01 | 0.03 | 0.15 | 0.07 | 0.58 | 0.24 | 0.01 | 0.22 | 0.25 | 0.86 | error | error | error | error | 0.02 | **0.01** | error | error | error | 0.36 | 0.01 | timeout | error | error |
| PaxosCommit | 1,321,761 | **0.21** | 1.55 | 2.63 | 1.61 | 9.67 | 12.04 | 27.08 | 28.63 | 70.13 | 147 | 83.39 | 138 | 29.22 | 98.63 | 76.54 | 0.79 | 39.33 | 19.07 | 43.67 | 4.03 | error | 25.00 | 25.11 | 65.40 | 244 | timeout | 138 | timeout | timeout | error |
| Philosophers7 | 14,267,241 | **1.07** | 3.42 | 11.11 | 2.98 | 21.40 | 15.27 | 80.02 | 79.72 | 145 | 306 | 115 | 416 | 2.82 | WRONG | WRONG | 6.17 | 46.34 | 39.03 | 94.35 | 5.89 | error | 99.51 | 16.82 | 107 | 22.77 | timeout | 154 | timeout | timeout | error |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | tiger-tla | tlx | tiger-tla (AOT) | Manyan | everystate | tlc-rs (taehoon1lee/tla-rs) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | tla-ts (Bun) | tla-ts (Node) | WarpSpec | dive | tla-mc (compiled) | tla-mc | tlac | Manyan (JIT) | IronTLA | diodor | tlc-rs | tla-lean | tlago | moon-tla | TLA++ | tla-rs | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | 0.01 | 0.03 | 0.01 | 0.01 | 0.01 | 0.00 | 0.02 | 0.04 | 0.01 | 0.50 | 0.15 | 0.01 | 0.13 | 0.12 | 0.02 | 0.01 | 0.01 | 0.01 | **0.00** | 0.01 | 0.00 | 0.01 | 0.03 | 0.01 | 0.21 | not run | 1.43 | not run | error |
| Queue | 44,044 | not run | **0.00** | 0.04 | 0.15 | 0.02 | 0.02 | 0.05 | 0.07 | 0.07 | 0.07 | 0.52 | 0.38 | 0.01 | 0.12 | 0.11 | 0.12 | 0.04 | 0.02 | 0.03 | 0.01 | 0.02 | 0.02 | 0.02 | 0.04 | 0.02 | 1.77 | not run | 1.43 | not run | error |
| GameOfLife | 65,536 | not run | **0.00** | 0.17 | 0.11 | 0.54 | 0.30 | 4.12 | 1.89 | 3.33 | 6.22 | 2.93 | 11.04 | 0.01 | 0.44 | 0.30 | 1.05 | 1.56 | 3.58 | 6.81 | 0.15 | 0.53 | 4.27 | 0.80 | 4.46 | 138 | 238 | not run | 18.16 | not run | error |
| Sailfish | 109,604 | not run | 1.11 | **0.23** | 2.75 | 2.24 | 4.57 | 3.94 | 6.09 | 10.06 | 12.95 | 7.03 | 24.10 | 5.89 | 2.03 | 2.22 | 23.37 | 5.26 | error | error | 1.17 | error | error | 0.65 | 8.97 | timeout | timeout | not run | WRONG | not run | error |
| Philosophers | 128,889 | not run | **0.01** | 0.05 | 0.19 | 0.06 | 0.06 | 0.29 | 0.27 | 0.33 | 0.55 | 0.78 | 0.98 | 0.01 | 0.24 | 0.20 | 0.14 | 0.16 | 0.10 | 0.19 | 0.01 | 0.06 | 0.25 | 0.03 | 0.18 | 0.15 | 20.44 | not run | 3.54 | not run | error |
| SlushSmall | 274,678 | not run | 0.18 | **0.12** | 1.29 | 0.30 | 0.37 | 0.85 | 0.81 | 1.37 | 2.46 | 2.15 | 3.65 | 0.72 | 0.86 | 0.59 | 0.23 | 0.85 | 0.33 | 0.98 | 0.13 | 0.29 | 0.61 | 1.21 | 1.01 | 40.53 | timeout | not run | error | not run | error |
| Commit | 282,251 | not run | **0.02** | 0.10 | 0.14 | 0.30 | 0.14 | 0.89 | 1.11 | 1.10 | 2.03 | 1.86 | 3.08 | 0.02 | 0.31 | 0.28 | 0.18 | 0.56 | 0.28 | 0.66 | 0.03 | 0.27 | 0.47 | 0.07 | 0.86 | 0.33 | 114 | not run | 12.52 | not run | error |
| MCbtree | 374,727 | not run | 0.23 | 1.01 | 0.32 | 0.89 | 0.30 | 1.35 | 2.68 | 3.70 | 8.35 | 6.36 | 13.08 | 1.06 | 1.62 | 1.18 | 3.36 | 1.11 | 0.44 | 1.06 | **0.14** | 0.85 | 2.14 | 1.18 | error | 68.65 | timeout | not run | WRONG | not run | error |
| NanoMedium | 530,587 | not run | 0.45 | **0.32** | 0.49 | 0.96 | 2.10 | 2.43 | 2.94 | 4.52 | 5.92 | 4.12 | 11.74 | 2.67 | 1.33 | 0.94 | 10.42 | 1.93 | error | error | 0.52 | 0.96 | 1.57 | 8.04 | 4.31 | error | error | not run | WRONG | not run | error |
| MCBakery | 655,200 | not run | 7.64 | 0.54 | 7.40 | 0.53 | 0.76 | 2.16 | 2.79 | 4.11 | 8.71 | 6.67 | 13.35 | 2.62 | 1.46 | 1.42 | 13.97 | 1.45 | 1.96 | 5.48 | **0.11** | 0.54 | 3.85 | error | error | 42.02 | 159 | not run | 29.31 | not run | error |
| MCLamportMutex | 724,274 | not run | 0.58 | 0.30 | 1.65 | 1.11 | 1.22 | 1.82 | 2.14 | 3.78 | 8.78 | 4.49 | 21.23 | 1.95 | 1.18 | 0.99 | 0.57 | 3.28 | 1.30 | 3.02 | **0.12** | 1.07 | WRONG | 0.32 | 3.18 | 69.12 | timeout | not run | error | not run | error |
| BinarySearch | 27,953 | not run | **0.04** | 0.11 | 0.04 | 0.26 | 1.06 | 0.57 | 0.71 | 0.39 | 1.50 | 1.56 | 10.04 | 0.65 | 0.30 | 0.38 | 1.86 | 0.49 | 1.30 | 0.56 | 0.14 | 0.26 | 0.73 | error | error | timeout | 24.79 | not run | 4.58 | not run | error |
| TokenRing | 46,656 | not run | 0.05 | 0.08 | 0.05 | 0.08 | 0.06 | 0.41 | 0.31 | 2.00 | 0.61 | 0.98 | 1.47 | **0.04** | 0.17 | 0.19 | 0.25 | 0.64 | 0.11 | 0.17 | error | 0.08 | 0.26 | 0.26 | error | 3.34 | 15.87 | not run | WRONG | not run | error |
| ACP_SB | 54,944 | not run | 0.04 | 0.04 | 0.05 | 0.04 | 0.05 | 0.21 | 0.15 | 0.17 | 0.33 | 0.79 | 0.43 | 0.08 | 0.22 | 0.21 | 0.13 | 0.11 | 0.04 | 0.06 | **0.01** | 0.04 | 0.07 | 0.02 | 0.11 | 2.14 | 10.61 | not run | 2.59 | not run | error |
| EWD998PCal | 321,370 | not run | 1.23 | **0.51** | 1.25 | 1.06 | 3.75 | 2.53 | 5.19 | 5.34 | 19.44 | 6.81 | 21.03 | error | 1.60 | 1.11 | 17.66 | 2.59 | 2.10 | 8.11 | error | error | 3.93 | error | error | error | timeout | not run | 11.39 | not run | error |
| CoffeeCan1000 | 501,500 | not run | 0.97 | **0.76** | 0.92 | 0.90 | 1.73 | 7.91 | 2.83 | 12.21 | 7.67 | 13.48 | 44.28 | 1.89 | 4.40 | 4.49 | 3.30 | 6.07 | 2.68 | 3.20 | 1.57 | 0.80 | error | 3.54 | 2.37 | error | timeout | not run | 6.89 | not run | error |
| FastPaxos | 25,617 | not run | 0.26 | 0.59 | 0.25 | 0.33 | 0.56 | 1.38 | 2.70 | 4.79 | 11.73 | 5.29 | 7.26 | 3.15 | 0.83 | 0.91 | 1.78 | 2.67 | 11.73 | 12.44 | **0.20** | 0.38 | 0.53 | 0.39 | 4.20 | timeout | 98.22 | not run | 71.40 | not run | error |
| MultiPaxosSmall | 343,796 | not run | 0.43 | 0.76 | 0.40 | 0.94 | 1.87 | 2.67 | 3.90 | 4.74 | 8.71 | 4.80 | 14.23 | 2.33 | 2.39 | 1.78 | 20.75 | 1.82 | 1.92 | 2.43 | **0.13** | 0.91 | WRONG | error | 3.08 | 125 | timeout | not run | timeout | not run | error |
| DieHard | invariant | not run | 0.00 | 0.02 | 0.12 | 0.00 | 0.00 | **0.00** | 0.03 | 0.04 | 0.01 | 0.42 | 0.10 | 0.01 | 0.11 | 0.11 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.02 | 0.00 | 0.09 | not run | 1.63 | not run | error |
| SlidingPuzzles | invariant | not run | 0.50 | 0.12 | 0.51 | 0.20 | 0.23 | 0.91 | 0.35 | 0.48 | 2.39 | 0.77 | 0.94 | 0.29 | 0.39 | 0.48 | 0.77 | 0.27 | 0.13 | 0.24 | error | 0.21 | 0.22 | **0.11** | 0.51 | 5.18 | 39.87 | not run | 22.62 | not run | error |
| CheckpointFailure | invariant | not run | 0.12 | 0.26 | 0.18 | 0.36 | 1.01 | 6.23 | 2.14 | 8.16 | 28.18 | 3.80 | 8.42 | 1.39 | 0.93 | 0.92 | error | 0.81 | 0.86 | 1.07 | **0.08** | 0.34 | 0.88 | 1.05 | 1.96 | 51.20 | timeout | not run | error | not run | error |
| Deadlock | deadlock | not run | **0.00** | 0.03 | 0.14 | 0.00 | 0.00 | 0.00 | 0.03 | 0.04 | 0.01 | 0.45 | 0.13 | 0.01 | 0.12 | 0.14 | 0.01 | 0.01 | 0.02 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.02 | 0.01 | 0.11 | not run | 1.34 | not run | error |
| ReplicatedLogLive | liveness | not run | 0.01 | 0.06 | 0.01 | 0.02 | 0.01 | 0.01 | 0.03 | 0.16 | 0.07 | 0.50 | 0.15 | 0.01 | 0.18 | 0.16 | 0.64 | error | error | error | error | 0.02 | **0.00** | error | error | error | 0.33 | not run | timeout | not run | error |
| PaxosCommit | 1,321,761 | not run | 0.94 | 1.07 | 1.83 | 4.90 | 4.36 | 10.05 | 9.39 | 18.43 | 67.33 | 28.90 | 70.50 | 9.52 | 36.03 | 24.14 | **0.68** | 10.13 | 7.45 | 14.73 | 1.20 | error | 8.73 | 7.36 | 20.99 | 289 | timeout | not run | 204 | not run | error |
| Philosophers7 | 14,267,241 | not run | 1.31 | 2.98 | **1.00** | 8.97 | 6.47 | 24.89 | 26.93 | 46.93 | 89.35 | 40.36 | 186 | 1.07 | WRONG | WRONG | 1.97 | 29.90 | 10.21 | 30.40 | 1.79 | error | 28.50 | 5.73 | 25.21 | 24.61 | timeout | not run | 409 | not run | error |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold.

| Model | Distinct states | blood-tla | tiger-tla | tlx | tiger-tla (AOT) | Manyan | everystate | tlc-rs (taehoon1lee/tla-rs) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | tla-ts (Bun) | tla-ts (Node) | WarpSpec | dive | tla-mc (compiled) | tla-mc | tlac | Manyan (JIT) | IronTLA | diodor | tlc-rs | tla-lean | tlago | moon-tla | TLA++ | tla-rs | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | **0.00** | 0.03 | 0.00 | 0.01 | 0.01 | 0.01 | 0.03 | 0.05 | 0.02 | 0.39 | 0.11 | 0.01 | 0.10 | 0.09 | 0.02 | 0.02 | 0.01 | 0.02 | 0.00 | 0.01 | 0.01 | 0.01 | 0.02 | 0.01 | 0.18 | not run | 1.43 | not run | error |
| Queue | 44,044 | not run | **0.00** | 0.03 | 0.18 | 0.03 | 0.02 | 0.08 | 0.11 | 0.05 | 0.07 | 0.58 | 0.32 | 0.01 | 0.12 | 0.13 | 0.14 | 0.05 | 0.03 | 0.04 | 0.01 | 0.03 | 0.02 | 0.02 | 0.04 | 0.03 | 1.69 | not run | 1.41 | not run | error |
| GameOfLife | 65,536 | not run | **0.00** | 0.18 | 0.11 | 0.32 | 0.18 | 4.16 | 5.39 | 2.20 | 3.58 | 2.66 | 7.24 | 0.01 | 0.60 | 0.35 | 1.09 | 1.04 | 1.97 | 3.85 | 0.09 | 0.32 | 2.28 | 0.52 | 2.53 | 139 | 219 | not run | 11.14 | not run | error |
| Sailfish | 109,604 | not run | 1.14 | **0.20** | 2.93 | 1.20 | 2.48 | 2.20 | 3.51 | 6.79 | 9.32 | 4.79 | 15.68 | 3.17 | 2.49 | 2.38 | 16.31 | 2.81 | error | error | 0.63 | error | error | 0.44 | 4.74 | timeout | timeout | not run | WRONG | not run | error |
| Philosophers | 128,889 | not run | **0.01** | 0.07 | 0.22 | 0.04 | 0.05 | 0.27 | 0.21 | 0.21 | 0.35 | 0.79 | 0.93 | 0.01 | 0.22 | 0.19 | 0.15 | 0.12 | 0.06 | 0.13 | 0.01 | 0.04 | 0.17 | 0.03 | 0.11 | 0.11 | 23.15 | not run | 2.57 | not run | error |
| SlushSmall | 274,678 | not run | 0.20 | 0.13 | 1.34 | 0.16 | 0.24 | 0.57 | 0.57 | 0.87 | 1.47 | 2.49 | 3.16 | 0.43 | 0.91 | 0.78 | 0.23 | 0.55 | 0.21 | 0.71 | **0.08** | 0.17 | 0.33 | 0.88 | 0.63 | 39.35 | timeout | not run | error | not run | error |
| Commit | 282,251 | not run | **0.01** | 0.08 | 0.13 | 0.17 | 0.10 | 0.65 | 0.78 | 0.73 | 1.50 | 1.77 | 2.33 | 0.01 | 0.34 | 0.26 | 0.18 | 0.46 | 0.15 | 0.42 | 0.02 | 0.16 | 0.25 | 0.06 | 0.46 | 0.23 | 131 | not run | 7.35 | not run | error |
| MCbtree | 374,727 | not run | 0.22 | 0.83 | 0.31 | 0.51 | 0.21 | 1.04 | 2.09 | 2.03 | 4.71 | 5.14 | 8.91 | 0.67 | 1.87 | 1.48 | 3.57 | 0.81 | 0.26 | 0.62 | **0.10** | 0.54 | 1.22 | 0.86 | error | 72.02 | timeout | not run | WRONG | not run | error |
| NanoMedium | 530,587 | not run | 0.42 | **0.24** | 0.44 | 0.61 | 1.20 | 1.94 | 1.98 | 2.68 | 4.42 | 3.83 | 8.96 | 1.45 | 1.99 | 1.33 | 8.36 | 1.12 | error | error | 0.34 | 0.60 | 0.85 | 5.68 | 2.20 | error | error | not run | WRONG | not run | error |
| MCBakery | 655,200 | not run | 6.82 | 0.31 | 7.10 | 0.38 | 0.66 | 2.58 | 2.81 | 4.38 | 7.68 | 5.15 | 11.48 | 2.51 | 1.72 | 1.68 | 9.45 | 1.35 | 1.99 | 5.40 | **0.13** | 0.37 | 4.27 | error | error | 46.24 | 185 | not run | 20.71 | not run | error |
| MCLamportMutex | 724,274 | not run | 0.53 | 0.23 | 1.70 | 0.59 | 0.74 | 1.07 | 1.30 | 2.14 | 5.17 | 5.47 | 18.90 | 1.09 | 1.58 | 1.04 | 0.58 | 2.21 | 0.70 | 1.70 | **0.07** | 0.63 | WRONG | 0.22 | 2.01 | 63.11 | timeout | not run | error | not run | error |
| BinarySearch | 27,953 | not run | **0.04** | 0.10 | 0.04 | 0.28 | 1.13 | 0.60 | 0.73 | 0.41 | 1.47 | 1.63 | 9.50 | 0.67 | 0.29 | 0.33 | 1.91 | 0.51 | 1.76 | 0.57 | 0.15 | 0.28 | 0.70 | error | error | timeout | 26.12 | not run | 4.13 | not run | error |
| TokenRing | 46,656 | not run | 0.06 | 0.07 | 0.05 | 0.08 | 0.05 | 0.40 | 0.31 | 1.99 | 0.62 | 0.99 | 1.24 | **0.04** | 0.20 | 0.19 | 0.26 | 0.70 | 0.09 | 0.13 | error | 0.08 | 0.25 | 0.21 | error | 3.34 | 18.51 | not run | WRONG | not run | error |
| ACP_SB | 54,944 | not run | 0.04 | 0.04 | 0.05 | 0.03 | 0.03 | 0.21 | 0.15 | 0.14 | 0.23 | 0.83 | 0.39 | 0.06 | 0.28 | 0.24 | 0.14 | 0.10 | 0.04 | 0.05 | **0.01** | 0.03 | 0.04 | 0.03 | 0.08 | 2.08 | 11.48 | not run | 1.68 | not run | error |
| EWD998PCal | 321,370 | not run | 1.18 | **0.42** | 1.17 | 0.63 | 2.12 | 1.52 | 3.18 | 2.68 | 26.87 | 5.29 | 13.07 | error | 1.80 | 1.46 | 10.58 | 1.64 | 1.13 | 4.88 | error | 0.64 | 2.15 | error | error | error | timeout | not run | 6.45 | not run | error |
| CoffeeCan1000 | 501,500 | not run | 0.85 | **0.60** | 0.87 | 1.02 | 1.71 | 9.28 | 3.47 | 10.90 | 7.11 | 7.83 | 33.77 | 1.76 | 4.83 | 5.22 | 3.16 | 5.48 | 2.90 | 3.14 | 1.53 | 0.98 | error | 2.60 | 1.86 | error | timeout | not run | 6.48 | not run | error |
| FastPaxos | 25,617 | not run | 0.29 | 0.69 | 0.25 | 0.22 | 0.27 | 0.96 | 1.70 | 2.86 | 10.47 | 3.35 | 7.41 | 1.38 | 1.17 | 0.95 | 2.78 | 1.36 | 7.12 | 9.37 | **0.13** | 0.23 | 0.35 | 0.30 | 2.45 | timeout | 115 | not run | 46.43 | not run | error |
| MultiPaxosSmall | 343,796 | not run | 0.23 | 0.55 | 0.24 | 0.58 | 1.32 | 1.93 | 2.35 | 2.79 | 6.08 | 3.33 | 8.66 | 1.50 | 2.11 | 2.20 | 20.64 | 1.23 | 1.13 | 1.40 | **0.08** | 0.60 | WRONG | error | 1.50 | 120 | timeout | not run | WRONG | not run | error |
| DieHard | invariant | not run | **0.00** | 0.02 | 0.12 | 0.00 | 0.00 | 0.00 | 0.03 | 0.05 | 0.01 | 0.41 | 0.10 | 0.01 | 0.11 | 0.10 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.00 | 0.00 | 0.02 | 0.01 | 0.10 | not run | 1.61 | not run | error |
| SlidingPuzzles | invariant | not run | 0.48 | 0.10 | 0.53 | 0.17 | 0.17 | 0.81 | 0.29 | 0.32 | 2.24 | 0.89 | 0.68 | 0.21 | 0.31 | 0.40 | 0.63 | 0.18 | 0.09 | 0.14 | error | 0.18 | 0.14 | **0.09** | 0.29 | 4.82 | 41.80 | not run | 21.76 | not run | error |
| CheckpointFailure | invariant | not run | 0.09 | 0.20 | 0.16 | 0.20 | 0.65 | 6.30 | 1.35 | 5.14 | 26.76 | 3.10 | 5.84 | 0.93 | 1.07 | 1.12 | error | 0.53 | 0.41 | 0.54 | **0.06** | 0.20 | 0.49 | 0.84 | 1.52 | 54.96 | timeout | not run | error | not run | error |
| Deadlock | deadlock | not run | 0.00 | 0.03 | 0.14 | 0.00 | 0.01 | 0.00 | 0.03 | 0.03 | 0.01 | 0.44 | 0.12 | 0.01 | 0.14 | 0.13 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | **0.00** | 0.02 | 0.01 | 0.11 | not run | 1.40 | not run | error |
| ReplicatedLogLive | liveness | not run | 0.01 | 0.07 | 0.01 | 0.01 | 0.01 | 0.01 | 0.03 | 0.15 | 0.06 | 0.48 | 0.17 | 0.01 | 0.21 | 0.15 | 0.79 | error | error | error | error | 0.02 | **0.00** | error | error | error | 0.45 | not run | timeout | not run | error |
| PaxosCommit | 1,321,761 | not run | 0.64 | 0.64 | 2.51 | 3.07 | 3.63 | 7.29 | 6.88 | 10.79 | 28.68 | 19.96 | 42.98 | 7.56 | 33.85 | 21.45 | **0.61** | 10.55 | 4.20 | 8.22 | 0.89 | error | 5.76 | 10.01 | 11.95 | timeout | timeout | not run | 111 | not run | error |
| Philosophers7 | 14,267,241 | not run | 0.87 | 1.84 | **0.65** | 5.10 | 4.06 | 13.70 | 17.82 | 27.03 | 53.12 | 37.38 | 143 | 0.72 | WRONG | WRONG | 1.79 | 19.32 | 5.15 | 17.68 | 0.98 | error | 15.60 | 3.68 | 12.64 | 15.37 | timeout | not run | 206 | not run | error |

## Peak memory in MB, 1 worker

| Model | blood-tla | tiger-tla | tlx | tiger-tla (AOT) | Manyan | everystate | tlc-rs (taehoon1lee/tla-rs) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | tla-ts (Bun) | tla-ts (Node) | WarpSpec | dive | tla-mc (compiled) | tla-mc | tlac | Manyan (JIT) | IronTLA | diodor | tlc-rs | tla-lean | tlago | moon-tla | TLA++ | tla-rs | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 4 | 10 | 83 | 10 | 5 | 12 | 6 | 14 | 14 | 11 | 145 | 201 | 23 | 104 | 92 | 22 | 25 | 37 | 36 | 11 | 8 | 8 | 12 | 16 | 16 | 90 | 4 | 1,726 | 5 | - |
| Queue | 5 | 9 | 67 | 43 | 7 | 16 | 13 | 24 | 26 | 17 | 178 | 290 | 14 | 114 | 109 | 125 | 20 | 44 | 44 | 8 | 8 | 9 | 15 | 17 | 22 | 291 | 12 | 1,739 | 40 | - |
| GameOfLife | 10 | 9 | 123 | 40 | 47 | 43 | 56 | 54 | 94 | 4,333 | 1,500 | 315 | 12 | 122 | 107 | 186 | 47 | 94 | 94 | 8 | 47 | 52 | 58 | 30 | 76 | 416 | 59 | 1,958 | - | - |
| Sailfish | 31 | 52 | 105 | 248 | 196 | 82 | 139 | 171 | 108 | 95 | 1,582 | 447 | 98 | 226 | 187 | 152 | 69 | - | - | 25 | - | - | 111 | 41 | - | - | - | - | - | - |
| Philosophers | 10 | 11 | 86 | 47 | 9 | 18 | 17 | 54 | 28 | 19 | 440 | 346 | 16 | 128 | 103 | 120 | 24 | 56 | 56 | 8 | 9 | 77 | 20 | 25 | 31 | 417 | 20 | 1,744 | 134 | - |
| SlushSmall | 32 | 28 | 124 | 159 | 24 | 32 | 41 | 173 | 49 | 37 | 1,346 | 374 | 72 | 182 | 153 | 123 | 31 | 73 | 65 | 16 | 24 | 92 | 39 | 31 | 143 | 1,136 | 43 | - | 422 | - |
| Commit | 28 | 17 | 79 | 42 | 20 | 33 | 47 | 133 | 69 | 47 | 1,258 | 347 | 21 | 127 | 129 | 121 | 29 | 75 | 64 | 10 | 20 | 75 | 37 | 30 | 28 | 770 | 46 | 1,791 | 237 | - |
| MCbtree | 45 | 38 | 241 | 46 | 36 | 37 | 67 | 204 | 78 | 52 | 1,640 | 588 | 71 | 254 | 196 | 455 | 33 | 107 | 105 | 25 | 36 | 109 | 54 | - | 174 | - | - | - | - | - |
| NanoMedium | 89 | 62 | 198 | 63 | 174 | 190 | 242 | 648 | 257 | 256 | 1,620 | 523 | 264 | 304 | 228 | 715 | 159 | - | - | 66 | 167 | 209 | 2,160 | 47 | - | - | - | - | - | - |
| MCBakery | 31 | 944 | 142 | 944 | 260 | 62 | 303 | 306 | 474 | 213 | 1,597 | 599 | 124 | 227 | 187 | 1,956 | 39 | 253 | 253 | 21 | 261 | 1,634 | - | - | 436 | 1,108 | 195 | 3,816 | - | - |
| MCLamportMutex | 35 | 50 | 128 | 129 | 319 | 72 | 109 | 560 | 103 | 85 | 1,631 | 747 | 168 | 263 | 188 | 121 | 89 | 79 | 73 | 47 | 319 | - | 78 | 40 | 493 | 3,752 | 98 | - | 1,179 | - |
| BinarySearch | 9 | 16 | 117 | 17 | 156 | 126 | 129 | 129 | 66 | 152 | 687 | 384 | 143 | 392 | 357 | 428 | 131 | 1,033 | 195 | 71 | 157 | 233 | - | - | - | 569 | - | 2,294 | - | - |
| TokenRing | 8 | 17 | 87 | 17 | 33 | 29 | 75 | 49 | 265 | 35 | 455 | 365 | 33 | 141 | 123 | 140 | 44 | 67 | 67 | - | 33 | 28 | 99 | - | 95 | 317 | 32 | - | 101 | - |
| ACP_SB | 6 | 15 | 95 | 16 | 9 | 16 | 13 | 35 | 24 | 17 | 292 | 298 | 27 | 152 | 113 | 125 | 31 | 46 | 48 | 9 | 9 | 16 | 17 | 28 | 32 | 336 | 14 | 1,731 | 58 | - |
| EWD998PCal | 53 | 32 | 138 | 33 | 161 | 57 | 48 | 209 | 120 | 53 | 1,832 | 568 | - | 204 | 180 | 640 | 33 | 50 | 49 | - | - | 119 | - | - | - | - | - | 1,875 | - | - |
| CoffeeCan1000 | 47 | 69 | 132 | 70 | 207 | 198 | 1,143 | 391 | 1,545 | 306 | 1,872 | 848 | 377 | 919 | 641 | 344 | 239 | 222 | 224 | 86 | 207 | - | 741 | 136 | - | - | - | 4,500 | - | - |
| FastPaxos | 55 | 14 | 115 | 14 | 45 | 23 | 31 | 246 | 23 | 19 | 1,223 | 355 | 249 | 178 | 129 | 356 | 29 | 58 | 51 | 30 | 45 | 72 | 64 | 21 | 72 | - | - | - | - | - |
| MultiPaxosSmall | 103 | 48 | 191 | 49 | 169 | 100 | 102 | 403 | 119 | 107 | 1,610 | 715 | 325 | 247 | 227 | 458 | 69 | 186 | 168 | 23 | 169 | - | - | 43 | 1,051 | 2,135 | - | - | - | - |
| DieHard | 4 | 10 | 64 | 40 | 4 | 12 | 6 | 12 | 13 | 11 | 124 | 184 | 21 | 85 | 91 | 22 | 18 | 25 | 25 | 8 | 8 | 8 | 11 | 14 | 15 | 48 | 4 | 1,726 | 5 | - |
| SlidingPuzzles | 8 | 16 | 72 | 20 | 60 | 15 | 8 | 31 | 16 | 12 | 428 | 356 | 31 | 149 | 126 | 2,357 | 25 | 48 | 42 | - | 60 | 10 | 28 | 17 | 30 | 263 | 7 | 1,741 | 30 | - |
| CheckpointFailure | 35 | 25 | 160 | 36 | 13 | 45 | 42 | 55 | 100 | 56 | 1,564 | 449 | 52 | 190 | 170 | - | 27 | 51 | 52 | 11 | 13 | 45 | 98 | 32 | 229 | 552 | - | - | - | - |
| Deadlock | 3 | 10 | 60 | 39 | 4 | 12 | 6 | 12 | 14 | 11 | 126 | 185 | 21 | 86 | 92 | 22 | 20 | 38 | 38 | 8 | 8 | 8 | 11 | 14 | 18 | 48 | 4 | 1,726 | 5 | - |
| ReplicatedLogLive | 4 | 9 | 98 | 10 | 10 | 14 | 7 | 16 | 18 | 15 | 192 | 240 | 23 | 124 | 116 | 49 | - | - | - | - | 10 | 8 | - | - | - | 104 | 5 | - | - | - |
| PaxosCommit | 119 | 103 | 198 | 160 | 238 | 305 | 489 | 1,235 | 431 | 378 | 1,883 | 995 | 651 | 1,751 | 1,288 | 123 | 262 | 273 | 273 | 120 | - | 592 | 536 | 69 | 1,008 | - | 386 | - | - | - |
| Philosophers7 | 443 | 304 | 854 | 289 | 552 | 463 | 1,302 | 5,349 | 1,442 | 951 | 2,034 | 3,102 | 444 | - | - | 439 | 323 | 679 | 676 | 359 | - | 3,732 | 701 | 527 | 689 | - | 1,743 | - | - | - |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| tiger-tla | 2.1x | 1.0x | 4.3x | 11 |
| tlx | 3.1x | 1.6x | 6.1x | 11 |
| tiger-tla (AOT) | 1.7x | 0.6x | 4.6x | 11 |
| Manyan | 3.8x | 1.6x | 6.1x | 11 |
| everystate | 3.5x | 1.2x | 6.5x | 11 |
| tlc-rs (taehoon1lee/tla-rs) | 3.1x | 0.9x | 5.8x | 11 |
| Statehound | 3.6x | 1.0x | 5.9x | 11 |
| Stateright-TLA | 4.7x | 1.2x | 7.1x | 11 |
| tla-rs (bbcvc) | 3.2x | 1.0x | 5.8x | 11 |
| TLC | 2.8x | 1.2x | 4.2x | 11 |
| tlc-static | 3.3x | 1.3x | 5.6x | 11 |
| fasttlc | 3.7x | 1.4x | 7.2x | 10 |
| tla-ts (Bun) | 1.2x | 0.7x | 2.9x | 10 |
| tla-ts (Node) | 1.5x | 0.9x | 3.6x | 10 |
| WarpSpec | 1.7x | 0.9x | 8.6x | 11 |
| dive | 3.0x | 1.2x | 4.3x | 11 |
| tla-mc (compiled) | 4.5x | 1.3x | 7.6x | 10 |
| tla-mc | 4.1x | 1.3x | 6.5x | 10 |
| tlac | 3.8x | 1.1x | 6.0x | 10 |
| Manyan (JIT) | 3.8x | 1.5x | 6.1x | 8 |
| IronTLA | 5.1x | 1.3x | 8.5x | 8 |
| diodor | 3.3x | 2.3x | 4.6x | 8 |
| tlc-rs | 6.1x | 3.1x | 8.5x | 8 |
| tla-lean | 1.1x | 1.0x | 1.8x | 7 |
| tlago | 0.8x | 0.8x | 0.8x | 2 |
| TLA++ | 3.8x | 1.8x | 6.1x | 4 |

## Build time of checkers that compile each model

These checkers build a program for the model before they check it. The tables above time the check alone. This table adds the build, in seconds, median per model.

| Checker | Model | Build | Check | Build and check |
|---|---|---:|---:|---:|
| tla-mc (compiled) | DiningPhilosophers | 8.99 | 0.01 | 9.00 |
| tla-mc (compiled) | Queue | 7.83 | 0.05 | 7.88 |
| tla-mc (compiled) | GameOfLife | 9.70 | 13.09 | 22.79 |
| tla-mc (compiled) | Sailfish | 0.02 | - | - |
| tla-mc (compiled) | Philosophers | 9.85 | 0.28 | 10.13 |
| tla-mc (compiled) | SlushSmall | 8.99 | 1.04 | 10.03 |
| tla-mc (compiled) | Commit | 11.27 | 0.93 | 12.20 |
| tla-mc (compiled) | MCbtree | 12.11 | 1.66 | 13.77 |
| tla-mc (compiled) | NanoMedium | 0.01 | - | - |
| tla-mc (compiled) | MCBakery | 12.66 | 2.92 | 15.58 |
| tla-mc (compiled) | MCLamportMutex | 10.05 | 4.47 | 14.52 |
| tla-mc (compiled) | BinarySearch | 8.69 | 1.16 | 9.84 |
| tla-mc (compiled) | TokenRing | 7.94 | 0.26 | 8.20 |
| tla-mc (compiled) | ACP_SB | 9.19 | 0.11 | 9.30 |
| tla-mc (compiled) | EWD998PCal | 10.45 | 8.61 | 19.05 |
| tla-mc (compiled) | CoffeeCan1000 | 10.30 | 3.68 | 13.98 |
| tla-mc (compiled) | FastPaxos | 11.75 | 44.52 | 56.27 |
| tla-mc (compiled) | MultiPaxosSmall | 12.15 | 6.76 | 18.91 |
| tla-mc (compiled) | DieHard | 9.95 | 0.01 | 9.96 |
| tla-mc (compiled) | SlidingPuzzles | 9.35 | 0.42 | 9.76 |
| tla-mc (compiled) | CheckpointFailure | 10.39 | 2.93 | 13.32 |
| tla-mc (compiled) | Deadlock | 9.39 | 0.01 | 9.41 |
| tla-mc (compiled) | ReplicatedLogLive | 0.02 | - | - |
| tla-mc (compiled) | PaxosCommit | 8.34 | 19.07 | 27.40 |
| tla-mc (compiled) | Philosophers7 | 8.54 | 39.03 | 47.57 |
| tlac | DiningPhilosophers | 0.82 | 0.01 | 0.82 |
| tlac | Queue | 0.36 | 0.01 | 0.37 |
| tlac | GameOfLife | 0.77 | 0.54 | 1.31 |
| tlac | Sailfish | 1.07 | 4.29 | 5.36 |
| tlac | Philosophers | 0.62 | 0.04 | 0.65 |
| tlac | SlushSmall | 1.07 | 0.40 | 1.47 |
| tlac | Commit | 0.72 | 0.08 | 0.80 |
| tlac | MCbtree | 1.42 | 0.45 | 1.87 |
| tlac | NanoMedium | 1.27 | 2.05 | 3.32 |
| tlac | MCBakery | 0.87 | 0.16 | 1.03 |
| tlac | MCLamportMutex | 0.77 | 0.33 | 1.10 |
| tlac | BinarySearch | 0.77 | 0.13 | 0.90 |
| tlac | TokenRing | 0.32 | - | - |
| tlac | ACP_SB | 0.62 | 0.03 | 0.64 |
| tlac | EWD998PCal | 0.57 | - | - |
| tlac | CoffeeCan1000 | 0.92 | 1.66 | 2.58 |
| tlac | FastPaxos | 0.77 | 0.59 | 1.35 |
| tlac | MultiPaxosSmall | 1.12 | 0.42 | 1.54 |
| tlac | DieHard | 0.57 | 0.01 | 0.57 |
| tlac | SlidingPuzzles | 0.52 | - | - |
| tlac | CheckpointFailure | 1.32 | 0.29 | 1.60 |
| tlac | Deadlock | 0.72 | 0.00 | 0.72 |
| tlac | ReplicatedLogLive | 0.62 | - | - |
| tlac | PaxosCommit | 0.72 | 4.03 | 4.74 |
| tlac | Philosophers7 | 0.56 | 5.89 | 6.45 |

## Every cell that was not correct

| Checker | Model | Workers | Outcome | Reason | Output |
|---|---|---|---|---|---|
| fasttlc | EWD998PCal | 1 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w1.r1.log) |
| fasttlc | EWD998PCal | 4 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w4.r1.log) |
| fasttlc | EWD998PCal | 8 | error | did not finish (exit 151) | [log](logs/fasttlc/EWD998PCal.w8.r1.log) |
| tla-ts (Bun) | Philosophers7 | 1 | wrong | distinct states 14267049, expected 14267241 | [log](logs/tla-ts-bun/Philosophers7.w1.r1.log) |
| tla-ts (Bun) | Philosophers7 | 4 | wrong | distinct states 14267049, expected 14267241 | [log](logs/tla-ts-bun/Philosophers7.w4.r1.log) |
| tla-ts (Bun) | Philosophers7 | 8 | wrong | distinct states 14267049, expected 14267241 | [log](logs/tla-ts-bun/Philosophers7.w8.r1.log) |
| tla-ts (Node) | Philosophers7 | 1 | wrong | distinct states 14267049, expected 14267241 | [log](logs/tla-ts/Philosophers7.w1.r1.log) |
| tla-ts (Node) | Philosophers7 | 4 | wrong | distinct states 14267049, expected 14267241 | [log](logs/tla-ts/Philosophers7.w4.r1.log) |
| tla-ts (Node) | Philosophers7 | 8 | wrong | distinct states 14267049, expected 14267241 | [log](logs/tla-ts/Philosophers7.w8.r1.log) |
| WarpSpec | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](logs/warpspec/CheckpointFailure.w1.r1.log) |
| WarpSpec | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](logs/warpspec/CheckpointFailure.w4.r1.log) |
| WarpSpec | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](logs/warpspec/CheckpointFailure.w8.r1.log) |
| dive | ReplicatedLogLive | 1 | error | did not finish (exit 3) | [log](logs/dive/ReplicatedLogLive.w1.r1.log) |
| dive | ReplicatedLogLive | 4 | error | did not finish (exit 3) | [log](logs/dive/ReplicatedLogLive.w4.r1.log) |
| dive | ReplicatedLogLive | 8 | error | did not finish (exit 3) | [log](logs/dive/ReplicatedLogLive.w8.r1.log) |
| tla-mc (compiled) | Sailfish | 1 | error | the per-model build step failed | [log](logs/tla-mc-compile/Sailfish.w1.r1.log) |
| tla-mc (compiled) | Sailfish | 4 | error | the per-model build step failed | [log](logs/tla-mc-compile/Sailfish.w4.r1.log) |
| tla-mc (compiled) | Sailfish | 8 | error | the per-model build step failed | [log](logs/tla-mc-compile/Sailfish.w8.r1.log) |
| tla-mc (compiled) | NanoMedium | 1 | error | the per-model build step failed | [log](logs/tla-mc-compile/NanoMedium.w1.r1.log) |
| tla-mc (compiled) | NanoMedium | 4 | error | the per-model build step failed | [log](logs/tla-mc-compile/NanoMedium.w4.r1.log) |
| tla-mc (compiled) | NanoMedium | 8 | error | the per-model build step failed | [log](logs/tla-mc-compile/NanoMedium.w8.r1.log) |
| tla-mc (compiled) | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](logs/tla-mc-compile/ReplicatedLogLive.w1.r1.log) |
| tla-mc (compiled) | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](logs/tla-mc-compile/ReplicatedLogLive.w4.r1.log) |
| tla-mc (compiled) | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](logs/tla-mc-compile/ReplicatedLogLive.w8.r1.log) |
| tla-mc | Sailfish | 1 | error | did not finish (exit 2) | [log](logs/tla-mc/Sailfish.w1.r1.log) |
| tla-mc | Sailfish | 4 | error | did not finish (exit 2) | [log](logs/tla-mc/Sailfish.w4.r1.log) |
| tla-mc | Sailfish | 8 | error | did not finish (exit 2) | [log](logs/tla-mc/Sailfish.w8.r1.log) |
| tla-mc | NanoMedium | 1 | error | did not finish (exit 2) | [log](logs/tla-mc/NanoMedium.w1.r1.log) |
| tla-mc | NanoMedium | 4 | error | did not finish (exit 2) | [log](logs/tla-mc/NanoMedium.w4.r1.log) |
| tla-mc | NanoMedium | 8 | error | did not finish (exit 2) | [log](logs/tla-mc/NanoMedium.w8.r1.log) |
| tla-mc | ReplicatedLogLive | 1 | error | did not finish (exit 2) | [log](logs/tla-mc/ReplicatedLogLive.w1.r1.log) |
| tla-mc | ReplicatedLogLive | 4 | error | did not finish (exit 2) | [log](logs/tla-mc/ReplicatedLogLive.w4.r1.log) |
| tla-mc | ReplicatedLogLive | 8 | error | did not finish (exit 2) | [log](logs/tla-mc/ReplicatedLogLive.w8.r1.log) |
| tlac | TokenRing | 1 | error | the per-model build step failed | [log](logs/tlac/TokenRing.w1.r1.log) |
| tlac | TokenRing | 4 | error | the per-model build step failed | [log](logs/tlac/TokenRing.w4.r1.log) |
| tlac | TokenRing | 8 | error | the per-model build step failed | [log](logs/tlac/TokenRing.w8.r1.log) |
| tlac | EWD998PCal | 1 | error | the per-model build step failed | [log](logs/tlac/EWD998PCal.w1.r1.log) |
| tlac | EWD998PCal | 4 | error | the per-model build step failed | [log](logs/tlac/EWD998PCal.w4.r1.log) |
| tlac | EWD998PCal | 8 | error | the per-model build step failed | [log](logs/tlac/EWD998PCal.w8.r1.log) |
| tlac | SlidingPuzzles | 1 | error | did not finish (exit 6) | [log](logs/tlac/SlidingPuzzles.w1.r1.log) |
| tlac | SlidingPuzzles | 4 | error | did not finish (exit 6) | [log](logs/tlac/SlidingPuzzles.w4.r1.log) |
| tlac | SlidingPuzzles | 8 | error | did not finish (exit 6) | [log](logs/tlac/SlidingPuzzles.w8.r1.log) |
| tlac | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](logs/tlac/ReplicatedLogLive.w1.r1.log) |
| tlac | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](logs/tlac/ReplicatedLogLive.w4.r1.log) |
| tlac | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](logs/tlac/ReplicatedLogLive.w8.r1.log) |
| Manyan (JIT) | Sailfish | 1 | error | did not finish (exit 136) | [log](logs/manyan-jit/Sailfish.w1.r1.log) |
| Manyan (JIT) | Sailfish | 4 | error | did not finish (exit 136) | [log](logs/manyan-jit/Sailfish.w4.r1.log) |
| Manyan (JIT) | Sailfish | 8 | error | did not finish (exit 136) | [log](logs/manyan-jit/Sailfish.w8.r1.log) |
| Manyan (JIT) | EWD998PCal | 1 | error | did not finish (exit 136) | [log](logs/manyan-jit/EWD998PCal.w1.r1.log) |
| Manyan (JIT) | EWD998PCal | 4 | error | did not finish (exit 136) | [log](logs/manyan-jit/EWD998PCal.w4.r1.log) |
| Manyan (JIT) | PaxosCommit | 1 | error | did not finish (exit 136) | [log](logs/manyan-jit/PaxosCommit.w1.r1.log) |
| Manyan (JIT) | PaxosCommit | 4 | error | did not finish (exit 136) | [log](logs/manyan-jit/PaxosCommit.w4.r1.log) |
| Manyan (JIT) | PaxosCommit | 8 | error | did not finish (exit 136) | [log](logs/manyan-jit/PaxosCommit.w8.r1.log) |
| Manyan (JIT) | Philosophers7 | 1 | error | did not finish (exit 136) | [log](logs/manyan-jit/Philosophers7.w1.r1.log) |
| Manyan (JIT) | Philosophers7 | 4 | error | did not finish (exit 136) | [log](logs/manyan-jit/Philosophers7.w4.r1.log) |
| Manyan (JIT) | Philosophers7 | 8 | error | did not finish (exit 136) | [log](logs/manyan-jit/Philosophers7.w8.r1.log) |
| IronTLA | Sailfish | 1 | error | did not finish (exit 75) | [log](logs/irontla/Sailfish.w1.r1.log) |
| IronTLA | Sailfish | 4 | error | did not finish (exit 75) | [log](logs/irontla/Sailfish.w4.r1.log) |
| IronTLA | Sailfish | 8 | error | did not finish (exit 75) | [log](logs/irontla/Sailfish.w8.r1.log) |
| IronTLA | MCLamportMutex | 1 | wrong | reported a deadlock violation on a correct model | [log](logs/irontla/MCLamportMutex.w1.r1.log) |
| IronTLA | MCLamportMutex | 4 | wrong | reported a deadlock violation on a correct model | [log](logs/irontla/MCLamportMutex.w4.r1.log) |
| IronTLA | MCLamportMutex | 8 | wrong | reported a deadlock violation on a correct model | [log](logs/irontla/MCLamportMutex.w8.r1.log) |
| IronTLA | CoffeeCan1000 | 1 | error | did not finish (exit 75) | [log](logs/irontla/CoffeeCan1000.w1.r1.log) |
| IronTLA | CoffeeCan1000 | 4 | error | did not finish (exit 75) | [log](logs/irontla/CoffeeCan1000.w4.r1.log) |
| IronTLA | CoffeeCan1000 | 8 | error | did not finish (exit 75) | [log](logs/irontla/CoffeeCan1000.w8.r1.log) |
| IronTLA | MultiPaxosSmall | 1 | wrong | reported a deadlock violation on a correct model | [log](logs/irontla/MultiPaxosSmall.w1.r1.log) |
| IronTLA | MultiPaxosSmall | 4 | wrong | reported a deadlock violation on a correct model | [log](logs/irontla/MultiPaxosSmall.w4.r1.log) |
| IronTLA | MultiPaxosSmall | 8 | wrong | reported a deadlock violation on a correct model | [log](logs/irontla/MultiPaxosSmall.w8.r1.log) |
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
| tlc-rs | MCbtree | 1 | error | did not finish (exit 150) | [log](logs/tlc-rs/MCbtree.w1.r1.log) |
| tlc-rs | MCbtree | 4 | error | did not finish (exit 150) | [log](logs/tlc-rs/MCbtree.w4.r1.log) |
| tlc-rs | MCbtree | 8 | error | did not finish (exit 150) | [log](logs/tlc-rs/MCbtree.w8.r1.log) |
| tlc-rs | MCBakery | 1 | error | did not finish (exit 150) | [log](logs/tlc-rs/MCBakery.w1.r1.log) |
| tlc-rs | MCBakery | 4 | error | did not finish (exit 150) | [log](logs/tlc-rs/MCBakery.w4.r1.log) |
| tlc-rs | MCBakery | 8 | error | did not finish (exit 150) | [log](logs/tlc-rs/MCBakery.w8.r1.log) |
| tlc-rs | BinarySearch | 1 | error | did not finish (exit 150) | [log](logs/tlc-rs/BinarySearch.w1.r1.log) |
| tlc-rs | BinarySearch | 4 | error | did not finish (exit 150) | [log](logs/tlc-rs/BinarySearch.w4.r1.log) |
| tlc-rs | BinarySearch | 8 | error | did not finish (exit 150) | [log](logs/tlc-rs/BinarySearch.w8.r1.log) |
| tlc-rs | TokenRing | 1 | error | did not finish (exit 151) | [log](logs/tlc-rs/TokenRing.w1.r1.log) |
| tlc-rs | TokenRing | 4 | error | did not finish (exit 151) | [log](logs/tlc-rs/TokenRing.w4.r1.log) |
| tlc-rs | TokenRing | 8 | error | did not finish (exit 151) | [log](logs/tlc-rs/TokenRing.w8.r1.log) |
| tlc-rs | EWD998PCal | 1 | error | did not finish (exit 150) | [log](logs/tlc-rs/EWD998PCal.w1.r1.log) |
| tlc-rs | EWD998PCal | 4 | error | did not finish (exit 150) | [log](logs/tlc-rs/EWD998PCal.w4.r1.log) |
| tlc-rs | EWD998PCal | 8 | error | did not finish (exit 150) | [log](logs/tlc-rs/EWD998PCal.w8.r1.log) |
| tlc-rs | ReplicatedLogLive | 1 | error | did not finish (exit 150) | [log](logs/tlc-rs/ReplicatedLogLive.w1.r1.log) |
| tlc-rs | ReplicatedLogLive | 4 | error | did not finish (exit 150) | [log](logs/tlc-rs/ReplicatedLogLive.w4.r1.log) |
| tlc-rs | ReplicatedLogLive | 8 | error | did not finish (exit 150) | [log](logs/tlc-rs/ReplicatedLogLive.w8.r1.log) |
| tla-lean | Sailfish | 1 | timeout | no result in 300.0 s | [log](logs/tla-lean/Sailfish.w1.r1.log) |
| tla-lean | Sailfish | 4 | timeout | no result in 300.0 s | [log](logs/tla-lean/Sailfish.w4.r1.log) |
| tla-lean | Sailfish | 8 | timeout | no result in 300.0 s | [log](logs/tla-lean/Sailfish.w8.r1.log) |
| tla-lean | NanoMedium | 1 | error | did not finish (exit 75) | [log](logs/tla-lean/NanoMedium.w1.r1.log) |
| tla-lean | NanoMedium | 4 | error | did not finish (exit 75) | [log](logs/tla-lean/NanoMedium.w4.r1.log) |
| tla-lean | NanoMedium | 8 | error | did not finish (exit 75) | [log](logs/tla-lean/NanoMedium.w8.r1.log) |
| tla-lean | BinarySearch | 1 | timeout | no result in 300.0 s | [log](logs/tla-lean/BinarySearch.w1.r1.log) |
| tla-lean | BinarySearch | 4 | timeout | no result in 300.0 s | [log](logs/tla-lean/BinarySearch.w4.r1.log) |
| tla-lean | BinarySearch | 8 | timeout | no result in 300.0 s | [log](logs/tla-lean/BinarySearch.w8.r1.log) |
| tla-lean | EWD998PCal | 1 | error | did not finish (exit 75) | [log](logs/tla-lean/EWD998PCal.w1.r1.log) |
| tla-lean | EWD998PCal | 4 | error | did not finish (exit 75) | [log](logs/tla-lean/EWD998PCal.w4.r1.log) |
| tla-lean | EWD998PCal | 8 | error | did not finish (exit 75) | [log](logs/tla-lean/EWD998PCal.w8.r1.log) |
| tla-lean | CoffeeCan1000 | 1 | error | did not finish (exit 152) | [log](logs/tla-lean/CoffeeCan1000.w1.r1.log) |
| tla-lean | CoffeeCan1000 | 4 | error | did not finish (exit 152) | [log](logs/tla-lean/CoffeeCan1000.w4.r1.log) |
| tla-lean | CoffeeCan1000 | 8 | error | did not finish (exit 152) | [log](logs/tla-lean/CoffeeCan1000.w8.r1.log) |
| tla-lean | FastPaxos | 4 | timeout | no result in 300.0 s | [log](logs/tla-lean/FastPaxos.w4.r2.log) |
| tla-lean | FastPaxos | 8 | timeout | no result in 300.0 s | [log](logs/tla-lean/FastPaxos.w8.r1.log) |
| tla-lean | ReplicatedLogLive | 1 | error | did not finish (exit 75) | [log](logs/tla-lean/ReplicatedLogLive.w1.r1.log) |
| tla-lean | ReplicatedLogLive | 4 | error | did not finish (exit 75) | [log](logs/tla-lean/ReplicatedLogLive.w4.r1.log) |
| tla-lean | ReplicatedLogLive | 8 | error | did not finish (exit 75) | [log](logs/tla-lean/ReplicatedLogLive.w8.r1.log) |
| tla-lean | PaxosCommit | 8 | timeout | no result in 300.0 s | [log](logs/tla-lean/PaxosCommit.w8.r2.log) |
| tlago | Sailfish | 1 | timeout | no result in 300.0 s | [log](logs/tlago/Sailfish.w1.r1.log) |
| tlago | Sailfish | 4 | timeout | no result in 300.0 s | [log](logs/tlago/Sailfish.w4.r1.log) |
| tlago | Sailfish | 8 | timeout | no result in 300.0 s | [log](logs/tlago/Sailfish.w8.r1.log) |
| tlago | SlushSmall | 4 | timeout | no result in 300.0 s | [log](logs/tlago/SlushSmall.w4.r4.log) |
| tlago | SlushSmall | 8 | timeout | no result in 300.0 s | [log](logs/tlago/SlushSmall.w8.r1.log) |
| tlago | MCbtree | 1 | timeout | no result in 300.0 s | [log](logs/tlago/MCbtree.w1.r2.log) |
| tlago | MCbtree | 4 | timeout | no result in 300.0 s | [log](logs/tlago/MCbtree.w4.r1.log) |
| tlago | MCbtree | 8 | timeout | no result in 300.0 s | [log](logs/tlago/MCbtree.w8.r1.log) |
| tlago | NanoMedium | 1 | error | did not finish (exit 75) | [log](logs/tlago/NanoMedium.w1.r1.log) |
| tlago | NanoMedium | 4 | error | did not finish (exit 75) | [log](logs/tlago/NanoMedium.w4.r1.log) |
| tlago | NanoMedium | 8 | error | did not finish (exit 75) | [log](logs/tlago/NanoMedium.w8.r1.log) |
| tlago | MCLamportMutex | 4 | timeout | no result in 300.0 s | [log](logs/tlago/MCLamportMutex.w4.r1.log) |
| tlago | MCLamportMutex | 8 | timeout | no result in 300.0 s | [log](logs/tlago/MCLamportMutex.w8.r1.log) |
| tlago | EWD998PCal | 1 | timeout | no result in 300.0 s | [log](logs/tlago/EWD998PCal.w1.r1.log) |
| tlago | EWD998PCal | 4 | timeout | no result in 300.0 s | [log](logs/tlago/EWD998PCal.w4.r1.log) |
| tlago | EWD998PCal | 8 | timeout | no result in 300.0 s | [log](logs/tlago/EWD998PCal.w8.r1.log) |
| tlago | CoffeeCan1000 | 1 | timeout | no result in 300.0 s | [log](logs/tlago/CoffeeCan1000.w1.r3.log) |
| tlago | CoffeeCan1000 | 4 | timeout | no result in 300.0 s | [log](logs/tlago/CoffeeCan1000.w4.r1.log) |
| tlago | CoffeeCan1000 | 8 | timeout | no result in 300.0 s | [log](logs/tlago/CoffeeCan1000.w8.r1.log) |
| tlago | FastPaxos | 1 | timeout | no result in 300.0 s | [log](logs/tlago/FastPaxos.w1.r2.log) |
| tlago | MultiPaxosSmall | 4 | timeout | no result in 300.0 s | [log](logs/tlago/MultiPaxosSmall.w4.r1.log) |
| tlago | MultiPaxosSmall | 8 | timeout | no result in 300.0 s | [log](logs/tlago/MultiPaxosSmall.w8.r1.log) |
| tlago | CheckpointFailure | 4 | timeout | no result in 300.0 s | [log](logs/tlago/CheckpointFailure.w4.r3.log) |
| tlago | CheckpointFailure | 8 | timeout | no result in 300.0 s | [log](logs/tlago/CheckpointFailure.w8.r1.log) |
| tlago | PaxosCommit | 1 | timeout | no result in 300.0 s | [log](logs/tlago/PaxosCommit.w1.r1.log) |
| tlago | PaxosCommit | 4 | timeout | no result in 300.0 s | [log](logs/tlago/PaxosCommit.w4.r1.log) |
| tlago | PaxosCommit | 8 | timeout | no result in 300.0 s | [log](logs/tlago/PaxosCommit.w8.r1.log) |
| tlago | Philosophers7 | 1 | timeout | no result in 600 s | [log](logs/tlago/Philosophers7.w1.r1.log) |
| tlago | Philosophers7 | 4 | timeout | no result in 600 s | [log](logs/tlago/Philosophers7.w4.r1.log) |
| tlago | Philosophers7 | 8 | timeout | no result in 600 s | [log](logs/tlago/Philosophers7.w8.r1.log) |
| moon-tla | Sailfish | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/Sailfish.w1.r1.log) |
| moon-tla | MCbtree | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/MCbtree.w1.r1.log) |
| moon-tla | NanoMedium | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/NanoMedium.w1.r1.log) |
| moon-tla | BinarySearch | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/BinarySearch.w1.r1.log) |
| moon-tla | EWD998PCal | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/EWD998PCal.w1.r1.log) |
| moon-tla | CoffeeCan1000 | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/CoffeeCan1000.w1.r1.log) |
| moon-tla | FastPaxos | 1 | timeout | no result in 300.0 s | [log](logs/moon-tla/FastPaxos.w1.r1.log) |
| moon-tla | MultiPaxosSmall | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/MultiPaxosSmall.w1.r1.log) |
| moon-tla | CheckpointFailure | 1 | error | did not finish (exit 2) | [log](logs/moon-tla/CheckpointFailure.w1.r1.log) |
| TLA++ | Sailfish | 1 | wrong | reported a deadlock violation on a correct model | [log](logs/tlaplusplus/Sailfish.w1.r1.log) |
| TLA++ | Sailfish | 4 | wrong | reported a deadlock violation on a correct model | [log](logs/tlaplusplus/Sailfish.w4.r1.log) |
| TLA++ | Sailfish | 8 | wrong | reported a deadlock violation on a correct model | [log](logs/tlaplusplus/Sailfish.w8.r1.log) |
| TLA++ | SlushSmall | 1 | error | did not finish (exit 1) | [log](logs/tlaplusplus/SlushSmall.w1.r1.log) |
| TLA++ | SlushSmall | 4 | error | did not finish (exit 1) | [log](logs/tlaplusplus/SlushSmall.w4.r1.log) |
| TLA++ | SlushSmall | 8 | error | did not finish (exit 1) | [log](logs/tlaplusplus/SlushSmall.w8.r1.log) |
| TLA++ | MCbtree | 1 | wrong | reported a deadlock violation on a correct model | [log](logs/tlaplusplus/MCbtree.w1.r1.log) |
| TLA++ | MCbtree | 4 | wrong | reported a deadlock violation on a correct model | [log](logs/tlaplusplus/MCbtree.w4.r1.log) |
| TLA++ | MCbtree | 8 | wrong | reported a deadlock violation on a correct model | [log](logs/tlaplusplus/MCbtree.w8.r1.log) |
| TLA++ | NanoMedium | 1 | wrong | distinct states 136539, expected 530587 | [log](logs/tlaplusplus/NanoMedium.w1.r1.log) |
| TLA++ | NanoMedium | 4 | wrong | distinct states 136539, expected 530587 | [log](logs/tlaplusplus/NanoMedium.w4.r1.log) |
| TLA++ | NanoMedium | 8 | wrong | distinct states 136539, expected 530587 | [log](logs/tlaplusplus/NanoMedium.w8.r1.log) |
| TLA++ | MCLamportMutex | 1 | error | did not finish (exit 1) | [log](logs/tlaplusplus/MCLamportMutex.w1.r1.log) |
| TLA++ | MCLamportMutex | 4 | error | did not finish (exit 1) | [log](logs/tlaplusplus/MCLamportMutex.w4.r1.log) |
| TLA++ | MCLamportMutex | 8 | error | did not finish (exit 1) | [log](logs/tlaplusplus/MCLamportMutex.w8.r1.log) |
| TLA++ | TokenRing | 1 | wrong | reported a liveness violation on a correct model | [log](logs/tlaplusplus/TokenRing.w1.r1.log) |
| TLA++ | TokenRing | 4 | wrong | reported a liveness violation on a correct model | [log](logs/tlaplusplus/TokenRing.w4.r1.log) |
| TLA++ | TokenRing | 8 | wrong | reported a liveness violation on a correct model | [log](logs/tlaplusplus/TokenRing.w8.r1.log) |
| TLA++ | FastPaxos | 1 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/FastPaxos.w1.r1.log) |
| TLA++ | MultiPaxosSmall | 1 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/MultiPaxosSmall.w1.r1.log) |
| TLA++ | MultiPaxosSmall | 4 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/MultiPaxosSmall.w4.r1.log) |
| TLA++ | MultiPaxosSmall | 8 | wrong | distinct states 2062561, expected 343796 | [log](logs/tlaplusplus/MultiPaxosSmall.w8.r1.log) |
| TLA++ | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](logs/tlaplusplus/CheckpointFailure.w1.r1.log) |
| TLA++ | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](logs/tlaplusplus/CheckpointFailure.w4.r1.log) |
| TLA++ | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](logs/tlaplusplus/CheckpointFailure.w8.r1.log) |
| TLA++ | ReplicatedLogLive | 1 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/ReplicatedLogLive.w1.r1.log) |
| TLA++ | ReplicatedLogLive | 4 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/ReplicatedLogLive.w4.r1.log) |
| TLA++ | ReplicatedLogLive | 8 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/ReplicatedLogLive.w8.r1.log) |
| TLA++ | PaxosCommit | 1 | timeout | no result in 300.0 s | [log](logs/tlaplusplus/PaxosCommit.w1.r1.log) |
| TLA++ | Philosophers7 | 1 | timeout | no result in 600 s | [log](logs/tlaplusplus/Philosophers7.w1.r1.log) |
| tla-rs | GameOfLife | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/GameOfLife.w1.r1.log) |
| tla-rs | Sailfish | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/Sailfish.w1.r1.log) |
| tla-rs | MCbtree | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/MCbtree.w1.r1.log) |
| tla-rs | NanoMedium | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/NanoMedium.w1.r1.log) |
| tla-rs | MCBakery | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/MCBakery.w1.r1.log) |
| tla-rs | BinarySearch | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/BinarySearch.w1.r1.log) |
| tla-rs | EWD998PCal | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/EWD998PCal.w1.r1.log) |
| tla-rs | CoffeeCan1000 | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/CoffeeCan1000.w1.r1.log) |
| tla-rs | FastPaxos | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/FastPaxos.w1.r1.log) |
| tla-rs | MultiPaxosSmall | 1 | timeout | no result in 300.0 s | [log](logs/tla-rs/MultiPaxosSmall.w1.r1.log) |
| tla-rs | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/CheckpointFailure.w1.r1.log) |
| tla-rs | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](logs/tla-rs/ReplicatedLogLive.w1.r1.log) |
| tla-rs | PaxosCommit | 1 | timeout | no result in 300.0 s | [log](logs/tla-rs/PaxosCommit.w1.r1.log) |
| tla-rs | Philosophers7 | 1 | timeout | no result in 600 s | [log](logs/tla-rs/Philosophers7.w1.r1.log) |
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
| blood-tla | 41% | 25 |
| tiger-tla | 43% | 75 |
| tlx | 43% | 75 |
| tiger-tla (AOT) | 38% | 75 |
| Manyan | 37% | 75 |
| everystate | 36% | 75 |
| tlc-rs (taehoon1lee/tla-rs) | 28% | 75 |
| Statehound | 27% | 75 |
| Stateright-TLA | 43% | 75 |
| tla-rs (bbcvc) | 29% | 75 |
| TLC | 45% | 75 |
| tlc-static | 43% | 75 |
| fasttlc | 37% | 72 |
| tla-ts (Bun) | 59% | 72 |
| tla-ts (Node) | 54% | 72 |
| WarpSpec | 39% | 72 |
| dive | 38% | 72 |
| tla-mc (compiled) | 41% | 66 |
| tla-mc | 27% | 66 |
| tlac | 49% | 63 |
| Manyan (JIT) | 42% | 64 |
| IronTLA | 38% | 63 |
| diodor | 45% | 60 |
| tlc-rs | 36% | 57 |
| tla-lean | 24% | 54 |
| tlago | 44% | 45 |
| moon-tla | 42% | 16 |
| TLA++ | 22% | 45 |
| tla-rs | 31% | 11 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| blood-tla | v0.1.0 (52f68b6) | blood-tla v0.1.0 (52f68b6) |
| tiger-tla | v0.14.0 (1245c0a), release binary x86_64-linux-musl | ttla 0.14.0 (tiger-tla) v0.14.0 (1245c0af35a3f71c75fab0a06a86b582785bc6a1) |
| tlx | v0.3.2 (e290dd5), release binary x86_64-unknown-linux-gnu | tlx v0.3.2 (e290dd5d597ce384d099fb4fd672c4fcc625f460) release binary x86_64-unknown-linux-gnu |
| tiger-tla (AOT) | v0.14.0 (1245c0a), --aot, release binary x86_64-linux-musl | ttla 0.14.0 (tiger-tla) v0.14.0 (1245c0af35a3f71c75fab0a06a86b582785bc6a1), --aot |
| Manyan | v0.31.1 (f12c2ae), release binary linux-x86_64 | manyan v0.31.1 (f12c2ae3cd6092b3c874b1e9fc555e874093424c) release binary linux-x86_64 |
| everystate | npm everystate@0.4.13 | everystate 0.4.13 (npm) |
| tlc-rs (taehoon1lee/tla-rs) | v0.0.2 (5c63f22), release binary | tlc-rs (taehoon1lee/tla-rs) v0.0.2 (5c63f22276672d87decebd23770592e9306fad9f), release binary linux-x86_64 |
| Statehound | v0.4.1 (3d6aa0c), source build; engine everystate 28fd7c5 (0.4.1) + statehound patches | statehound v0.4.1 (3d6aa0cd8d37649febd25a6eb39289d6c31c412f) |
| Stateright-TLA | tla-v0.1.0 (c0195f5); parser and evaluator from tlx 0.3.0 | stateright-tla tla-v0.1.0 (c0195f5ed41499d4941ef5d06add9ab88f2af316) |
| tla-rs (bbcvc) | v0.3.0 (eeb29b6), release binary | tla-rs (bbcvc) v0.3.0 (eeb29b6e7cf195013e6b4ef19a3a083e58daac65), release binary x86_64-unknown-linux-gnu |
| TLC | v1.8.0 (tla2tools.jar), Temurin JDK 25.0.5.1+2 | TLC 1.8.0 |
| tlc-static | v2026.12.16.021107 (04c1701), upstream tlaplus 7c00e6c | tlc-static v2026.12.16.021107 (04c170100cbf66eddf434068a3d6ab37fdc2611b) |
| fasttlc | v0.7.0 (cf4fed2), release binary | fasttlc v0.7.0 (cf4fed28ab6d737cb3133576352219f4a1b85a98), release binary fasttlc-x86_64-unknown-linux-gnu.tar.gz |
| tla-ts (Bun) | npm tla-ts@0.0.22 | tla-ts 0.0.22 (npm), bun 1.4.5 |
| tla-ts (Node) | npm tla-ts@0.0.22 | tla-ts 0.0.22 (npm), node v26.14.0 |
| WarpSpec | v0.4.0 (67b6b00), release binary x86_64-unknown-linux-gnu | warpspec v0.4.0 (67b6b00dcc2d50fd059a29d8ca277471787706e9) release binary x86_64-unknown-linux-gnu |
| dive | v0.2.1 (7cf66ed), release binary | dive v0.2.1 (7cf66ed850ed232f4a463154eb576db7186a2326), release archive dive-v0.2.1-x86_64-unknown-linux-gnu |
| tla-mc (compiled) | v0.4.3 (9ae9caf), -codegen AOT build | tla-mc 0.4.3 v0.4.3 (9ae9caf5b9bbe9b37318ced0f54dad42888aee2f), -codegen AOT |
| tla-mc | v0.4.3 (9ae9caf), cargo build --release --locked | tla-mc 0.4.3 v0.4.3 (9ae9caf5b9bbe9b37318ced0f54dad42888aee2f) |
| tlac | 4ebd052 (no releases), Temurin JDK 21.0.13.1+2, tla2tools.jar v1.7.4 | tlac 4ebd0527ca4cc91d794c0b1e13857c1be9984769 |
| Manyan (JIT) | v0.31.1 (f12c2ae), -jit, release binary linux-x86_64 | manyan v0.31.1 (f12c2ae3cd6092b3c874b1e9fc555e874093424c) -jit release binary linux-x86_64 |
| IronTLA | v1.0.8 (2eb6c97), LLVM 21.1.8 | irontla v1.0.8 (2eb6c97de98e2e3abd57f1716247f24262ff0266) |
| diodor | v0.1.0 (a6c84cf), release binary | diodor v0.1.0 (a6c84cf5c8e61f26ed93a54fdc0cc56da981d01b), release binary x86_64-unknown-linux-gnu |
| tlc-rs | v0.4.0 (4ecfbb8) | tlc-rs v0.4.0 (4ecfbb8c5419057094b26c6a7d2a844a891c1ec0) |
| tla-lean | v0.1.0 (8500497), Lean 4.36.0 | tla-lean v0.1.0 (8500497f764b05c36fa4624c634e671b7adcd7e9), Lean 4.36.0 |
| tlago | v0.1.10 (9120295), Go 1.26.12 | tlago v0.1.10 (9120295db488762d00a65d56803869d38bcd244e), built with go1.26.12 |
| moon-tla | main@dfc8abd (0.8.0), MoonBit 1.0.0-rc2+ca74ebe6d | moon-tla 0.8.0 main@dfc8abd117ef577375561f48db7dea4f74b5ad6e, MoonBit 1.0.0-rc2+ca74ebe6d (v1.0.0-rc2+ca74ebe6d (2026-12-04)) |
| TLA++ | v1.2.34 (ff7ce8f) | tlaplusplus v1.2.34 (ff7ce8f247a6a660fe746108c84b45b673fad3fd) |
| tla-rs | tla-checker 0.24.12 (4bc7c52) | tla 0.24.12 (crate tla-checker 0.24.12, commit 4bc7c52f9dd5fd5910e2e899f4e505f808f78f0a) |
| AemiFormal | v1.1.9 (2431c53), Swift 6.4.0 | AemiFormal v1.1.9 (2431c53f42ec0db3f375bb578d6d78aedacd5f6a) |

- Models `examples`: https://github.com/tlaplus/Examples at `ca168055339d5cbcee95b7eefcb97c1ee59f9914`
- Models `tla-ts`: https://github.com/aidenybai/tla-ts at `82f0499a9a835079c36eb63eba480a1b9ba0a6fb`

## Checkers that could not take part

- **bboxy450-tlc**: bboxy450-tlc (https://github.com/bboxy450/bboxy450-tlc) is a Rust library. It checks models that are ([details](../../checkers/bboxy450-tlc/EXCLUDED.md))
- **formal-verification**: `danialhasan/formal-verification` is the predecessor repository of `danialhasan/fasttlc`, not a ([details](../../checkers/formal-verification/EXCLUDED.md))
- **jdanger-tla-mc**: `launchdarkly-labs/jdanger-tla-mc` is a copy of `ddalton/tla-mc`, not a separate checker. It builds and ([details](../../checkers/jdanger-tla-mc/EXCLUDED.md))
- **spectacle**: Spectacle (https://github.com/will62794/spectacle) is a browser app for exploring TLA+ specs. Its ([details](../../checkers/spectacle/EXCLUDED.md))
- **tla2**: tla2 (https://github.com/joweeba/tla2, "TLA2 0.9.1" by Andrew Yates) has a `tla2 check` command for ([details](../../checkers/tla2/EXCLUDED.md))
- **tlzig**: tlzig (https://github.com/pfeodrippe/tlzig) has a command that checks a `.tla` file with a `.cfg` file ([details](../../checkers/tlzig/EXCLUDED.md))
