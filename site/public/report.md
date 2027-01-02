# TLA+ model checker benchmark

39 checkers, 25 models, worker counts 1, 4, 8, up to 5 runs per cell. Started 2026-12-24T21:06:32+0000.

Machine: AMD EPYC (Zen 5, family 26 model 2), 8 cores (8 threads), 16.8 GB, Ubuntu 26.04.1 LTS, kernel 7.0.0-44-generic, in a container.

Models were sharded across 5 Boat `large` VMs; all 30 checkers for each model ran interleaved on the same VM. Shards reported 2 distinct hardware configs: AMD EPYC (Zen 5, family 26 model 2) (8c/8t, 16.8 GB, kernel 7.0.0-44-generic); AMD EPYC (Zen 5, family 26 model 68) (8c/8t, 16.8 GB, kernel 7.0.0-44-generic). Calibration loop time ranged from 0.140s to 0.171s. CPU steal (`%st`) ranged from 0.01% to 1.31%.

Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s.

11 attempts did not pass the acceptance rule of this run and do not count: Sailfish 1, SlushSmall 1, ReplicatedLogLive 1, Deadlock 7, DiningPhilosophers 1.

diodor, tlc-static, AemiFormal, tlx, tla-ts (Node), tla-ts (Bun) and tlac were timed later than the others, from 2026-12-29 to 2026-12-31, on 10 other VMs with AMD EPYC Zen 5 CPUs. TLC ran beside them, and the speeds against TLC use those runs. Compared with the main run, TLC took 3% less time at 1 worker, 2% more time at 4 workers, 11% more time at 8 workers there, on average over the models. On single models it took 0.61 to 1.81 times as long, so do not compare seconds from the two runs directly. The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and TLC, everystate and fasttlc, which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker. On EWD998PCal the comparison uses only TLC and everystate, because fasttlc did not get it right. The owner of this benchmark accepted Sailfish (1.41 times, with CPU steal of 0.20%; it was stopped early, so some cells have 4 runs instead of 5) and NanoMedium (0.79 times, with CPU steal of 1.02%) as exceptions after the times were seen. Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s. 15 attempts did not pass the acceptance rule of this run and do not count: PaxosCommit 1, Sailfish 2, NanoMedium 1, GameOfLife 1, SlushSmall 2, Philosophers 1, Deadlock 7.

sTLA+, tla-next, goat, Zorn, tlz, SpectreTLC, tla-blood (jidohyun) and seirei-tla were timed later than the others, from 2027-01-01 to 2027-01-02, on 8 other VMs with AMD EPYC Zen 5 CPUs. TLC ran beside them, and the speeds against TLC use those runs. Compared with the main run, TLC took 4% less time at 1 worker, 2% more time at 4 workers, 11% more time at 8 workers there, on average over the models. On single models it took 0.61 to 1.71 times as long, so do not compare seconds from the two runs directly. The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and TLC, everystate and fasttlc, which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker. On EWD998PCal the comparison uses only TLC and everystate, because fasttlc did not get it right. Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s. 16 attempts did not pass the acceptance rule of this run and do not count: Philosophers7 2, CheckpointFailure 2, MCLamportMutex 5, Sailfish 2, TokenRing 1, Queue 1, DieHard 3.

tla-blood (jidohyun, compiled) was timed later than the others, from 2027-01-01 to 2027-01-02, on 7 other VMs with AMD EPYC Zen 5 CPUs. TLC ran beside it, and the speeds against TLC use those runs. Compared with the main run, TLC took 5% less time at 1 worker, 1% more time at 4 workers, 10% more time at 8 workers there, on average over the models. On single models it took 0.61 to 1.71 times as long, so do not compare seconds from the two runs directly. The rule fixed before this run accepts a model when other users of the VM's host took less than 2% of the CPU time (CPU steal) and TLC, everystate and fasttlc, which had no new version, took on average (geometric mean) 0.8 to 1.25 times their published time at 1 worker. On EWD998PCal the comparison uses only TLC and everystate, because fasttlc did not get it right. Settings of single models in `models.toml`: PaxosCommit has 3 rounds, Philosophers7 has 3 rounds and a limit of 600 s. 15 attempts did not pass the acceptance rule of this run and do not count: CheckpointFailure 2, MCLamportMutex 5, Sailfish 1, TokenRing 1, Queue 1, DieHard 3, FastPaxos 1, MultiPaxosSmall 1.

Reports of the later runs: [boat-2026-12-29](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/REPORT.md), [boat-2027-01-01](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/REPORT.md), [boat-2027-01-01-compile](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/REPORT.md).

Load average before each run: median 1.8, highest 12.5, on 8 threads.
Busy CPUs before each run (sampled from `/proc/stat`): median 0.0, highest 2.4, on 8 threads.

Every time is the whole process: start-up, parsing and checking, wall clock, measured by hyperfine 2.0.0, one run per call with the checkers taking turns. A time is the median of the runs of a cell, and a cell is timed only if every run of it gave the right answer.

## Summary

Checkers are ordered by models answered correctly with 1 worker, then by speed. "Speed against TLC" is the geometric mean of TLC's time over the checker's time, on the models both answer correctly; the number of those models is in brackets. A higher number is faster.

| Checker | Language | Engine | Correct, 1 worker | Wrong answers | Speed against TLC, 1 worker | Speed against TLC, 4 workers | Speed against TLC, 8 workers |
|---|---|---|---:|---:|---:|---:|---:|
| [blood-tla](https://github.com/BeLazy167/blood-tla) | Blood | jit | 25/25 | 0 | 132x (25) | - | - |
| [sTLA+](https://github.com/vjeux/stlaplus) | Blood | jit | 25/25 | 0 | 66.2x (25) | 43.2x (25) | 44.5x (25) |
| [tiger-tla](https://github.com/voiys/tiger-tla) | Zig | jit | 25/25 | 0 | 15.7x (25) | 13.8x (25) | 14.9x (25) |
| [tlx](https://github.com/tlaplus-x/tlx) | Rust | jit | 25/25 | 0 | 12.9x (25) | 12.4x (25) | 14.2x (25) |
| [tla-next](https://github.com/erdos-ai/tla-next) | Rust | interpreter | 25/25 | 0 | 11.1x (25) | 10.0x (21) | 11.6x (21) |
| [Manyan](https://github.com/soasme/manyan) | C | interpreter | 25/25 | 0 | 10.9x (25) | 10.7x (25) | 12.5x (25) |
| [Manyan (JIT)](https://github.com/soasme/manyan) | C | jit | 25/25 | 0 | 10.4x (25) | 10.2x (25) | 11.8x (25) |
| [everystate](https://github.com/mattzcarey/everystate) | Rust | interpreter | 25/25 | 0 | 9.4x (25) | 9.2x (25) | 10.6x (25) |
| [tlc-rs (taehoon1lee/tla-rs)](https://github.com/taehoon1lee/tla-rs) | Rust | interpreter | 25/25 | 0 | 5.1x (25) | 4.0x (25) | 4.3x (25) |
| [tla-ts (Node)](https://github.com/aidenybai/tla-ts) | TypeScript | interpreter | 25/25 | 0 | 4.4x (25) | 3.3x (25) | 2.9x (25) |
| [tla-ts (Bun)](https://github.com/aidenybai/tla-ts) | TypeScript | interpreter | 25/25 | 0 | 3.7x (25) | 2.5x (25) | 2.2x (25) |
| [Statehound](https://github.com/allthingssecurity/statehound) | Rust | interpreter | 25/25 | 0 | 3.2x (25) | 3.1x (25) | 3.4x (25) |
| [Stateright-TLA](https://github.com/ANRGUSC/stateright-frontends) | Rust | interpreter | 25/25 | 0 | 2.0x (25) | 2.3x (25) | 2.7x (25) |
| [tla-rs (bbcvc)](https://github.com/bbcvc/tla-rs) | Rust | interpreter | 25/25 | 0 | 1.5x (25) | 1.3x (25) | 1.4x (25) |
| [TLC](https://github.com/tlaplus/tlaplus) | Java | interpreter | 25/25 | 0 | 1.0x (reference) | 1.0x (reference) | 1.0x (reference) |
| [tlc-static](https://github.com/yashikota/tlc-static) | Java (GraalVM native-image) | interpreter | 25/25 | 0 | 0.6x (25) | 0.6x (25) | 0.8x (25) |
| [fasttlc](https://github.com/danialhasan/fasttlc) | Rust | interpreter | 24/25 | 0 | 10.5x (24) | 10.0x (24) | 11.6x (24) |
| [dive](https://github.com/jeffreykentjr/dive) | Rust | interpreter | 24/25 | 0 | 4.4x (24) | 4.3x (24) | 4.6x (24) |
| [WarpSpec](https://github.com/praveenperera/warpspec) | Rust | jit | 24/25 | 0 | 4.4x (24) | 3.1x (24) | 3.1x (24) |
| [IronTLA](https://github.com/miolini/irontla) | LLVM IR | interpreter | 23/25 | 5 | 3.1x (23) | 3.5x (22) | 4.4x (22) |
| [tlz](https://github.com/nevindra/tlz) | Zig | jit | 22/25 | 0 | 5.9x (22) | 6.4x (22) | 7.7x (22) |
| [tla-mc (compiled)](https://github.com/ddalton/tla-mc) | Rust | aot | 22/25 | 0 | 4.8x (22) | 5.9x (22) | 6.6x (22) |
| [tla-mc](https://github.com/ddalton/tla-mc) | Rust | interpreter | 22/25 | 0 | 3.0x (22) | 3.9x (22) | 4.7x (22) |
| [tlac](https://github.com/sedited/tlac) | Java + C | aot | 21/25 | 0 | 22.7x (21) | 25.5x (21) | 34.0x (21) |
| [SpectreTLC](https://github.com/akkeshavan/SpectreTLC) | Rust | interpreter | 21/25 | 0 | 5.2x (21) | 6.5x (21) | 8.7x (21) |
| [diodor](https://github.com/enode/diodor) | Rust | interpreter | 20/25 | 0 | 11.0x (20) | 10.1x (20) | 11.6x (20) |
| [tlago](https://github.com/glycerine/tlago) | Go | interpreter | 20/25 | 0 | 0.2x (20) | 0.1x (19) | 0.1x (17) |
| [tlc-rs (JIT)](https://github.com/samuraisatoshi/tlc-rs) | Rust | jit | 19/25 | 0 | 3.4x (19) | 3.9x (19) | 4.9x (19) |
| [tlc-rs](https://github.com/samuraisatoshi/tlc-rs) | Rust | interpreter | 19/25 | 0 | 2.6x (19) | 3.2x (19) | 3.7x (19) |
| [tla-lean](https://github.com/alok/tla-lean) | Lean 4 | interpreter | 18/25 | 0 | 1.2x (18) | 0.6x (18) | 0.6x (18) |
| [moon-tla](https://github.com/Sam-Hui-dot/moon-tla) | MoonBit | interpreter | 17/25 | 0 | 3.0x (17) | - | - |
| [goat](https://github.com/taigrr/goat) | Go | interpreter | 16/25 | 2 | 2.1x (16) | 2.6x (16) | 3.3x (16) |
| [seirei-tla](https://github.com/seirei-app/seirei-tla) | Blood | interpreter | 15/25 | 0 | 0.7x (15) | - | - |
| [tla-blood (jidohyun)](https://github.com/jidohyun/tla-blood) | Blood | interpreter | 13/25 | 0 | 13.9x (13) | 16.8x (13) | 21.0x (13) |
| [TLA++](https://github.com/zoratu/tlaplusplus) | Rust | interpreter | 13/25 | 12 | 0.2x (13) | 0.2x (16) | 0.3x (16) |
| [tla-rs](https://github.com/fabracht/tla-rs) | Rust | interpreter | 11/25 | 0 | 1.6x (11) | - | - |
| [tla-blood (jidohyun, compiled)](https://github.com/jidohyun/tla-blood) | Blood | aot | 10/25 | 0 | 105x (10) | 87.9x (10) | 103x (10) |
| [Zorn](https://github.com/athif23/zorn) | Rust | interpreter | 8/25 | 0 | 27.5x (8) | 34.2x (8) | 40.4x (8) |
| [AemiFormal](https://github.com/g-cqd/AemiFormal) | Swift | interpreter | 0/25 | 0 | - | - | - |

"Wrong answers" counts cells, over all worker counts, where the checker finished and reported a different state count, missed a violation, or reported one on a correct model.

## Speed against TLC by scenario

Same measure as above, 1 worker, split by what the model exercises.

| Checker | startup | safety | liveness | symmetry | violation | large |
|---|---:|---:|---:|---:|---:|---:|
| blood-tla | 109x (1/1) | 138x (10/10) | 144x (5/5) | 116x (2/2) | 111x (5/5) | 170x (2/2) |
| sTLA+ | 39.5x (1/1) | 80.6x (10/10) | 64.7x (5/5) | 79.7x (2/2) | 35.9x (5/5) | 129x (2/2) |
| tiger-tla | 81.1x (1/1) | 10.0x (10/10) | 13.7x (5/5) | 14.2x (2/2) | 35.7x (5/5) | 13.5x (2/2) |
| tlx | 17.9x (1/1) | 12.3x (10/10) | 13.1x (5/5) | 12.1x (2/2) | 12.2x (5/5) | 17.1x (2/2) |
| tla-next | 23.1x (1/1) | 10.1x (10/10) | 8.4x (5/5) | 20.0x (2/2) | 15.2x (5/5) | 6.3x (2/2) |
| Manyan | 109x (1/1) | 6.1x (10/10) | 9.3x (5/5) | 12.1x (2/2) | 30.6x (5/5) | 6.6x (2/2) |
| Manyan (JIT) | 80.8x (1/1) | 6.1x (10/10) | 8.8x (5/5) | 11.9x (2/2) | 25.1x (5/5) | 7.9x (2/2) |
| everystate | 59.3x (1/1) | 7.2x (10/10) | 5.5x (5/5) | 7.7x (2/2) | 23.7x (5/5) | 6.9x (2/2) |
| tlc-rs (taehoon1lee/tla-rs) | 80.3x (1/1) | 2.9x (10/10) | 3.5x (5/5) | 3.6x (2/2) | 21.0x (5/5) | 1.9x (2/2) |
| tla-ts (Node) | 2.3x (1/1) | 4.9x (10/10) | 3.9x (5/5) | 8.4x (2/2) | 2.6x (5/5) | 8.7x (2/2) |
| tla-ts (Bun) | 1.5x (1/1) | 4.5x (10/10) | 3.3x (5/5) | 7.1x (2/2) | 1.8x (5/5) | 9.0x (2/2) |
| Statehound | 18.2x (1/1) | 2.0x (10/10) | 3.5x (5/5) | 2.3x (2/2) | 7.1x (5/5) | 1.8x (2/2) |
| Stateright-TLA | 8.8x (1/1) | 1.5x (10/10) | 2.8x (5/5) | 1.5x (2/2) | 2.9x (5/5) | 1.1x (2/2) |
| tla-rs (bbcvc) | 28.0x (1/1) | 0.8x (10/10) | 1.5x (5/5) | 0.7x (2/2) | 5.8x (5/5) | 0.5x (2/2) |
| tlc-static | 4.4x (1/1) | 0.4x (10/10) | 0.3x (5/5) | 0.5x (2/2) | 1.8x (5/5) | 0.4x (2/2) |
| fasttlc | 60.8x (1/1) | 10.6x (10/10) | 8.5x (4/5) | 2.7x (2/2) | 14.6x (5/5) | 10.1x (2/2) |
| dive | 31.4x (1/1) | 3.2x (10/10) | 3.8x (5/5) | 3.0x (2/2) | 13.3x (4/5) | 2.3x (2/2) |
| WarpSpec | 26.0x (1/1) | 4.1x (10/10) | 2.3x (5/5) | 2.8x (2/2) | 3.4x (4/5) | 36.7x (2/2) |
| IronTLA | 39.1x (1/1) | 1.2x (10/10) | 1.9x (3/5) | 3.6x (2/2) | 19.9x (5/5) | 1.6x (2/2) |
| tlz | 38.4x (1/1) | 3.7x (9/10) | 4.7x (5/5) | 1.9x (1/2) | 18.9x (4/5) | 5.7x (2/2) |
| tla-mc (compiled) | 41.1x (1/1) | 3.9x (8/10) | 4.3x (5/5) | 1.1x (2/2) | 12.1x (4/5) | 3.2x (2/2) |
| tla-mc | 58.9x (1/1) | 1.8x (8/10) | 3.0x (5/5) | 0.9x (2/2) | 10.8x (4/5) | 1.4x (2/2) |
| tlac | 79.1x (1/1) | 18.5x (10/10) | 16.0x (3/5) | 33.4x (2/2) | 41.6x (3/5) | 15.8x (2/2) |
| SpectreTLC | 122x (1/1) | 2.3x (9/10) | 6.1x (3/5) | 3.5x (2/2) | 29.1x (4/5) | 1.7x (2/2) |
| diodor | 96.9x (1/1) | 7.6x (9/10) | 7.7x (3/5) | 25.8x (1/2) | 22.6x (4/5) | 5.0x (2/2) |
| tlago | 2.7x (1/1) | 0.1x (8/10) | 0.1x (4/5) | 0.1x (2/2) | 0.8x (5/5) | - (0/2) |
| tlc-rs (JIT) | 20.7x (1/1) | 2.0x (8/10) | 5.9x (2/5) | 1.3x (2/2) | 6.5x (4/5) | 4.5x (2/2) |
| tlc-rs | 34.2x (1/1) | 1.4x (8/10) | 4.2x (2/5) | 1.3x (2/2) | 7.7x (4/5) | 1.3x (2/2) |
| tla-lean | 44.2x (1/1) | 0.8x (8/10) | 0.4x (2/5) | 0.1x (2/2) | 4.0x (4/5) | 4.1x (1/2) |
| moon-tla | 133x (1/1) | 0.9x (7/10) | 3.4x (2/5) | - (0/2) | 14.2x (5/5) | 0.6x (2/2) |
| goat | 0.0x (1/1) | 1.6x (6/10) | 2.4x (1/5) | 0.5x (1/2) | 12.5x (5/5) | 1.1x (2/2) |
| seirei-tla | - (0/1) | 0.4x (9/10) | 0.4x (2/5) | - (0/2) | 12.7x (3/5) | 0.2x (1/2) |
| tla-blood (jidohyun) | - (0/1) | 10.4x (8/10) | 1.5x (1/5) | - (0/2) | 237x (2/5) | 7.8x (2/2) |
| TLA++ | 0.3x (1/1) | 0.1x (5/10) | 0.5x (4/5) | - (0/2) | 0.1x (3/5) | - (0/2) |
| tla-rs | 58.6x (1/1) | 0.3x (5/10) | 0.5x (2/5) | - (0/2) | 23.5x (3/5) | - (0/2) |
| tla-blood (jidohyun, compiled) | - (0/1) | 93.6x (6/10) | - (0/5) | - (0/2) | 293x (2/5) | 52.0x (2/2) |
| Zorn | 107x (1/1) | 11.8x (2/10) | 19.2x (1/5) | 8.4x (1/2) | 216x (2/5) | 2.9x (1/2) |
| AemiFormal | - (0/1) | - (0/10) | - (0/5) | - (0/2) | - (0/5) | - (0/2) |

## Correctness

Blank means the right answer. 1 worker unless a cell says otherwise.

| Model | Scenario | Expected | blood-tla | sTLA+ | tiger-tla | tlx | tla-next | Manyan | Manyan (JIT) | everystate | tlc-rs (taehoon1lee/tla-rs) | tla-ts (Node) | tla-ts (Bun) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | dive | WarpSpec | IronTLA | tlz | tla-mc (compiled) | tla-mc | tlac | SpectreTLC | diodor | tlago | tlc-rs (JIT) | tlc-rs | tla-lean | moon-tla | goat | seirei-tla | tla-blood (jidohyun) | TLA++ | tla-rs | tla-blood (jidohyun, compiled) | Zorn | AemiFormal |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DiningPhilosophers | startup | 58 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |  |  | error |  | error |
| Queue | safety | 44,044 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |
| GameOfLife | safety | 65,536 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  | error | error |
| Sailfish | safety | 109,604 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error | error |  |  |  | timeout |  |  | timeout | error | error |  | error | WRONG | error | error | error | error |
| Philosophers | safety | 128,889 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| SlushSmall | safety | 274,678 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout at 8w |  |  |  |  |  |  |  | error |  | error | error | error |
| Commit | safety | 282,251 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| MCbtree | safety | 374,727 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  | error | error |  | error | error |  |  | WRONG | error | error | error | error |
| NanoMedium | safety | 530,587 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error |  |  |  | error |  |  | error | error | error | error | error | timeout, WRONG at 4w, WRONG at 8w | error | error | error | error |
| MCBakery | safety | 655,200 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  | error | error |  |  | error |  |  |  | error |  | error | error |
| MCLamportMutex | safety | 724,274 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout at 8w |  |  |  |  |  |  |  | error |  |  | error | error |
| BinarySearch | liveness | 27,953 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout |  |  |  |  | timeout | error |  | error | error | timeout | error | error | error | error |  | error | error | error | error |
| TokenRing | liveness | 46,656 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  | error | error |  |  |  | error | error | WRONG |  | error | error | error |
| ACP_SB | liveness | 54,944 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  |  | error |  | error |
| EWD998PCal | liveness | 321,370 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  | WRONG |  |  |  | error | error | error | timeout | error | error | error | error | error |  | error |  | error | error | error | error |
| CoffeeCan1000 | liveness | 501,500 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | error | error | error | error |  | error | error | error | error |
| FastPaxos | symmetry | 25,617 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  |  |  |  |  |  |  | timeout | timeout, WRONG at 4w, WRONG at 8w | error | error | timeout | error | error |  | error |
| MultiPaxosSmall | symmetry | 343,796 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error | timeout at 4w, timeout at 8w |  |  |  | error |  | error | error | timeout, WRONG at 8w | error | error | error | error |
| DieHard | violation | invariant violation |  |  |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| SlidingPuzzles | violation | invariant violation |  |  |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  |  |  |  |  |  |  |  |  | error |  |  | error | error | error |
| CheckpointFailure | violation | invariant violation |  |  |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  | error |  |  |  |  |  |  |  |  |  |  |  | error | error | error | error | error | error | error |
| Deadlock | violation | deadlock violation |  |  |  |  | error at 4w, error at 8w |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |
| ReplicatedLogLive | violation | liveness violation |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | error |  | WRONG at 4w, WRONG at 8w |  | error | error | error | error | error |  | error | error | error |  |  | error | error | timeout | error | error | error | error |
| PaxosCommit | large | 1,321,761 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout |  |  | timeout |  |  | timeout |  | timeout | timeout |  | error | error |
| Philosophers7 | large | 14,267,241 states |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | timeout |  |  |  |  |  |  |  | timeout | timeout |  |  | error |

## Wall time in seconds, 1 worker

Median. The fastest correct checker of each row is in bold. For this choice, the times of a later run are scaled by the speed of TLC on its VMs. The table shows the measured times.

| Model | Distinct states | blood-tla | sTLA+ | tiger-tla | tlx | tla-next | Manyan | Manyan (JIT) | everystate | tlc-rs (taehoon1lee/tla-rs) | tla-ts (Node) | tla-ts (Bun) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | dive | WarpSpec | IronTLA | tlz | tla-mc (compiled) | tla-mc | tlac | SpectreTLC | diodor | tlago | tlc-rs (JIT) | tlc-rs | tla-lean | moon-tla | goat | seirei-tla | tla-blood (jidohyun) | TLA++ | tla-rs | tla-blood (jidohyun, compiled) | Zorn | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | 0.00 | 0.01 | 0.01 | 0.03 | 0.02 | 0.00 | 0.01 | 0.01 | 0.01 | 0.23 | 0.35 | 0.03 | 0.05 | 0.02 | 0.47 | 0.12 | 0.01 | 0.02 | 0.02 | 0.01 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.18 | 0.02 | 0.01 | 0.01 | **0.00** | 24.50 | error | error | 1.39 | 0.01 | error | 0.00 | error |
| Queue | 44,044 | **0.00** | 0.02 | 0.03 | 0.06 | 0.04 | 0.03 | 0.03 | 0.03 | 0.06 | 0.29 | 0.36 | 0.09 | 0.11 | 0.17 | 0.52 | 0.93 | 0.01 | 0.05 | 0.13 | 0.05 | 0.06 | 0.07 | 0.07 | 0.01 | 0.07 | 0.04 | 1.27 | 0.12 | 0.12 | 0.02 | 0.18 | 0.05 | 0.47 | 0.01 | 1.32 | 0.28 | 0.00 | error | error |
| GameOfLife | 65,536 | 0.03 | 0.03 | 1.70 | 0.25 | 1.01 | 2.66 | 2.53 | 0.83 | 4.57 | 0.70 | 1.05 | 6.23 | 9.02 | 21.13 | 9.41 | 39.59 | 0.01 | 5.54 | 1.11 | 56.81 | 5.42 | 14.98 | 30.99 | 0.49 | 6.12 | 2.15 | 121 | 15.44 | 15.73 | 154 | 31.91 | 23.38 | 34.92 | 0.12 | 61.67 | error | **0.01** | error | error |
| Sailfish | 109,604 | **0.08** | 0.45 | 1.63 | 7.99 | 2.97 | 8.19 | 7.95 | 16.02 | 13.31 | 9.47 | 7.66 | 19.90 | 19.80 | 37.87 | 22.95 | 116 | 19.63 | 16.39 | 54.83 | 18.53 | error | error | error | 8.03 | 11.37 | 2.03 | timeout | 28.58 | 28.64 | timeout | error | error | 83.07 | error | WRONG | error | error | error | error |
| Philosophers | 128,889 | **0.01** | 0.03 | 0.08 | 0.09 | 0.13 | 0.15 | 0.15 | 0.12 | 0.53 | 0.31 | 0.36 | 0.57 | 0.75 | 2.00 | 1.38 | 2.35 | 0.02 | 0.28 | 0.18 | 0.73 | 0.54 | 0.31 | 0.73 | 0.04 | 0.51 | 0.04 | 11.64 | 0.13 | 0.58 | 0.15 | 0.98 | 0.81 | 2.99 | 0.11 | 12.36 | 7.16 | 0.02 | 0.15 | error |
| SlushSmall | 274,678 | **0.06** | 0.06 | 0.52 | 0.28 | 0.51 | 0.70 | 0.69 | 1.16 | 2.25 | 0.97 | 1.16 | 2.53 | 3.96 | 7.57 | 6.07 | 9.76 | 2.46 | 2.26 | 0.31 | 2.73 | 1.73 | 1.14 | 2.92 | 0.48 | 1.93 | 2.24 | 54.37 | 2.99 | 3.47 | 44.78 | 6.54 | 3.75 | 16.16 | 4.46 | error | 48.99 | error | error | error |
| Commit | 282,251 | 0.04 | **0.04** | 0.28 | 0.24 | 0.36 | 0.75 | 0.74 | 0.31 | 2.24 | 0.36 | 0.42 | 2.86 | 3.16 | 7.02 | 4.77 | 7.60 | 0.05 | 0.95 | 0.24 | 1.76 | 0.58 | 0.77 | 2.30 | 0.08 | 2.25 | 0.10 | 62.62 | 0.76 | 3.18 | 0.37 | 4.53 | 3.51 | 18.21 | 0.20 | 43.47 | 14.60 | 0.06 | 0.36 | error |
| MCbtree | 374,727 | **0.12** | 0.21 | 0.80 | 3.51 | 1.12 | 2.04 | 2.03 | 0.71 | 3.93 | 2.65 | 3.06 | 8.65 | 12.20 | 31.49 | 24.63 | 52.85 | 3.70 | 3.13 | 3.66 | 10.18 | 7.48 | 1.76 | 3.90 | 0.52 | error | 3.85 | 216 | error | error | 80.71 | error | error | 65.64 | 12.93 | WRONG | error | error | error | error |
| NanoMedium | 530,587 | **0.24** | 0.17 | 2.05 | 0.79 | 1.79 | 3.88 | 4.31 | 8.93 | 6.51 | 2.87 | 3.20 | 11.14 | 14.37 | 19.98 | 21.22 | 31.06 | 11.06 | 5.87 | 23.46 | 128 | 6.84 | error | error | 4.30 | 5.99 | 27.80 | error | 20.72 | 19.59 | error | error | error | error | error | timeout | error | error | error | error |
| MCBakery | 655,200 | **0.10** | 0.11 | 8.44 | 0.50 | 0.90 | 1.62 | 1.68 | 1.44 | 2.75 | 2.21 | 1.79 | 5.83 | 6.92 | 14.05 | 7.35 | 16.36 | 4.94 | 3.78 | 18.94 | 6.42 | 1.36 | 2.77 | 8.10 | 0.22 | 5.05 | error | 119 | error | error | 51.06 | 12.45 | error | 22.52 | 1.14 | 85.95 | error | 0.29 | error | error |
| MCLamportMutex | 724,274 | **0.07** | 0.12 | 1.01 | 0.87 | 2.08 | 2.92 | 2.96 | 2.69 | 4.66 | 2.25 | 2.03 | 6.09 | 9.06 | 18.02 | 8.43 | 43.57 | 6.24 | 6.83 | 0.65 | 12.18 | 2.21 | 3.92 | 7.83 | 0.41 | 7.05 | 0.65 | 99.27 | 9.67 | 9.36 | 60.42 | 16.31 | 7.61 | 35.40 | 1.55 | error | 118 | 0.28 | error | error |
| BinarySearch | 27,953 | **0.01** | 0.04 | 0.19 | 0.17 | 0.30 | 0.24 | 0.24 | 0.55 | 0.63 | 0.70 | 0.70 | 0.71 | 0.35 | 1.57 | 2.03 | 13.88 | 0.61 | 0.46 | 2.13 | timeout | 0.47 | 1.18 | 0.65 | 0.16 | timeout | error | 20.49 | error | error | timeout | error | error | error | error | 5.84 | error | error | error | error |
| TokenRing | 46,656 | **0.01** | 0.02 | 0.06 | 0.14 | 0.22 | 0.20 | 0.21 | 0.17 | 0.50 | 0.36 | 0.54 | 0.37 | 1.02 | 0.69 | 1.40 | 4.62 | 0.05 | 0.70 | 0.30 | 1.85 | 0.13 | 0.32 | 0.44 | error | 0.43 | 0.73 | 10.89 | error | error | 3.90 | 0.35 | 0.67 | error | error | WRONG | 1.05 | error | error | error |
| ACP_SB | 54,944 | **0.01** | 0.02 | 0.06 | 0.06 | 0.09 | 0.09 | 0.11 | 0.12 | 0.22 | 0.34 | 0.44 | 0.25 | 0.36 | 0.98 | 1.05 | 0.95 | 0.20 | 0.19 | 0.16 | 0.20 | 0.18 | 0.12 | 0.23 | 0.03 | 0.17 | 0.02 | 6.23 | 0.15 | 0.30 | 2.42 | 0.38 | error | 1.86 | 0.63 | 7.36 | 4.81 | error | 0.05 | error |
| EWD998PCal | 321,370 | **0.49** | 0.75 | 4.80 | 2.87 | 3.04 | 4.08 | 4.24 | 18.45 | 9.65 | 5.24 | 6.22 | 22.27 | 18.40 | 39.83 | 28.33 | 113 | error | 9.06 | 110 | WRONG | 19.58 | 10.50 | 32.57 | error | error | error | timeout | error | error | error | error | error | 97.74 | error | 47.70 | error | error | error | error |
| CoffeeCan1000 | 501,500 | **0.11** | 0.11 | 1.71 | 1.80 | 2.27 | 1.88 | 2.00 | 2.31 | 6.59 | 6.58 | 6.98 | 3.25 | 5.74 | 7.71 | 28.83 | 142 | 2.56 | 5.80 | 3.64 | 15.83 | 3.30 | 3.45 | 4.91 | 2.83 | 2.31 | 6.87 | 222 | 5.57 | 5.78 | error | error | error | error | error | 15.05 | error | error | error | error |
| FastPaxos | 25,617 | **0.11** | 0.14 | 1.49 | 1.50 | 1.27 | 1.23 | 1.26 | 1.54 | 4.94 | 1.38 | 1.95 | 9.31 | 12.53 | 32.79 | 30.26 | 35.23 | 9.61 | 9.71 | 2.59 | 2.80 | error | 52.19 | 55.69 | 0.69 | 3.13 | 0.98 | 197 | 20.96 | 21.32 | 226 | timeout | timeout | error | error | timeout | error | error | 2.83 | error |
| MultiPaxosSmall | 343,796 | **0.30** | 0.43 | 1.47 | 1.52 | 0.78 | 2.49 | 2.48 | 4.89 | 6.99 | 3.42 | 3.44 | 8.82 | 14.86 | 25.42 | 14.68 | 36.67 | 6.44 | 5.23 | 22.35 | 12.32 | 8.73 | 7.54 | 9.80 | 0.43 | 10.45 | error | 155 | 13.19 | 12.88 | 131 | error | 35.60 | error | error | timeout | error | error | error | error |
| DieHard | invariant | 0.00 | 0.01 | 0.00 | 0.02 | 0.01 | 0.00 | 0.00 | 0.00 | 0.00 | 0.23 | 0.37 | 0.03 | 0.05 | 0.01 | 0.40 | 0.09 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.00 | 0.08 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.00 | 0.00 | 1.32 | 0.00 | **0.00** | 0.00 | error |
| SlidingPuzzles | invariant | **0.02** | 0.08 | 0.54 | 0.39 | 0.63 | 0.38 | 0.40 | 0.66 | 0.83 | 0.71 | 0.82 | 0.81 | 1.51 | 2.06 | 1.35 | 2.66 | 0.81 | 0.90 | 12.11 | 0.93 | 0.72 | 0.45 | 0.89 | error | 0.47 | 0.33 | 10.30 | 2.41 | 2.40 | 5.97 | 3.05 | 1.29 | 4.46 | error | 41.74 | 3.06 | error | error | error |
| CheckpointFailure | invariant | **0.11** | 0.20 | 0.53 | 0.58 | 0.47 | 1.15 | 1.14 | 3.08 | 5.70 | 1.29 | 1.71 | 4.45 | 20.77 | 24.55 | 13.43 | 25.81 | 5.24 | 2.82 | error | 4.41 | error | 3.16 | 4.26 | 0.41 | 2.50 | 3.07 | 141 | 8.03 | 8.30 | 57.84 | 21.17 | 27.50 | error | error | error | error | error | error | error |
| Deadlock | deadlock | 0.00 | 0.01 | 0.00 | 0.02 | 0.01 | 0.00 | 0.00 | 0.00 | 0.00 | 0.18 | 0.31 | 0.03 | 0.03 | 0.01 | 0.34 | 0.07 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.08 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.00 | 0.00 | 1.29 | 0.00 | **0.00** | 0.00 | error |
| ReplicatedLogLive | liveness | **0.00** | 0.01 | 0.01 | 0.06 | 0.04 | 0.01 | 0.01 | 0.01 | 0.01 | 0.27 | 0.40 | 0.03 | 0.12 | 0.07 | 0.46 | 0.19 | 0.01 | error | 0.69 | 0.01 | 0.02 | error | error | error | error | error | 0.30 | error | error | error | 0.01 | 0.01 | error | error | timeout | error | error | error | error |
| PaxosCommit | 1,321,761 | **0.30** | 0.43 | 6.50 | 3.62 | 12.51 | 11.55 | 9.62 | 13.20 | 33.41 | 13.04 | 14.87 | 40.55 | 72.16 | 141 | 101 | 196 | 34.68 | 39.97 | 1.54 | 37.82 | 18.38 | 24.52 | 55.12 | 6.68 | 43.17 | 25.71 | timeout | 21.73 | 78.62 | timeout | 179 | 69.64 | timeout | 9.61 | timeout | timeout | 0.87 | error | error |
| Philosophers7 | 14,267,241 | **1.41** | 1.53 | 10.43 | 12.47 | 22.20 | 24.41 | 20.31 | 19.62 | 100 | 13.60 | 10.99 | 90.64 | 149 | 325 | 121 | 431 | 3.45 | 58.97 | 5.93 | 125 | 18.36 | 48.18 | 115 | 7.96 | 91.83 | 20.44 | timeout | 27.39 | 98.76 | 29.34 | 188 | 132 | 435 | 18.73 | timeout | timeout | 4.23 | 37.09 | error |

## Wall time in seconds, 4 workers

Median. The fastest correct checker of each row is in bold. For this choice, the times of a later run are scaled by the speed of TLC on its VMs. The table shows the measured times.

| Model | Distinct states | blood-tla | sTLA+ | tiger-tla | tlx | tla-next | Manyan | Manyan (JIT) | everystate | tlc-rs (taehoon1lee/tla-rs) | tla-ts (Node) | tla-ts (Bun) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | dive | WarpSpec | IronTLA | tlz | tla-mc (compiled) | tla-mc | tlac | SpectreTLC | diodor | tlago | tlc-rs (JIT) | tlc-rs | tla-lean | moon-tla | goat | seirei-tla | tla-blood (jidohyun) | TLA++ | tla-rs | tla-blood (jidohyun, compiled) | Zorn | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | 0.01 | 0.00 | 0.02 | 0.02 | 0.01 | 0.01 | 0.01 | 0.01 | 0.23 | 0.33 | 0.03 | 0.04 | 0.02 | 0.46 | 0.12 | 0.01 | 0.02 | 0.02 | 0.01 | 0.01 | 0.02 | 0.01 | 0.01 | **0.00** | 0.01 | 0.17 | 0.04 | 0.02 | 0.01 | not run | 1.65 | not run | error | 1.32 | not run | error | 0.00 | error |
| Queue | 44,044 | not run | 0.02 | 0.03 | 0.05 | 0.02 | 0.02 | 0.03 | 0.02 | 0.06 | 0.28 | 0.40 | 0.09 | 0.07 | 0.08 | 0.59 | 0.43 | 0.01 | 0.05 | 0.13 | 0.02 | 0.04 | 0.03 | 0.03 | 0.01 | 0.03 | 0.02 | 1.10 | 0.06 | 0.05 | 0.04 | not run | 0.04 | not run | 0.01 | 1.34 | not run | **0.01** | error | error |
| GameOfLife | 65,536 | not run | 0.03 | 0.64 | 0.22 | 0.32 | 0.81 | 0.82 | 0.33 | 4.76 | 0.45 | 0.65 | 2.00 | 3.20 | 6.90 | 2.71 | 10.75 | 0.04 | 1.77 | 1.08 | 16.00 | 1.59 | 3.94 | 8.30 | 0.13 | 1.95 | 0.79 | 91.03 | 4.36 | 4.31 | 159 | not run | 9.39 | not run | 0.05 | 20.93 | not run | **0.01** | error | error |
| Sailfish | 109,604 | not run | **0.19** | 0.62 | 4.81 | 0.84 | 2.26 | 2.25 | 4.42 | 3.73 | 3.26 | 3.39 | 5.72 | 6.02 | 14.01 | 7.13 | 34.70 | 5.70 | 4.87 | 23.34 | 4.91 | error | error | error | 2.44 | 3.74 | 1.18 | timeout | 7.22 | 7.32 | timeout | not run | error | not run | error | WRONG | not run | error | error | error |
| Philosophers | 128,889 | not run | 0.03 | 0.07 | 0.05 | 0.08 | 0.08 | 0.07 | 0.06 | 0.32 | 0.30 | 0.48 | 0.29 | 0.27 | 0.65 | 0.87 | 1.08 | 0.02 | 0.18 | 0.17 | 0.25 | 0.23 | 0.10 | 0.22 | 0.02 | 0.19 | 0.04 | 11.95 | 0.07 | 0.19 | 0.21 | not run | 0.37 | not run | 0.04 | 4.35 | not run | **0.01** | 0.07 | error |
| SlushSmall | 274,678 | not run | **0.06** | 0.49 | 0.13 | 0.23 | 0.30 | 0.31 | 0.42 | 0.87 | 0.72 | 1.00 | 0.92 | 1.17 | 2.82 | 2.61 | 3.97 | 0.72 | 1.07 | 0.26 | 0.71 | 0.56 | 0.36 | 1.09 | 0.13 | 0.63 | 1.24 | 264 | 0.89 | 0.92 | 45.59 | not run | 1.29 | not run | 1.82 | error | not run | error | error | error |
| Commit | 282,251 | not run | 0.04 | 0.14 | 0.08 | 0.15 | 0.27 | 0.28 | 0.14 | 0.89 | 0.32 | 0.48 | 1.11 | 1.00 | 2.47 | 1.96 | 2.78 | **0.02** | 0.52 | 0.21 | 0.47 | 0.19 | 0.23 | 0.72 | 0.03 | 0.65 | 0.05 | 60.00 | 0.22 | 0.78 | 0.42 | not run | 1.42 | not run | 0.06 | 12.44 | not run | 0.03 | 0.11 | error |
| MCbtree | 374,727 | not run | **0.12** | 0.36 | 1.27 | 0.37 | 1.05 | 1.03 | 0.37 | 1.54 | 1.54 | 2.14 | 3.23 | 3.40 | 9.11 | 8.08 | 17.21 | 1.20 | 1.14 | 3.67 | 2.62 | 2.02 | 0.53 | 1.13 | 0.19 | error | 1.33 | 198 | error | error | 81.78 | not run | error | not run | 4.88 | WRONG | not run | error | error | error |
| NanoMedium | 530,587 | not run | **0.13** | 1.16 | 0.52 | 0.60 | 1.39 | 1.47 | 2.53 | 3.02 | 2.12 | 3.14 | 3.48 | 4.16 | 7.73 | 4.71 | 17.62 | 3.13 | 2.44 | 12.29 | 32.83 | 2.07 | error | error | 1.46 | 2.08 | 10.71 | error | 5.05 | 5.22 | error | not run | error | not run | error | WRONG | not run | error | error | error |
| MCBakery | 655,200 | not run | **0.07** | 7.23 | 0.29 | 0.52 | 0.66 | 0.71 | 1.03 | 2.53 | 1.53 | 1.30 | 3.65 | 3.92 | 10.16 | 5.04 | 10.98 | 3.31 | 1.73 | 13.22 | 5.26 | 0.87 | 2.24 | 6.87 | 0.14 | 4.18 | error | 121 | error | error | 51.59 | not run | error | not run | 0.83 | 30.06 | not run | 0.15 | error | error |
| MCLamportMutex | 724,274 | not run | **0.08** | 0.50 | 0.24 | 0.96 | 0.89 | 0.91 | 0.93 | 1.50 | 0.86 | 1.11 | 1.63 | 2.44 | 6.68 | 3.32 | 15.51 | 1.59 | 2.56 | 0.46 | 3.18 | 0.78 | 1.07 | 2.32 | 0.13 | 2.63 | 0.22 | 269 | 2.45 | 2.38 | 61.09 | not run | 2.86 | not run | 0.54 | error | not run | 0.13 | error | error |
| BinarySearch | 27,953 | not run | **0.04** | 0.15 | 0.13 | 0.37 | 0.33 | 0.32 | 1.27 | 0.77 | 0.63 | 0.83 | 0.79 | 0.40 | 1.50 | 1.48 | 12.56 | 0.73 | 0.49 | 1.96 | timeout | 0.43 | 1.37 | 0.63 | 0.13 | timeout | error | 21.64 | error | error | timeout | not run | error | not run | error | 4.63 | not run | error | error | error |
| TokenRing | 46,656 | not run | **0.03** | 0.05 | 0.13 | 0.18 | 0.10 | 0.09 | 0.06 | 0.45 | 0.36 | 0.49 | 0.35 | 0.86 | 0.66 | 1.24 | 1.75 | 0.04 | 0.66 | 0.31 | 1.28 | 0.10 | 0.14 | 0.18 | error | 0.20 | 0.34 | 12.42 | error | error | 4.02 | not run | 0.43 | not run | error | WRONG | not run | error | error | error |
| ACP_SB | 54,944 | not run | 0.02 | 0.05 | 0.04 | 0.05 | 0.05 | 0.05 | 0.05 | 0.22 | 0.33 | 0.47 | 0.17 | 0.14 | 0.34 | 0.81 | 0.44 | 0.08 | 0.13 | 0.15 | 0.07 | 0.13 | 0.05 | 0.07 | 0.01 | 0.07 | 0.03 | 6.85 | 0.09 | 0.10 | 2.39 | not run | error | not run | 0.27 | 2.34 | not run | error | **0.01** | error |
| EWD998PCal | 321,370 | not run | **0.21** | 1.25 | 0.75 | 0.79 | 1.41 | 1.35 | 4.78 | 2.63 | 1.67 | 2.37 | 5.79 | 5.07 | 25.35 | 7.75 | 32.70 | error | 2.82 | 19.78 | WRONG | 7.11 | 2.59 | 9.81 | error | error | error | timeout | error | error | error | not run | error | not run | error | 12.60 | not run | error | error | error |
| CoffeeCan1000 | 501,500 | not run | **0.12** | 1.14 | 0.94 | 1.56 | 1.00 | 1.07 | 2.12 | 7.06 | 4.36 | 4.23 | 2.98 | 5.40 | 7.42 | 14.10 | 80.88 | 1.82 | 6.05 | 3.27 | 12.78 | 4.14 | 2.64 | 3.11 | 1.83 | 1.28 | 4.97 | 207 | 2.30 | 2.14 | error | not run | error | not run | error | 9.06 | not run | error | error | error |
| FastPaxos | 25,617 | not run | **0.14** | 0.32 | 0.82 | 0.70 | 0.38 | 0.41 | 0.53 | 1.63 | 1.33 | 1.49 | 2.57 | 3.83 | 15.31 | 6.98 | 9.16 | 2.72 | 2.60 | 2.19 | 1.18 | error | 13.64 | 14.32 | 0.28 | 1.17 | 0.43 | 62.39 | 5.16 | 5.14 | 223 | not run | WRONG | not run | error | 85.33 | not run | error | 1.13 | error |
| MultiPaxosSmall | 343,796 | not run | 0.41 | 0.52 | 0.71 | 0.47 | 0.98 | 0.97 | 1.88 | 2.71 | 1.59 | 1.89 | 3.38 | 4.63 | 9.74 | 4.85 | 12.41 | 2.49 | 1.74 | 21.51 | 3.22 | 2.74 | 2.07 | 2.66 | **0.13** | 3.34 | error | timeout | 3.27 | 3.22 | 130 | not run | 13.64 | not run | error | timeout | not run | error | error | error |
| DieHard | invariant | not run | 0.01 | 0.00 | 0.02 | error | 0.00 | 0.01 | 0.00 | 0.00 | 0.24 | 0.33 | 0.03 | 0.04 | 0.01 | 0.39 | 0.08 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.09 | 0.02 | 0.02 | 0.01 | not run | 0.01 | not run | 0.00 | 1.32 | not run | **0.00** | 0.00 | error |
| SlidingPuzzles | invariant | not run | **0.06** | 0.16 | 0.19 | error | 0.22 | 0.21 | 0.25 | 1.09 | 0.77 | 0.80 | 0.39 | 0.53 | 2.79 | 0.82 | 1.16 | 0.30 | 0.29 | 0.77 | 0.29 | 0.30 | 0.18 | 0.33 | error | 0.19 | 0.21 | 40.65 | 0.63 | 0.64 | 5.97 | not run | 0.48 | not run | error | 25.41 | not run | error | error | error |
| CheckpointFailure | invariant | not run | 0.13 | 0.41 | 0.23 | error | 0.40 | 0.43 | 1.20 | 7.06 | 1.10 | 1.34 | 2.33 | 8.08 | 35.29 | 7.51 | 9.53 | 1.61 | 0.94 | error | 1.11 | error | 0.88 | 1.21 | **0.12** | 0.66 | 1.14 | 183 | 2.10 | 2.07 | 59.62 | not run | 10.20 | not run | error | error | not run | error | error | error |
| Deadlock | deadlock | not run | 0.01 | 0.00 | 0.02 | error | 0.00 | 0.00 | 0.00 | 0.00 | 0.19 | 0.30 | 0.03 | 0.03 | 0.01 | 0.31 | 0.07 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.00 | 0.01 | 0.00 | 0.00 | 0.08 | 0.02 | 0.02 | 0.01 | not run | 0.00 | not run | 0.00 | 1.34 | not run | **0.00** | 0.00 | error |
| ReplicatedLogLive | liveness | not run | 0.01 | 0.01 | 0.06 | 0.04 | 0.01 | 0.02 | **0.01** | 0.01 | 0.26 | 0.37 | 0.03 | 0.13 | 0.06 | 0.45 | 0.13 | 0.01 | error | 0.68 | WRONG | 0.01 | error | error | error | error | error | 0.29 | error | error | error | not run | 0.01 | not run | error | timeout | not run | error | error | error |
| PaxosCommit | 1,321,761 | not run | **0.29** | 2.12 | 0.99 | 4.60 | 3.91 | 3.47 | 4.70 | 11.04 | 4.17 | 6.11 | 10.42 | 17.39 | 64.99 | 28.09 | 65.28 | 10.96 | 13.32 | 1.28 | 10.05 | 5.73 | 6.29 | 14.01 | 1.76 | 10.56 | 15.05 | timeout | 5.85 | 19.50 | timeout | not run | 28.44 | not run | 1.94 | 188 | not run | 0.38 | error | error |
| Philosophers7 | 14,267,241 | not run | **0.51** | 4.12 | 4.57 | 8.26 | 9.83 | 8.67 | 7.31 | 27.71 | 7.05 | 6.80 | 30.25 | 39.30 | 102 | 57.97 | 235 | 1.26 | 26.80 | 3.42 | 34.22 | 10.69 | 11.37 | 33.25 | 3.14 | 23.38 | 8.89 | timeout | 7.23 | 28.08 | 33.64 | not run | 41.91 | not run | 4.56 | 466 | not run | 1.79 | 8.99 | error |

## Wall time in seconds, 8 workers

Median. The fastest correct checker of each row is in bold. For this choice, the times of a later run are scaled by the speed of TLC on its VMs. The table shows the measured times.

| Model | Distinct states | blood-tla | sTLA+ | tiger-tla | tlx | tla-next | Manyan | Manyan (JIT) | everystate | tlc-rs (taehoon1lee/tla-rs) | tla-ts (Node) | tla-ts (Bun) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | dive | WarpSpec | IronTLA | tlz | tla-mc (compiled) | tla-mc | tlac | SpectreTLC | diodor | tlago | tlc-rs (JIT) | tlc-rs | tla-lean | moon-tla | goat | seirei-tla | tla-blood (jidohyun) | TLA++ | tla-rs | tla-blood (jidohyun, compiled) | Zorn | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 58 | not run | 0.01 | 0.00 | 0.02 | 0.03 | 0.01 | 0.01 | 0.01 | 0.01 | 0.22 | 0.31 | 0.03 | 0.05 | 0.02 | 0.42 | 0.10 | 0.01 | 0.02 | 0.02 | 0.01 | 0.01 | 0.02 | 0.01 | 0.01 | 0.01 | 0.01 | 0.18 | 0.04 | 0.02 | 0.01 | not run | 1.50 | not run | error | 1.28 | not run | error | **0.00** | error |
| Queue | 44,044 | not run | 0.03 | 0.03 | 0.04 | 0.03 | 0.02 | 0.02 | 0.02 | 0.06 | 0.31 | 0.39 | 0.09 | 0.05 | 0.07 | 0.57 | 0.44 | 0.01 | 0.05 | 0.13 | 0.02 | 0.03 | 0.03 | 0.02 | 0.01 | 0.02 | 0.02 | 1.07 | 0.05 | 0.04 | 0.03 | not run | 0.04 | not run | 0.01 | 1.35 | not run | **0.01** | error | error |
| GameOfLife | 65,536 | not run | 0.03 | 0.44 | 0.16 | 0.21 | 0.43 | 0.44 | 0.21 | 4.70 | 0.44 | 0.73 | 1.19 | 1.84 | 4.53 | 1.98 | 6.35 | 0.01 | 0.96 | 1.07 | 8.27 | 0.92 | 2.19 | 4.41 | 0.08 | 1.13 | 0.52 | 109 | 2.29 | 2.30 | 164 | not run | 5.96 | not run | 0.03 | 12.03 | not run | **0.01** | error | error |
| Sailfish | 109,604 | not run | **0.13** | 0.40 | 3.60 | 0.53 | 1.23 | 1.39 | 2.48 | 2.16 | 3.50 | 3.69 | 3.36 | 5.14 | 8.59 | 4.77 | 20.63 | 3.32 | 2.96 | 14.70 | 2.60 | error | error | error | 1.27 | 1.78 | 0.84 | timeout | 3.78 | 3.78 | timeout | not run | error | not run | error | WRONG | not run | error | error | error |
| Philosophers | 128,889 | not run | 0.03 | 0.07 | 0.05 | 0.06 | 0.05 | 0.05 | 0.06 | 0.29 | 0.35 | 0.52 | 0.25 | 0.18 | 0.44 | 0.99 | 0.76 | 0.01 | 0.15 | 0.17 | 0.16 | 0.13 | 0.08 | 0.14 | 0.01 | 0.11 | 0.03 | 14.56 | 0.05 | 0.34 | 0.14 | not run | 0.21 | not run | 0.03 | 2.29 | not run | **0.01** | 0.06 | error |
| SlushSmall | 274,678 | not run | **0.06** | 0.50 | 0.10 | 0.18 | 0.18 | 0.19 | 0.28 | 0.60 | 0.80 | 1.00 | 0.64 | 0.67 | 1.77 | 2.53 | 2.89 | 0.47 | 0.68 | 0.27 | 0.40 | 0.42 | 0.25 | 0.81 | 0.08 | 0.35 | 0.85 | timeout | 0.63 | 0.53 | 45.02 | not run | 0.82 | not run | 1.33 | error | not run | error | error | error |
| Commit | 282,251 | not run | 0.04 | 0.11 | 0.06 | 0.11 | 0.21 | 0.21 | 0.12 | 0.80 | 0.37 | 0.52 | 0.91 | 0.58 | 1.56 | 1.85 | 1.99 | **0.02** | 0.47 | 0.21 | 0.34 | 0.12 | 0.16 | 0.47 | 0.02 | 0.38 | 0.05 | 56.65 | 0.13 | 0.47 | 0.31 | not run | 0.87 | not run | 0.05 | 7.43 | not run | 0.02 | 0.07 | error |
| MCbtree | 374,727 | not run | **0.10** | 0.30 | 1.11 | 0.25 | 0.59 | 0.64 | 0.28 | 1.05 | 1.97 | 2.78 | 2.44 | 1.97 | 5.32 | 5.62 | 11.19 | 0.87 | 0.87 | 3.37 | 1.47 | 1.20 | 0.33 | 0.69 | 0.11 | error | 0.84 | 233 | error | error | 83.09 | not run | error | not run | 4.26 | WRONG | not run | error | error | error |
| NanoMedium | 530,587 | not run | **0.13** | 0.76 | 0.28 | 0.41 | 0.75 | 0.81 | 1.41 | 2.14 | 1.72 | 2.87 | 2.21 | 2.74 | 4.83 | 3.88 | 13.45 | 1.76 | 1.43 | 9.08 | 16.98 | 1.35 | error | error | 0.67 | 1.14 | 6.24 | error | 2.63 | 2.61 | error | not run | error | not run | error | WRONG | not run | error | error | error |
| MCBakery | 655,200 | not run | **0.06** | 7.16 | 0.31 | 0.47 | 0.37 | 0.40 | 0.64 | 2.36 | 1.69 | 1.61 | 3.07 | 3.39 | 8.90 | 4.77 | 10.05 | 2.76 | 1.37 | 9.21 | 4.91 | 0.82 | 2.10 | 6.42 | 0.15 | 4.13 | error | 124 | error | error | 51.78 | not run | error | not run | 0.80 | 22.03 | not run | 0.14 | error | error |
| MCLamportMutex | 724,274 | not run | 0.09 | 0.48 | 0.15 | 0.69 | 0.48 | 0.49 | 0.55 | 0.94 | 0.90 | 1.31 | 1.15 | 1.40 | 3.68 | 3.25 | 11.17 | 0.86 | 1.63 | 0.43 | 1.65 | 0.64 | 0.54 | 1.49 | 0.07 | 1.43 | 0.20 | timeout | 1.28 | 1.24 | 59.98 | not run | 2.05 | not run | 0.35 | error | not run | **0.09** | error | error |
| BinarySearch | 27,953 | not run | **0.03** | 0.15 | 0.15 | 0.36 | 0.32 | 0.30 | 1.36 | 0.57 | 0.73 | 0.70 | 0.75 | 0.31 | 1.47 | 1.60 | 12.83 | 0.66 | 0.52 | 2.15 | timeout | 0.44 | 4.98 | 0.60 | 0.14 | timeout | error | 25.78 | error | error | timeout | not run | error | not run | error | 4.36 | not run | error | error | error |
| TokenRing | 46,656 | not run | **0.03** | 0.04 | 0.10 | 0.21 | 0.09 | 0.10 | 0.06 | 0.44 | 0.33 | 0.47 | 0.33 | 0.84 | 0.69 | 1.60 | 1.39 | 0.05 | 0.77 | 0.31 | 1.27 | 0.10 | 0.12 | 0.14 | error | 0.15 | 0.25 | 13.77 | error | error | 4.10 | not run | 0.34 | not run | error | WRONG | not run | error | error | error |
| ACP_SB | 54,944 | not run | 0.02 | 0.05 | 0.04 | 0.04 | 0.04 | 0.04 | 0.04 | 0.22 | 0.35 | 0.48 | 0.15 | 0.11 | 0.25 | 0.81 | 0.33 | 0.06 | 0.09 | 0.16 | 0.05 | 0.12 | 0.03 | 0.05 | 0.01 | 0.05 | 0.02 | 6.38 | 0.08 | 0.07 | 2.43 | not run | error | not run | 0.22 | 1.34 | not run | error | **0.01** | error |
| EWD998PCal | 321,370 | not run | **0.14** | 0.75 | 0.55 | 0.57 | 0.76 | 0.84 | 2.63 | 1.71 | 1.98 | 2.95 | 3.49 | 2.70 | 41.34 | 5.28 | 23.60 | error | 1.71 | 12.16 | WRONG | 5.52 | 1.38 | 5.96 | error | error | error | timeout | error | error | error | not run | error | not run | error | 7.55 | not run | error | error | error |
| CoffeeCan1000 | 501,500 | not run | **0.13** | 0.92 | 0.81 | 1.49 | 1.16 | 1.20 | 2.54 | 7.19 | 3.68 | 3.43 | 2.94 | 5.17 | 7.47 | 8.31 | 40.66 | 1.61 | 6.11 | 3.24 | 11.85 | 3.28 | 2.43 | 2.83 | 1.70 | 0.94 | 3.17 | 214 | 1.82 | 1.72 | error | not run | error | not run | error | 8.00 | not run | error | error | error |
| FastPaxos | 25,617 | not run | 0.17 | 0.20 | 0.71 | 0.47 | 0.28 | 0.28 | 0.33 | 1.01 | 1.35 | 2.21 | 1.92 | 2.52 | 10.41 | 4.08 | 6.74 | 1.56 | 1.57 | 2.13 | 0.85 | error | 7.35 | 7.65 | **0.18** | 0.73 | 0.37 | 55.55 | 2.66 | 2.74 | 225 | not run | WRONG | not run | error | 48.70 | not run | error | 0.77 | error |
| MultiPaxosSmall | 343,796 | not run | 0.26 | 0.36 | 0.58 | 0.34 | 0.54 | 0.55 | 1.09 | 1.82 | 2.28 | 2.31 | 2.16 | 2.70 | 6.26 | 3.55 | 9.06 | 1.42 | 1.07 | 20.49 | 1.70 | 1.58 | 1.10 | 1.39 | **0.08** | 1.88 | error | timeout | 1.79 | 1.64 | 131 | not run | 9.72 | not run | error | WRONG | not run | error | error | error |
| DieHard | invariant | not run | 0.01 | 0.00 | 0.02 | error | 0.00 | 0.01 | 0.00 | 0.00 | 0.22 | 0.34 | 0.03 | 0.06 | 0.01 | 0.40 | 0.09 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.01 | 0.01 | 0.00 | 0.00 | 0.09 | 0.02 | 0.02 | 0.01 | not run | 0.01 | not run | 0.00 | 1.40 | not run | **0.00** | 0.00 | error |
| SlidingPuzzles | invariant | not run | **0.05** | 0.11 | 0.10 | error | 0.19 | 0.19 | 0.18 | 0.89 | 0.74 | 0.90 | 0.31 | 0.34 | 2.55 | 0.86 | 0.78 | 0.22 | 0.19 | 0.59 | 0.19 | 0.23 | 0.11 | 0.16 | error | 0.15 | 0.14 | 43.91 | 0.36 | 0.35 | 5.74 | not run | 0.34 | not run | error | 23.12 | not run | error | error | error |
| CheckpointFailure | invariant | not run | 0.10 | 0.14 | 0.19 | error | 0.30 | 0.32 | 0.78 | 6.70 | 1.44 | 1.49 | 1.72 | 5.28 | 31.23 | 3.97 | 6.38 | 0.98 | 0.68 | error | 0.66 | error | 0.57 | 0.78 | **0.07** | 0.45 | 0.90 | 238 | 1.15 | 1.12 | 61.24 | not run | 7.17 | not run | error | error | not run | error | error | error |
| Deadlock | deadlock | not run | 0.01 | 0.00 | 0.02 | error | 0.00 | 0.00 | 0.00 | 0.00 | 0.20 | 0.31 | 0.03 | 0.03 | 0.01 | 0.32 | 0.07 | 0.01 | 0.01 | 0.01 | 0.00 | 0.01 | 0.01 | 0.00 | 0.01 | 0.00 | 0.00 | 0.08 | 0.02 | 0.02 | 0.01 | not run | 0.00 | not run | 0.00 | 1.30 | not run | **0.00** | 0.00 | error |
| ReplicatedLogLive | liveness | not run | 0.01 | 0.01 | 0.06 | 0.04 | 0.01 | 0.02 | **0.01** | 0.01 | 0.24 | 0.38 | 0.03 | 0.12 | 0.06 | 0.46 | 0.13 | 0.01 | error | 0.68 | WRONG | 0.01 | error | error | error | error | error | 0.30 | error | error | error | not run | 0.01 | not run | error | timeout | not run | error | error | error |
| PaxosCommit | 1,321,761 | not run | **0.19** | 1.11 | 0.64 | 2.90 | 2.14 | 2.14 | 3.12 | 8.13 | 3.31 | 6.36 | 5.98 | 9.87 | 39.83 | 16.93 | 46.69 | 6.46 | 9.75 | 0.56 | 5.50 | 4.47 | 3.72 | 7.79 | 0.97 | 6.59 | 9.94 | timeout | 3.14 | 9.65 | timeout | not run | 14.81 | not run | 1.27 | 96.60 | not run | 0.25 | error | error |
| Philosophers7 | 14,267,241 | not run | **0.31** | 2.79 | 2.46 | 4.84 | 5.80 | 5.26 | 4.24 | 15.94 | 7.51 | 6.88 | 19.48 | 20.99 | 59.50 | 50.14 | 197 | 0.86 | 20.81 | 2.13 | 17.60 | 11.28 | 6.51 | 22.48 | 1.77 | 13.75 | 5.77 | timeout | 3.97 | 70.15 | 23.73 | not run | 24.81 | not run | 2.70 | 261 | not run | 1.14 | 4.99 | error |

## Peak memory in MB, 1 worker

| Model | blood-tla | sTLA+ | tiger-tla | tlx | tla-next | Manyan | Manyan (JIT) | everystate | tlc-rs (taehoon1lee/tla-rs) | tla-ts (Node) | tla-ts (Bun) | Statehound | Stateright-TLA | tla-rs (bbcvc) | TLC | tlc-static | fasttlc | dive | WarpSpec | IronTLA | tlz | tla-mc (compiled) | tla-mc | tlac | SpectreTLC | diodor | tlago | tlc-rs (JIT) | tlc-rs | tla-lean | moon-tla | goat | seirei-tla | tla-blood (jidohyun) | TLA++ | tla-rs | tla-blood (jidohyun, compiled) | Zorn | AemiFormal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| DiningPhilosophers | 5 | 25 | 8 | 85 | 24 | 5 | 8 | 12 | 6 | 105 | 126 | 14 | 13 | 11 | 142 | 202 | 23 | 25 | 21 | 8 | 12 | 37 | 35 | 22 | 4 | 12 | 76 | 22 | 16 | 15 | 4 | 144 | - | - | 1,726 | 5 | - | 5 | - |
| Queue | 5 | 30 | 11 | 70 | 20 | 8 | 8 | 16 | 13 | 118 | 142 | 22 | 25 | 17 | 174 | 295 | 14 | 20 | 126 | 8 | 9 | 44 | 42 | 16 | 12 | 15 | 290 | 19 | 17 | 21 | 12 | 19 | 301 | 7 | 1,739 | 40 | 5 | - | - |
| GameOfLife | 10 | 38 | 43 | 104 | 57 | 47 | 47 | 43 | 56 | 114 | 152 | 53 | 93 | 4,332 | 1,492 | 316 | 12 | 47 | 186 | 50 | 266 | 96 | 94 | 9 | 50 | 58 | 419 | 31 | 30 | 75 | 59 | 74 | 372 | 16 | 1,959 | - | 7 | - | - |
| Sailfish | 31 | 122 | 51 | 138 | 138 | 196 | 196 | 82 | 138 | 191 | 254 | 173 | 107 | 95 | 1,580 | 397 | 98 | 68 | 153 | 98 | - | - | - | 34 | 92 | 111 | - | 42 | 41 | - | - | - | 428 | - | - | - | - | - | - |
| Philosophers | 10 | 37 | 17 | 71 | 27 | 9 | 9 | 18 | 17 | 110 | 130 | 53 | 27 | 19 | 440 | 337 | 16 | 24 | 121 | 31 | 229 | 54 | 56 | 18 | 14 | 20 | 411 | 31 | 25 | 30 | 20 | 47 | 305 | 10 | 1,744 | 134 | 8 | 31 | - |
| SlushSmall | 32 | 62 | 27 | 122 | 38 | 24 | 24 | 32 | 40 | 149 | 210 | 173 | 48 | 37 | 1,346 | 384 | 75 | 30 | 124 | 91 | 261 | 69 | 62 | 27 | 34 | 38 | 1,073 | 52 | 32 | 142 | 43 | 122 | 349 | 173 | - | 421 | - | - | - |
| Commit | 28 | 54 | 28 | 83 | 32 | 21 | 21 | 34 | 47 | 117 | 135 | 133 | 68 | 47 | 1,253 | 463 | 21 | 28 | 121 | 74 | 226 | 73 | 61 | 25 | 41 | 36 | 768 | 38 | 30 | 28 | 46 | 97 | 377 | 22 | 1,791 | 237 | 21 | 15 | - |
| MCbtree | 47 | 92 | 37 | 267 | 52 | 36 | 36 | 37 | 66 | 211 | 266 | 203 | 77 | 52 | 1,571 | 566 | 71 | 32 | 459 | 108 | 33 | 105 | 99 | 28 | - | 53 | 1,303 | - | - | 174 | - | - | 457 | 1,431 | - | - | - | - | - |
| NanoMedium | 91 | 141 | 59 | 204 | 159 | 126 | 127 | 163 | 242 | 219 | 270 | 648 | 256 | 256 | 1,615 | 563 | 263 | 158 | 715 | 208 | 292 | - | - | 45 | 238 | 2,157 | - | 48 | 48 | - | - | - | - | - | - | - | - | - | - |
| MCBakery | 32 | 62 | 917 | 146 | 57 | 261 | 261 | 60 | 302 | 160 | 213 | 306 | 473 | 213 | 1,588 | 604 | 124 | 38 | 1,974 | 1,632 | 248 | 253 | 253 | 41 | 223 | - | 1,102 | - | - | 436 | 195 | - | 1,682 | 153 | 3,790 | - | 119 | - | - |
| MCLamportMutex | 36 | 66 | 49 | 128 | 129 | 320 | 320 | 72 | 108 | 165 | 231 | 559 | 102 | 84 | 1,620 | 737 | 167 | 87 | 121 | 311 | 267 | 79 | 77 | 39 | 107 | 77 | 3,693 | 43 | 41 | 492 | 99 | 274 | 388 | 67 | - | 1,179 | 60 | - | - |
| BinarySearch | 10 | 45 | 94 | 118 | 82 | 157 | 157 | 125 | 129 | 377 | 411 | 129 | 60 | 152 | 679 | 396 | 142 | 131 | 428 | - | 217 | 1,032 | 195 | 83 | - | - | 566 | - | - | - | - | - | - | - | 2,293 | - | - | - | - |
| TokenRing | 8 | 35 | 16 | 79 | 43 | 33 | 33 | 29 | 74 | 124 | 165 | 49 | 225 | 34 | 451 | 364 | 33 | 44 | 140 | 27 | 71 | 67 | 67 | - | 29 | 98 | 324 | - | - | 95 | 32 | 70 | - | - | - | 101 | - | - | - |
| ACP_SB | 6 | 30 | 14 | 98 | 23 | 10 | 10 | 16 | 13 | 120 | 171 | 34 | 23 | 17 | 285 | 301 | 27 | 31 | 124 | 15 | 74 | 50 | 48 | 17 | 11 | 16 | 336 | 38 | 29 | 32 | 14 | - | 311 | 87 | 1,731 | 58 | - | 6 | - |
| EWD998PCal | 55 | 77 | 32 | 148 | 149 | 162 | 164 | 57 | 48 | 174 | 216 | 211 | 119 | 53 | 1,791 | 664 | - | 32 | 639 | - | 269 | 50 | 51 | - | - | - | - | - | - | - | - | - | 330 | - | 1,875 | - | - | - | - |
| CoffeeCan1000 | 48 | 105 | 78 | 153 | 324 | 257 | 257 | 195 | 1,143 | 385 | 579 | 409 | 1,255 | 308 | 1,861 | 1,054 | 376 | 238 | 344 | 627 | 1,284 | 222 | 224 | 107 | 290 | 741 | 1,507 | 135 | 135 | - | - | - | - | - | 4,498 | - | - | - | - |
| FastPaxos | 56 | 135 | 14 | 119 | 94 | 45 | 45 | 22 | 30 | 138 | 193 | 246 | 22 | 18 | 1,497 | 385 | 249 | 28 | 355 | 71 | - | 58 | 52 | 37 | 16 | 41 | 313 | 22 | 22 | 71 | - | - | - | - | - | - | - | 24 | - |
| MultiPaxosSmall | 104 | 250 | 47 | 208 | 60 | 169 | 169 | 100 | 102 | 234 | 262 | 402 | 118 | 106 | 1,603 | 697 | 325 | 67 | 461 | 182 | 64 | 179 | 148 | 33 | 131 | - | 2,052 | 48 | 44 | 1,050 | - | 483 | - | - | - | - | - | - | - |
| DieHard | 4 | 23 | 8 | 65 | 18 | 4 | 8 | 12 | 5 | 104 | 119 | 11 | 12 | 10 | 119 | 186 | 21 | 18 | 22 | 8 | 10 | 25 | 25 | 13 | 4 | 11 | 47 | 19 | 14 | 15 | 4 | 7 | 6 | 4 | 1,726 | 4 | 3 | 5 | - |
| SlidingPuzzles | 9 | 53 | 13 | 73 | 41 | 60 | 60 | 15 | 8 | 130 | 171 | 30 | 14 | 11 | 415 | 358 | 31 | 24 | 2,364 | 9 | 243 | 44 | 48 | - | 6 | 28 | 262 | 18 | 17 | 29 | 7 | 21 | 118 | - | 1,741 | 30 | - | - | - |
| CheckpointFailure | 37 | 131 | 22 | 158 | 30 | 13 | 13 | 45 | 42 | 169 | 214 | 55 | 99 | 56 | 1,572 | 486 | 52 | 26 | - | 44 | - | 51 | 50 | 17 | 55 | 50 | 546 | 33 | 33 | 229 | 34 | 66 | - | - | - | - | - | - | - |
| Deadlock | 4 | 23 | 8 | 66 | 18 | 4 | 8 | 12 | 5 | 104 | 121 | 11 | 13 | 10 | 120 | 186 | 21 | 20 | 21 | 8 | 10 | 37 | 37 | 13 | 4 | 11 | 47 | 19 | 14 | 17 | 4 | 7 | 6 | 4 | 1,726 | 5 | 3 | 5 | - |
| ReplicatedLogLive | 5 | 31 | 9 | 97 | 25 | 7 | 8 | 14 | 7 | 122 | 155 | 16 | 17 | 14 | 184 | 241 | 23 | - | 50 | 8 | 11 | - | - | - | - | - | 104 | - | - | - | 5 | 10 | - | - | - | - | - | - | - |
| PaxosCommit | 119 | 254 | 101 | 209 | 263 | 239 | 239 | 306 | 488 | 241 | 310 | 1,234 | 430 | 378 | 1,957 | 978 | 651 | 261 | 131 | 591 | 336 | 289 | 270 | 154 | 372 | 536 | - | 142 | 70 | - | 390 | 1,142 | - | 81 | - | - | 70 | - | - |
| Philosophers7 | 444 | 532 | 794 | 839 | 387 | 553 | 553 | 463 | 1,302 | 404 | 528 | 5,349 | 1,440 | 950 | 2,106 | 3,106 | 444 | 322 | 446 | 3,731 | 316 | 677 | 671 | 597 | 873 | 701 | - | 719 | 528 | 687 | 1,743 | 4,389 | 549 | 633 | - | - | 689 | 2,183 | - |

## Scaling from 1 to 8 workers

Time with 1 worker over time with 8 workers, on models of at least 250,000 distinct states that the checker answers correctly with both. 8.0x would be perfect scaling.

| Checker | Geometric mean | Lowest | Highest | Models |
|---|---:|---:|---:|---:|
| sTLA+ | 1.8x | 0.8x | 5.3x | 11 |
| tiger-tla | 2.7x | 1.0x | 6.4x | 11 |
| tlx | 3.5x | 1.6x | 5.8x | 11 |
| tla-next | 3.2x | 1.5x | 5.3x | 11 |
| Manyan | 4.1x | 1.6x | 6.1x | 11 |
| Manyan (JIT) | 4.0x | 1.7x | 6.0x | 11 |
| everystate | 3.5x | 0.9x | 7.0x | 11 |
| tlc-rs (taehoon1lee/tla-rs) | 3.2x | 0.9x | 6.3x | 11 |
| tla-ts (Node) | 1.7x | 1.0x | 3.9x | 11 |
| tla-ts (Bun) | 1.4x | 0.8x | 2.3x | 11 |
| Statehound | 3.7x | 1.1x | 6.8x | 11 |
| Stateright-TLA | 4.8x | 1.1x | 7.3x | 11 |
| tla-rs (bbcvc) | 3.1x | 1.0x | 5.9x | 11 |
| TLC | 3.4x | 1.5x | 6.0x | 11 |
| tlc-static | 3.3x | 1.6x | 4.8x | 11 |
| fasttlc | 3.9x | 1.6x | 7.3x | 10 |
| dive | 3.2x | 1.0x | 5.3x | 11 |
| WarpSpec | 1.9x | 1.1x | 9.0x | 11 |
| IronTLA | 4.9x | 1.3x | 7.6x | 10 |
| tlz | 3.3x | 1.0x | 6.2x | 11 |
| tla-mc (compiled) | 4.6x | 1.3x | 7.6x | 10 |
| tla-mc | 4.2x | 1.3x | 7.1x | 10 |
| tlac | 4.2x | 1.5x | 6.9x | 10 |
| SpectreTLC | 4.4x | 1.2x | 6.7x | 9 |
| diodor | 3.0x | 1.9x | 4.6x | 8 |
| tlago | 1.0x | 0.9x | 1.1x | 4 |
| tlc-rs (JIT) | 6.0x | 3.1x | 7.9x | 8 |
| tlc-rs | 5.4x | 1.4x | 8.1x | 8 |
| tla-lean | 1.1x | 1.0x | 1.2x | 7 |
| goat | 4.3x | 3.7x | 5.3x | 6 |
| tla-blood (jidohyun) | 3.9x | 1.4x | 7.6x | 7 |
| TLA++ | 4.1x | 1.9x | 6.3x | 4 |
| tla-blood (jidohyun, compiled) | 3.0x | 2.0x | 3.7x | 5 |
| Zorn | 6.4x | 5.5x | 7.4x | 2 |

## Build time of checkers that compile each model

These checkers build a program for the model before they check it. The tables above time the check alone. This table adds the build, in seconds, median per model.

| Checker | Model | Build | Check | Build and check |
|---|---|---:|---:|---:|
| tla-mc (compiled) | DiningPhilosophers | 9.08 | 0.01 | 9.09 |
| tla-mc (compiled) | Queue | 8.04 | 0.07 | 8.11 |
| tla-mc (compiled) | GameOfLife | 10.82 | 14.98 | 25.80 |
| tla-mc (compiled) | Sailfish | 0.01 | - | - |
| tla-mc (compiled) | Philosophers | 8.79 | 0.31 | 9.11 |
| tla-mc (compiled) | SlushSmall | 9.65 | 1.14 | 10.79 |
| tla-mc (compiled) | Commit | 8.66 | 0.77 | 9.43 |
| tla-mc (compiled) | MCbtree | 11.11 | 1.76 | 12.87 |
| tla-mc (compiled) | NanoMedium | 0.06 | - | - |
| tla-mc (compiled) | MCBakery | 10.68 | 2.77 | 13.45 |
| tla-mc (compiled) | MCLamportMutex | 8.10 | 3.92 | 12.02 |
| tla-mc (compiled) | BinarySearch | 8.36 | 1.18 | 9.54 |
| tla-mc (compiled) | TokenRing | 9.04 | 0.32 | 9.36 |
| tla-mc (compiled) | ACP_SB | 9.48 | 0.12 | 9.59 |
| tla-mc (compiled) | EWD998PCal | 11.18 | 10.50 | 21.68 |
| tla-mc (compiled) | CoffeeCan1000 | 10.55 | 3.45 | 14.01 |
| tla-mc (compiled) | FastPaxos | 12.90 | 52.19 | 65.09 |
| tla-mc (compiled) | MultiPaxosSmall | 11.57 | 7.54 | 19.11 |
| tla-mc (compiled) | DieHard | 8.51 | 0.01 | 8.51 |
| tla-mc (compiled) | SlidingPuzzles | 9.13 | 0.45 | 9.58 |
| tla-mc (compiled) | CheckpointFailure | 12.54 | 3.16 | 15.70 |
| tla-mc (compiled) | Deadlock | 8.01 | 0.01 | 8.02 |
| tla-mc (compiled) | ReplicatedLogLive | 0.02 | - | - |
| tla-mc (compiled) | PaxosCommit | 15.51 | 24.52 | 40.03 |
| tla-mc (compiled) | Philosophers7 | 10.28 | 48.18 | 58.46 |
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
| tla-next | DieHard | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/DieHard.w4.r1.log) |
| tla-next | DieHard | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/DieHard.w8.r1.log) |
| tla-next | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/SlidingPuzzles.w4.r1.log) |
| tla-next | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/SlidingPuzzles.w8.r1.log) |
| tla-next | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/CheckpointFailure.w4.r1.log) |
| tla-next | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/CheckpointFailure.w8.r1.log) |
| tla-next | Deadlock | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/Deadlock.w4.r1.log) |
| tla-next | Deadlock | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-next/Deadlock.w8.r1.log) |
| fasttlc | EWD998PCal | 1 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/fasttlc/EWD998PCal.w1.r1.log) |
| fasttlc | EWD998PCal | 4 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/fasttlc/EWD998PCal.w4.r1.log) |
| fasttlc | EWD998PCal | 8 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/fasttlc/EWD998PCal.w8.r1.log) |
| dive | ReplicatedLogLive | 1 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/dive/ReplicatedLogLive.w1.r1.log) |
| dive | ReplicatedLogLive | 4 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/dive/ReplicatedLogLive.w4.r1.log) |
| dive | ReplicatedLogLive | 8 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/dive/ReplicatedLogLive.w8.r1.log) |
| WarpSpec | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/warpspec/CheckpointFailure.w1.r1.log) |
| WarpSpec | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/warpspec/CheckpointFailure.w4.r1.log) |
| WarpSpec | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/warpspec/CheckpointFailure.w8.r1.log) |
| IronTLA | BinarySearch | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/BinarySearch.w1.r1.log) |
| IronTLA | BinarySearch | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/BinarySearch.w4.r1.log) |
| IronTLA | BinarySearch | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/BinarySearch.w8.r1.log) |
| IronTLA | EWD998PCal | 1 | wrong | reported a liveness violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/EWD998PCal.w1.r1.log) |
| IronTLA | EWD998PCal | 4 | wrong | reported a liveness violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/EWD998PCal.w4.r1.log) |
| IronTLA | EWD998PCal | 8 | wrong | reported a liveness violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/EWD998PCal.w8.r1.log) |
| IronTLA | ReplicatedLogLive | 4 | wrong | missed the liveness violation | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/ReplicatedLogLive.w4.r1.log) |
| IronTLA | ReplicatedLogLive | 8 | wrong | missed the liveness violation | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/irontla/ReplicatedLogLive.w8.r1.log) |
| tlz | Sailfish | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/Sailfish.w1.r1.log) |
| tlz | Sailfish | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/Sailfish.w4.r1.log) |
| tlz | Sailfish | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/Sailfish.w8.r1.log) |
| tlz | FastPaxos | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/FastPaxos.w1.r1.log) |
| tlz | FastPaxos | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/FastPaxos.w4.r1.log) |
| tlz | FastPaxos | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/FastPaxos.w8.r1.log) |
| tlz | CheckpointFailure | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/CheckpointFailure.w1.r1.log) |
| tlz | CheckpointFailure | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/CheckpointFailure.w4.r1.log) |
| tlz | CheckpointFailure | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tlz/CheckpointFailure.w8.r1.log) |
| tla-mc (compiled) | Sailfish | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/Sailfish.w1.r1.log.prepare) |
| tla-mc (compiled) | Sailfish | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/Sailfish.w4.r1.log.prepare) |
| tla-mc (compiled) | Sailfish | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/Sailfish.w8.r1.log.prepare) |
| tla-mc (compiled) | NanoMedium | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/NanoMedium.w1.r1.log.prepare) |
| tla-mc (compiled) | NanoMedium | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/NanoMedium.w4.r1.log.prepare) |
| tla-mc (compiled) | NanoMedium | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/NanoMedium.w8.r1.log.prepare) |
| tla-mc (compiled) | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/ReplicatedLogLive.w1.r1.log.prepare) |
| tla-mc (compiled) | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/ReplicatedLogLive.w4.r1.log.prepare) |
| tla-mc (compiled) | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc-compile/ReplicatedLogLive.w8.r1.log.prepare) |
| tla-mc | Sailfish | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/Sailfish.w1.r1.log) |
| tla-mc | Sailfish | 4 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/Sailfish.w4.r1.log) |
| tla-mc | Sailfish | 8 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/Sailfish.w8.r1.log) |
| tla-mc | NanoMedium | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/NanoMedium.w1.r1.log) |
| tla-mc | NanoMedium | 4 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/NanoMedium.w4.r1.log) |
| tla-mc | NanoMedium | 8 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/NanoMedium.w8.r1.log) |
| tla-mc | ReplicatedLogLive | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/ReplicatedLogLive.w1.r1.log) |
| tla-mc | ReplicatedLogLive | 4 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/ReplicatedLogLive.w4.r1.log) |
| tla-mc | ReplicatedLogLive | 8 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-mc/ReplicatedLogLive.w8.r1.log) |
| tlac | TokenRing | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/TokenRing.w1.r1.log.prepare) |
| tlac | TokenRing | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/TokenRing.w4.r1.log.prepare) |
| tlac | TokenRing | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/TokenRing.w8.r1.log.prepare) |
| tlac | EWD998PCal | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/EWD998PCal.w1.r1.log.prepare) |
| tlac | EWD998PCal | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/EWD998PCal.w4.r1.log.prepare) |
| tlac | EWD998PCal | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/EWD998PCal.w8.r1.log.prepare) |
| tlac | SlidingPuzzles | 1 | error | did not finish (exit 6) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/SlidingPuzzles.w1.r1.log) |
| tlac | SlidingPuzzles | 4 | error | did not finish (exit 6) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/SlidingPuzzles.w4.r1.log) |
| tlac | SlidingPuzzles | 8 | error | did not finish (exit 6) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/SlidingPuzzles.w8.r1.log) |
| tlac | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/ReplicatedLogLive.w1.r1.log.prepare) |
| tlac | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/ReplicatedLogLive.w4.r1.log.prepare) |
| tlac | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/tlac/ReplicatedLogLive.w8.r1.log.prepare) |
| SpectreTLC | MCbtree | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/MCbtree.w1.r1.log) |
| SpectreTLC | MCbtree | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/MCbtree.w4.r1.log) |
| SpectreTLC | MCbtree | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/MCbtree.w8.r1.log) |
| SpectreTLC | BinarySearch | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/BinarySearch.w1.r1.log) |
| SpectreTLC | BinarySearch | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/BinarySearch.w4.r1.log) |
| SpectreTLC | BinarySearch | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/BinarySearch.w8.r1.log) |
| SpectreTLC | EWD998PCal | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/EWD998PCal.w1.r1.log) |
| SpectreTLC | EWD998PCal | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/EWD998PCal.w4.r1.log) |
| SpectreTLC | EWD998PCal | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/EWD998PCal.w8.r1.log) |
| SpectreTLC | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/ReplicatedLogLive.w1.r1.log) |
| SpectreTLC | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/ReplicatedLogLive.w4.r1.log) |
| SpectreTLC | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/spectretlc/ReplicatedLogLive.w8.r1.log) |
| diodor | MCBakery | 1 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/MCBakery.w1.r1.log) |
| diodor | MCBakery | 4 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/MCBakery.w4.r1.log) |
| diodor | MCBakery | 8 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/MCBakery.w8.r1.log) |
| diodor | BinarySearch | 1 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/BinarySearch.w1.r1.log) |
| diodor | BinarySearch | 4 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/BinarySearch.w4.r1.log) |
| diodor | BinarySearch | 8 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/BinarySearch.w8.r1.log) |
| diodor | EWD998PCal | 1 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/EWD998PCal.w1.r1.log) |
| diodor | EWD998PCal | 4 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/EWD998PCal.w4.r1.log) |
| diodor | EWD998PCal | 8 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/EWD998PCal.w8.r1.log) |
| diodor | MultiPaxosSmall | 1 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/MultiPaxosSmall.w1.r1.log) |
| diodor | MultiPaxosSmall | 4 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/MultiPaxosSmall.w4.r1.log) |
| diodor | MultiPaxosSmall | 8 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/MultiPaxosSmall.w8.r1.log) |
| diodor | ReplicatedLogLive | 1 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/ReplicatedLogLive.w1.r1.log) |
| diodor | ReplicatedLogLive | 4 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/ReplicatedLogLive.w4.r1.log) |
| diodor | ReplicatedLogLive | 8 | error | did not finish (exit 3) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/diodor/ReplicatedLogLive.w8.r1.log) |
| tlago | Sailfish | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/Sailfish.w1.r1.log) |
| tlago | Sailfish | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/Sailfish.w4.r1.log) |
| tlago | Sailfish | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/Sailfish.w8.r1.log) |
| tlago | SlushSmall | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/SlushSmall.w8.r1.log) |
| tlago | NanoMedium | 1 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/NanoMedium.w1.r1.log) |
| tlago | NanoMedium | 4 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/NanoMedium.w4.r1.log) |
| tlago | NanoMedium | 8 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/NanoMedium.w8.r1.log) |
| tlago | MCLamportMutex | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/MCLamportMutex.w8.r1.log) |
| tlago | EWD998PCal | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/EWD998PCal.w1.r1.log) |
| tlago | EWD998PCal | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/EWD998PCal.w4.r1.log) |
| tlago | EWD998PCal | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/EWD998PCal.w8.r1.log) |
| tlago | MultiPaxosSmall | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/MultiPaxosSmall.w4.r1.log) |
| tlago | MultiPaxosSmall | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/MultiPaxosSmall.w8.r1.log) |
| tlago | PaxosCommit | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/PaxosCommit.w1.r1.log) |
| tlago | PaxosCommit | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/PaxosCommit.w4.r1.log) |
| tlago | PaxosCommit | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/PaxosCommit.w8.r1.log) |
| tlago | Philosophers7 | 1 | timeout | no result in 600 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/Philosophers7.w1.r1.log) |
| tlago | Philosophers7 | 4 | timeout | no result in 600 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/Philosophers7.w4.r1.log) |
| tlago | Philosophers7 | 8 | timeout | no result in 600 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlago/Philosophers7.w8.r1.log) |
| tlc-rs (JIT) | MCbtree | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/MCbtree.w1.r1.log) |
| tlc-rs (JIT) | MCbtree | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/MCbtree.w4.r1.log) |
| tlc-rs (JIT) | MCbtree | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/MCbtree.w8.r1.log) |
| tlc-rs (JIT) | MCBakery | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/MCBakery.w1.r1.log) |
| tlc-rs (JIT) | MCBakery | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/MCBakery.w4.r1.log) |
| tlc-rs (JIT) | MCBakery | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/MCBakery.w8.r1.log) |
| tlc-rs (JIT) | BinarySearch | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/BinarySearch.w1.r1.log) |
| tlc-rs (JIT) | BinarySearch | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/BinarySearch.w4.r1.log) |
| tlc-rs (JIT) | BinarySearch | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/BinarySearch.w8.r1.log) |
| tlc-rs (JIT) | TokenRing | 1 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/TokenRing.w1.r1.log) |
| tlc-rs (JIT) | TokenRing | 4 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/TokenRing.w4.r1.log) |
| tlc-rs (JIT) | TokenRing | 8 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/TokenRing.w8.r1.log) |
| tlc-rs (JIT) | EWD998PCal | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/EWD998PCal.w1.r1.log) |
| tlc-rs (JIT) | EWD998PCal | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/EWD998PCal.w4.r1.log) |
| tlc-rs (JIT) | EWD998PCal | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/EWD998PCal.w8.r1.log) |
| tlc-rs (JIT) | ReplicatedLogLive | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/ReplicatedLogLive.w1.r1.log) |
| tlc-rs (JIT) | ReplicatedLogLive | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/ReplicatedLogLive.w4.r1.log) |
| tlc-rs (JIT) | ReplicatedLogLive | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs-jit/ReplicatedLogLive.w8.r1.log) |
| tlc-rs | MCbtree | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/MCbtree.w1.r1.log) |
| tlc-rs | MCbtree | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/MCbtree.w4.r1.log) |
| tlc-rs | MCbtree | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/MCbtree.w8.r1.log) |
| tlc-rs | MCBakery | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/MCBakery.w1.r1.log) |
| tlc-rs | MCBakery | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/MCBakery.w4.r1.log) |
| tlc-rs | MCBakery | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/MCBakery.w8.r1.log) |
| tlc-rs | BinarySearch | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/BinarySearch.w1.r1.log) |
| tlc-rs | BinarySearch | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/BinarySearch.w4.r1.log) |
| tlc-rs | BinarySearch | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/BinarySearch.w8.r1.log) |
| tlc-rs | TokenRing | 1 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/TokenRing.w1.r1.log) |
| tlc-rs | TokenRing | 4 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/TokenRing.w4.r1.log) |
| tlc-rs | TokenRing | 8 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/TokenRing.w8.r1.log) |
| tlc-rs | EWD998PCal | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/EWD998PCal.w1.r1.log) |
| tlc-rs | EWD998PCal | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/EWD998PCal.w4.r1.log) |
| tlc-rs | EWD998PCal | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/EWD998PCal.w8.r1.log) |
| tlc-rs | ReplicatedLogLive | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/ReplicatedLogLive.w1.r1.log) |
| tlc-rs | ReplicatedLogLive | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/ReplicatedLogLive.w4.r1.log) |
| tlc-rs | ReplicatedLogLive | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlc-rs/ReplicatedLogLive.w8.r1.log) |
| tla-lean | Sailfish | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/Sailfish.w1.r1.log) |
| tla-lean | Sailfish | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/Sailfish.w4.r1.log) |
| tla-lean | Sailfish | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/Sailfish.w8.r1.log) |
| tla-lean | NanoMedium | 1 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/NanoMedium.w1.r1.log) |
| tla-lean | NanoMedium | 4 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/NanoMedium.w4.r1.log) |
| tla-lean | NanoMedium | 8 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/NanoMedium.w8.r1.log) |
| tla-lean | BinarySearch | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/BinarySearch.w1.r1.log) |
| tla-lean | BinarySearch | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/BinarySearch.w4.r1.log) |
| tla-lean | BinarySearch | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/BinarySearch.w8.r1.log) |
| tla-lean | EWD998PCal | 1 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/EWD998PCal.w1.r1.log) |
| tla-lean | EWD998PCal | 4 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/EWD998PCal.w4.r1.log) |
| tla-lean | EWD998PCal | 8 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/EWD998PCal.w8.r1.log) |
| tla-lean | CoffeeCan1000 | 1 | error | did not finish (exit 152) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/CoffeeCan1000.w1.r1.log) |
| tla-lean | CoffeeCan1000 | 4 | error | did not finish (exit 152) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/CoffeeCan1000.w4.r1.log) |
| tla-lean | CoffeeCan1000 | 8 | error | did not finish (exit 152) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/CoffeeCan1000.w8.r1.log) |
| tla-lean | ReplicatedLogLive | 1 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/ReplicatedLogLive.w1.r1.log) |
| tla-lean | ReplicatedLogLive | 4 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/ReplicatedLogLive.w4.r1.log) |
| tla-lean | ReplicatedLogLive | 8 | error | did not finish (exit 75) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/ReplicatedLogLive.w8.r1.log) |
| tla-lean | PaxosCommit | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/PaxosCommit.w1.r2.log) |
| tla-lean | PaxosCommit | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/PaxosCommit.w4.r1.log) |
| tla-lean | PaxosCommit | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-lean/PaxosCommit.w8.r1.log) |
| moon-tla | Sailfish | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/Sailfish.w1.r1.log) |
| moon-tla | MCbtree | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/MCbtree.w1.r1.log) |
| moon-tla | NanoMedium | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/NanoMedium.w1.r1.log) |
| moon-tla | BinarySearch | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/BinarySearch.w1.r1.log) |
| moon-tla | EWD998PCal | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/EWD998PCal.w1.r1.log) |
| moon-tla | CoffeeCan1000 | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/CoffeeCan1000.w1.r1.log) |
| moon-tla | FastPaxos | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/FastPaxos.w1.r1.log) |
| moon-tla | MultiPaxosSmall | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/moon-tla/MultiPaxosSmall.w1.r1.log) |
| goat | Sailfish | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/Sailfish.w1.r1.log) |
| goat | Sailfish | 4 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/Sailfish.w4.r1.log) |
| goat | Sailfish | 8 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/Sailfish.w8.r1.log) |
| goat | MCbtree | 1 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/MCbtree.w1.r1.log) |
| goat | MCbtree | 4 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/MCbtree.w4.r1.log) |
| goat | MCbtree | 8 | error | did not finish (exit 2) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/MCbtree.w8.r1.log) |
| goat | NanoMedium | 1 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/NanoMedium.w1.r1.log) |
| goat | NanoMedium | 4 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/NanoMedium.w4.r1.log) |
| goat | NanoMedium | 8 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/NanoMedium.w8.r1.log) |
| goat | MCBakery | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/MCBakery.w1.r1.log) |
| goat | MCBakery | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/MCBakery.w4.r1.log) |
| goat | MCBakery | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/MCBakery.w8.r1.log) |
| goat | BinarySearch | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/BinarySearch.w1.r1.log) |
| goat | BinarySearch | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/BinarySearch.w4.r1.log) |
| goat | BinarySearch | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/BinarySearch.w8.r1.log) |
| goat | ACP_SB | 1 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/ACP_SB.w1.r1.log) |
| goat | ACP_SB | 4 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/ACP_SB.w4.r1.log) |
| goat | ACP_SB | 8 | error | did not finish (exit 151) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/ACP_SB.w8.r1.log) |
| goat | EWD998PCal | 1 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/EWD998PCal.w1.r1.log) |
| goat | EWD998PCal | 4 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/EWD998PCal.w4.r1.log) |
| goat | EWD998PCal | 8 | error | did not finish (exit 150) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/EWD998PCal.w8.r1.log) |
| goat | CoffeeCan1000 | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/CoffeeCan1000.w1.r1.log) |
| goat | CoffeeCan1000 | 4 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/CoffeeCan1000.w4.r1.log) |
| goat | CoffeeCan1000 | 8 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/CoffeeCan1000.w8.r1.log) |
| goat | FastPaxos | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/FastPaxos.w1.r1.log) |
| goat | FastPaxos | 4 | wrong | distinct states 388059, expected 25617 | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/FastPaxos.w4.r1.log) |
| goat | FastPaxos | 8 | wrong | distinct states 388059, expected 25617 | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/goat/FastPaxos.w8.r1.log) |
| seirei-tla | DiningPhilosophers | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/DiningPhilosophers.w1.r1.log) |
| seirei-tla | NanoMedium | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/NanoMedium.w1.r1.log) |
| seirei-tla | BinarySearch | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/BinarySearch.w1.r1.log) |
| seirei-tla | TokenRing | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/TokenRing.w1.r1.log) |
| seirei-tla | CoffeeCan1000 | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/CoffeeCan1000.w1.r1.log) |
| seirei-tla | FastPaxos | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/FastPaxos.w1.r1.log) |
| seirei-tla | MultiPaxosSmall | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/MultiPaxosSmall.w1.r1.log) |
| seirei-tla | CheckpointFailure | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/CheckpointFailure.w1.r1.log) |
| seirei-tla | ReplicatedLogLive | 1 | error | did not finish (exit 255) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/ReplicatedLogLive.w1.r1.log) |
| seirei-tla | PaxosCommit | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/seirei-tla/PaxosCommit.w1.r1.log) |
| tla-blood (jidohyun) | DiningPhilosophers | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/DiningPhilosophers.w1.r1.log) |
| tla-blood (jidohyun) | DiningPhilosophers | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/DiningPhilosophers.w4.r1.log) |
| tla-blood (jidohyun) | DiningPhilosophers | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/DiningPhilosophers.w8.r1.log) |
| tla-blood (jidohyun) | Sailfish | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/Sailfish.w1.r1.log) |
| tla-blood (jidohyun) | Sailfish | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/Sailfish.w4.r1.log) |
| tla-blood (jidohyun) | Sailfish | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/Sailfish.w8.r1.log) |
| tla-blood (jidohyun) | NanoMedium | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/NanoMedium.w1.r1.log) |
| tla-blood (jidohyun) | NanoMedium | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/NanoMedium.w4.r1.log) |
| tla-blood (jidohyun) | NanoMedium | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/NanoMedium.w8.r1.log) |
| tla-blood (jidohyun) | BinarySearch | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/BinarySearch.w1.r1.log) |
| tla-blood (jidohyun) | BinarySearch | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/BinarySearch.w4.r1.log) |
| tla-blood (jidohyun) | BinarySearch | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/BinarySearch.w8.r1.log) |
| tla-blood (jidohyun) | TokenRing | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/TokenRing.w1.r1.log) |
| tla-blood (jidohyun) | TokenRing | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/TokenRing.w4.r1.log) |
| tla-blood (jidohyun) | TokenRing | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/TokenRing.w8.r1.log) |
| tla-blood (jidohyun) | EWD998PCal | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/EWD998PCal.w1.r1.log) |
| tla-blood (jidohyun) | EWD998PCal | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/EWD998PCal.w4.r1.log) |
| tla-blood (jidohyun) | EWD998PCal | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/EWD998PCal.w8.r1.log) |
| tla-blood (jidohyun) | CoffeeCan1000 | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/CoffeeCan1000.w1.r1.log) |
| tla-blood (jidohyun) | CoffeeCan1000 | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/CoffeeCan1000.w4.r1.log) |
| tla-blood (jidohyun) | CoffeeCan1000 | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/CoffeeCan1000.w8.r1.log) |
| tla-blood (jidohyun) | FastPaxos | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/FastPaxos.w1.r1.log) |
| tla-blood (jidohyun) | FastPaxos | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/FastPaxos.w4.r1.log) |
| tla-blood (jidohyun) | FastPaxos | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/FastPaxos.w8.r1.log) |
| tla-blood (jidohyun) | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/MultiPaxosSmall.w1.r1.log) |
| tla-blood (jidohyun) | MultiPaxosSmall | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/MultiPaxosSmall.w4.r1.log) |
| tla-blood (jidohyun) | MultiPaxosSmall | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/MultiPaxosSmall.w8.r1.log) |
| tla-blood (jidohyun) | SlidingPuzzles | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/SlidingPuzzles.w1.r1.log) |
| tla-blood (jidohyun) | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/SlidingPuzzles.w4.r1.log) |
| tla-blood (jidohyun) | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/SlidingPuzzles.w8.r1.log) |
| tla-blood (jidohyun) | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/CheckpointFailure.w1.r1.log) |
| tla-blood (jidohyun) | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/CheckpointFailure.w4.r1.log) |
| tla-blood (jidohyun) | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/CheckpointFailure.w8.r1.log) |
| tla-blood (jidohyun) | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/ReplicatedLogLive.w1.r1.log) |
| tla-blood (jidohyun) | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/ReplicatedLogLive.w4.r1.log) |
| tla-blood (jidohyun) | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/tla-blood-jidohyun/ReplicatedLogLive.w8.r1.log) |
| TLA++ | Sailfish | 1 | wrong | reported a deadlock violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/Sailfish.w1.r1.log) |
| TLA++ | Sailfish | 4 | wrong | reported a deadlock violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/Sailfish.w4.r1.log) |
| TLA++ | Sailfish | 8 | wrong | reported a deadlock violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/Sailfish.w8.r1.log) |
| TLA++ | SlushSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/SlushSmall.w1.r1.log) |
| TLA++ | SlushSmall | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/SlushSmall.w4.r1.log) |
| TLA++ | SlushSmall | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/SlushSmall.w8.r1.log) |
| TLA++ | MCbtree | 1 | wrong | reported a deadlock violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MCbtree.w1.r1.log) |
| TLA++ | MCbtree | 4 | wrong | reported a deadlock violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MCbtree.w4.r1.log) |
| TLA++ | MCbtree | 8 | wrong | reported a deadlock violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MCbtree.w8.r1.log) |
| TLA++ | NanoMedium | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/NanoMedium.w1.r1.log) |
| TLA++ | NanoMedium | 4 | wrong | distinct states 136539, expected 530587 | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/NanoMedium.w4.r1.log) |
| TLA++ | NanoMedium | 8 | wrong | distinct states 136539, expected 530587 | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/NanoMedium.w8.r1.log) |
| TLA++ | MCLamportMutex | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MCLamportMutex.w1.r1.log) |
| TLA++ | MCLamportMutex | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MCLamportMutex.w4.r1.log) |
| TLA++ | MCLamportMutex | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MCLamportMutex.w8.r1.log) |
| TLA++ | TokenRing | 1 | wrong | reported a liveness violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/TokenRing.w1.r1.log) |
| TLA++ | TokenRing | 4 | wrong | reported a liveness violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/TokenRing.w4.r1.log) |
| TLA++ | TokenRing | 8 | wrong | reported a liveness violation on a correct model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/TokenRing.w8.r1.log) |
| TLA++ | FastPaxos | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/FastPaxos.w1.r1.log) |
| TLA++ | MultiPaxosSmall | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MultiPaxosSmall.w1.r1.log) |
| TLA++ | MultiPaxosSmall | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MultiPaxosSmall.w4.r1.log) |
| TLA++ | MultiPaxosSmall | 8 | wrong | distinct states 2062561, expected 343796 | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/MultiPaxosSmall.w8.r1.log) |
| TLA++ | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/CheckpointFailure.w1.r1.log) |
| TLA++ | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/CheckpointFailure.w4.r1.log) |
| TLA++ | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/CheckpointFailure.w8.r1.log) |
| TLA++ | ReplicatedLogLive | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/ReplicatedLogLive.w1.r1.log) |
| TLA++ | ReplicatedLogLive | 4 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/ReplicatedLogLive.w4.r1.log) |
| TLA++ | ReplicatedLogLive | 8 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/ReplicatedLogLive.w8.r1.log) |
| TLA++ | PaxosCommit | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/PaxosCommit.w1.r1.log) |
| TLA++ | Philosophers7 | 1 | timeout | no result in 600 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tlaplusplus/Philosophers7.w1.r1.log) |
| tla-rs | GameOfLife | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/GameOfLife.w1.r1.log) |
| tla-rs | Sailfish | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/Sailfish.w1.r1.log) |
| tla-rs | MCbtree | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/MCbtree.w1.r1.log) |
| tla-rs | NanoMedium | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/NanoMedium.w1.r1.log) |
| tla-rs | MCBakery | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/MCBakery.w1.r1.log) |
| tla-rs | BinarySearch | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/BinarySearch.w1.r1.log) |
| tla-rs | EWD998PCal | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/EWD998PCal.w1.r1.log) |
| tla-rs | CoffeeCan1000 | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/CoffeeCan1000.w1.r1.log) |
| tla-rs | FastPaxos | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/FastPaxos.w1.r1.log) |
| tla-rs | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/MultiPaxosSmall.w1.r1.log) |
| tla-rs | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/CheckpointFailure.w1.r1.log) |
| tla-rs | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/ReplicatedLogLive.w1.r1.log) |
| tla-rs | PaxosCommit | 1 | timeout | no result in 300 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/PaxosCommit.w1.r1.log) |
| tla-rs | Philosophers7 | 1 | timeout | no result in 600 s | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat/logs/tla-rs/Philosophers7.w1.r1.log) |
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/DiningPhilosophers.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/DiningPhilosophers.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | DiningPhilosophers | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/DiningPhilosophers.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | Sailfish | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/Sailfish.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | Sailfish | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/Sailfish.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | Sailfish | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/Sailfish.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlushSmall | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/SlushSmall.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlushSmall | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/SlushSmall.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlushSmall | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/SlushSmall.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MCbtree | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/MCbtree.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MCbtree | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/MCbtree.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MCbtree | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/MCbtree.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | NanoMedium | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/NanoMedium.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | NanoMedium | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/NanoMedium.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | NanoMedium | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/NanoMedium.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | BinarySearch | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/BinarySearch.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | BinarySearch | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/BinarySearch.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | BinarySearch | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/BinarySearch.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | TokenRing | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/TokenRing.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | TokenRing | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/TokenRing.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | TokenRing | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/TokenRing.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ACP_SB | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/ACP_SB.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ACP_SB | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/ACP_SB.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ACP_SB | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/ACP_SB.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | EWD998PCal | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/EWD998PCal.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | EWD998PCal | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/EWD998PCal.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | EWD998PCal | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/EWD998PCal.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/CoffeeCan1000.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/CoffeeCan1000.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CoffeeCan1000 | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/CoffeeCan1000.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | FastPaxos | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/FastPaxos.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | FastPaxos | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/FastPaxos.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | FastPaxos | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/FastPaxos.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/MultiPaxosSmall.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/MultiPaxosSmall.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | MultiPaxosSmall | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/MultiPaxosSmall.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/SlidingPuzzles.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/SlidingPuzzles.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | SlidingPuzzles | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/SlidingPuzzles.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/CheckpointFailure.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/CheckpointFailure.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | CheckpointFailure | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/CheckpointFailure.w8.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 1 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/ReplicatedLogLive.w1.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 4 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/ReplicatedLogLive.w4.r1.log.prepare) |
| tla-blood (jidohyun, compiled) | ReplicatedLogLive | 8 | error | the per-model build step failed | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01-compile/logs/tla-blood-jidohyun-compile/ReplicatedLogLive.w8.r1.log.prepare) |
| Zorn | Queue | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/Queue.w1.r1.log) |
| Zorn | Queue | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/Queue.w4.r1.log) |
| Zorn | Queue | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/Queue.w8.r1.log) |
| Zorn | GameOfLife | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/GameOfLife.w1.r1.log) |
| Zorn | GameOfLife | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/GameOfLife.w4.r1.log) |
| Zorn | GameOfLife | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/GameOfLife.w8.r1.log) |
| Zorn | Sailfish | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/Sailfish.w1.r1.log) |
| Zorn | Sailfish | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/Sailfish.w4.r1.log) |
| Zorn | Sailfish | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/Sailfish.w8.r1.log) |
| Zorn | SlushSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/SlushSmall.w1.r1.log) |
| Zorn | SlushSmall | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/SlushSmall.w4.r1.log) |
| Zorn | SlushSmall | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/SlushSmall.w8.r1.log) |
| Zorn | MCbtree | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCbtree.w1.r1.log) |
| Zorn | MCbtree | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCbtree.w4.r1.log) |
| Zorn | MCbtree | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCbtree.w8.r1.log) |
| Zorn | NanoMedium | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/NanoMedium.w1.r1.log) |
| Zorn | NanoMedium | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/NanoMedium.w4.r1.log) |
| Zorn | NanoMedium | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/NanoMedium.w8.r1.log) |
| Zorn | MCBakery | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCBakery.w1.r1.log) |
| Zorn | MCBakery | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCBakery.w4.r1.log) |
| Zorn | MCBakery | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCBakery.w8.r1.log) |
| Zorn | MCLamportMutex | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCLamportMutex.w1.r1.log) |
| Zorn | MCLamportMutex | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCLamportMutex.w4.r1.log) |
| Zorn | MCLamportMutex | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MCLamportMutex.w8.r1.log) |
| Zorn | BinarySearch | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/BinarySearch.w1.r1.log) |
| Zorn | BinarySearch | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/BinarySearch.w4.r1.log) |
| Zorn | BinarySearch | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/BinarySearch.w8.r1.log) |
| Zorn | TokenRing | 1 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/TokenRing.w1.r1.log) |
| Zorn | TokenRing | 4 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/TokenRing.w4.r1.log) |
| Zorn | TokenRing | 8 | error | left out a temporal property of the config, so it gave no answer for this model | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/TokenRing.w8.r1.log) |
| Zorn | EWD998PCal | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/EWD998PCal.w1.r1.log) |
| Zorn | EWD998PCal | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/EWD998PCal.w4.r1.log) |
| Zorn | EWD998PCal | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/EWD998PCal.w8.r1.log) |
| Zorn | CoffeeCan1000 | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/CoffeeCan1000.w1.r1.log) |
| Zorn | CoffeeCan1000 | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/CoffeeCan1000.w4.r1.log) |
| Zorn | CoffeeCan1000 | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/CoffeeCan1000.w8.r1.log) |
| Zorn | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MultiPaxosSmall.w1.r1.log) |
| Zorn | MultiPaxosSmall | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MultiPaxosSmall.w4.r1.log) |
| Zorn | MultiPaxosSmall | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/MultiPaxosSmall.w8.r1.log) |
| Zorn | SlidingPuzzles | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/SlidingPuzzles.w1.r1.log) |
| Zorn | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/SlidingPuzzles.w4.r1.log) |
| Zorn | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/SlidingPuzzles.w8.r1.log) |
| Zorn | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/CheckpointFailure.w1.r1.log) |
| Zorn | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/CheckpointFailure.w4.r1.log) |
| Zorn | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/CheckpointFailure.w8.r1.log) |
| Zorn | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/ReplicatedLogLive.w1.r1.log) |
| Zorn | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/ReplicatedLogLive.w4.r1.log) |
| Zorn | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/ReplicatedLogLive.w8.r1.log) |
| Zorn | PaxosCommit | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/PaxosCommit.w1.r1.log) |
| Zorn | PaxosCommit | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/PaxosCommit.w4.r1.log) |
| Zorn | PaxosCommit | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2027-01-01/logs/zorn/PaxosCommit.w8.r1.log) |
| AemiFormal | DiningPhilosophers | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/DiningPhilosophers.w1.r1.log) |
| AemiFormal | DiningPhilosophers | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/DiningPhilosophers.w4.r1.log) |
| AemiFormal | DiningPhilosophers | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/DiningPhilosophers.w8.r1.log) |
| AemiFormal | Queue | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Queue.w1.r1.log) |
| AemiFormal | Queue | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Queue.w4.r1.log) |
| AemiFormal | Queue | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Queue.w8.r1.log) |
| AemiFormal | GameOfLife | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/GameOfLife.w1.r1.log) |
| AemiFormal | GameOfLife | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/GameOfLife.w4.r1.log) |
| AemiFormal | GameOfLife | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/GameOfLife.w8.r1.log) |
| AemiFormal | Sailfish | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Sailfish.w1.r1.log) |
| AemiFormal | Sailfish | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Sailfish.w4.r1.log) |
| AemiFormal | Sailfish | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Sailfish.w8.r1.log) |
| AemiFormal | Philosophers | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Philosophers.w1.r1.log) |
| AemiFormal | Philosophers | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Philosophers.w4.r1.log) |
| AemiFormal | Philosophers | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Philosophers.w8.r1.log) |
| AemiFormal | SlushSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/SlushSmall.w1.r1.log) |
| AemiFormal | SlushSmall | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/SlushSmall.w4.r1.log) |
| AemiFormal | SlushSmall | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/SlushSmall.w8.r1.log) |
| AemiFormal | Commit | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Commit.w1.r1.log) |
| AemiFormal | Commit | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Commit.w4.r1.log) |
| AemiFormal | Commit | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Commit.w8.r1.log) |
| AemiFormal | MCbtree | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCbtree.w1.r1.log) |
| AemiFormal | MCbtree | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCbtree.w4.r1.log) |
| AemiFormal | MCbtree | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCbtree.w8.r1.log) |
| AemiFormal | NanoMedium | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/NanoMedium.w1.r1.log) |
| AemiFormal | NanoMedium | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/NanoMedium.w4.r1.log) |
| AemiFormal | NanoMedium | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/NanoMedium.w8.r1.log) |
| AemiFormal | MCBakery | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCBakery.w1.r1.log) |
| AemiFormal | MCBakery | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCBakery.w4.r1.log) |
| AemiFormal | MCBakery | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCBakery.w8.r1.log) |
| AemiFormal | MCLamportMutex | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCLamportMutex.w1.r1.log) |
| AemiFormal | MCLamportMutex | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCLamportMutex.w4.r1.log) |
| AemiFormal | MCLamportMutex | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MCLamportMutex.w8.r1.log) |
| AemiFormal | BinarySearch | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/BinarySearch.w1.r1.log) |
| AemiFormal | BinarySearch | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/BinarySearch.w4.r1.log) |
| AemiFormal | BinarySearch | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/BinarySearch.w8.r1.log) |
| AemiFormal | TokenRing | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/TokenRing.w1.r1.log) |
| AemiFormal | TokenRing | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/TokenRing.w4.r1.log) |
| AemiFormal | TokenRing | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/TokenRing.w8.r1.log) |
| AemiFormal | ACP_SB | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/ACP_SB.w1.r1.log) |
| AemiFormal | ACP_SB | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/ACP_SB.w4.r1.log) |
| AemiFormal | ACP_SB | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/ACP_SB.w8.r1.log) |
| AemiFormal | EWD998PCal | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/EWD998PCal.w1.r1.log) |
| AemiFormal | EWD998PCal | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/EWD998PCal.w4.r1.log) |
| AemiFormal | EWD998PCal | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/EWD998PCal.w8.r1.log) |
| AemiFormal | CoffeeCan1000 | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/CoffeeCan1000.w1.r1.log) |
| AemiFormal | CoffeeCan1000 | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/CoffeeCan1000.w4.r1.log) |
| AemiFormal | CoffeeCan1000 | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/CoffeeCan1000.w8.r1.log) |
| AemiFormal | FastPaxos | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/FastPaxos.w1.r1.log) |
| AemiFormal | FastPaxos | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/FastPaxos.w4.r1.log) |
| AemiFormal | FastPaxos | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/FastPaxos.w8.r1.log) |
| AemiFormal | MultiPaxosSmall | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MultiPaxosSmall.w1.r1.log) |
| AemiFormal | MultiPaxosSmall | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MultiPaxosSmall.w4.r1.log) |
| AemiFormal | MultiPaxosSmall | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/MultiPaxosSmall.w8.r1.log) |
| AemiFormal | DieHard | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/DieHard.w1.r1.log) |
| AemiFormal | DieHard | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/DieHard.w4.r1.log) |
| AemiFormal | DieHard | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/DieHard.w8.r1.log) |
| AemiFormal | SlidingPuzzles | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/SlidingPuzzles.w1.r1.log) |
| AemiFormal | SlidingPuzzles | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/SlidingPuzzles.w4.r1.log) |
| AemiFormal | SlidingPuzzles | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/SlidingPuzzles.w8.r1.log) |
| AemiFormal | CheckpointFailure | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/CheckpointFailure.w1.r1.log) |
| AemiFormal | CheckpointFailure | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/CheckpointFailure.w4.r1.log) |
| AemiFormal | CheckpointFailure | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/CheckpointFailure.w8.r1.log) |
| AemiFormal | Deadlock | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Deadlock.w1.r1.log) |
| AemiFormal | Deadlock | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Deadlock.w4.r1.log) |
| AemiFormal | Deadlock | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Deadlock.w8.r1.log) |
| AemiFormal | ReplicatedLogLive | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/ReplicatedLogLive.w1.r1.log) |
| AemiFormal | ReplicatedLogLive | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/ReplicatedLogLive.w4.r1.log) |
| AemiFormal | ReplicatedLogLive | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/ReplicatedLogLive.w8.r1.log) |
| AemiFormal | PaxosCommit | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/PaxosCommit.w1.r1.log) |
| AemiFormal | PaxosCommit | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/PaxosCommit.w4.r1.log) |
| AemiFormal | PaxosCommit | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/PaxosCommit.w8.r1.log) |
| AemiFormal | Philosophers7 | 1 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Philosophers7.w1.r1.log) |
| AemiFormal | Philosophers7 | 4 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Philosophers7.w4.r1.log) |
| AemiFormal | Philosophers7 | 8 | error | did not finish (exit 1) | [log](https://github.com/BeLazy167/tlabench/blob/main/results/boat-2026-12-29/logs/aemiformal/Philosophers7.w8.r1.log) |

## Run-to-run spread

For each checker, the median over its timed cells of (slowest run minus fastest run) over the median run. A difference between two checkers that is smaller than their spread is not a difference.

| Checker | Median spread | Cells |
|---|---:|---:|
| blood-tla | 61% | 25 |
| sTLA+ | 39% | 75 |
| tiger-tla | 30% | 75 |
| tlx | 31% | 75 |
| tla-next | 33% | 67 |
| Manyan | 27% | 75 |
| Manyan (JIT) | 29% | 75 |
| everystate | 27% | 75 |
| tlc-rs (taehoon1lee/tla-rs) | 19% | 75 |
| tla-ts (Node) | 27% | 75 |
| tla-ts (Bun) | 30% | 75 |
| Statehound | 18% | 75 |
| Stateright-TLA | 21% | 75 |
| tla-rs (bbcvc) | 19% | 75 |
| TLC | 23% | 75 |
| tlc-static | 25% | 75 |
| fasttlc | 32% | 72 |
| dive | 29% | 72 |
| WarpSpec | 28% | 72 |
| IronTLA | 24% | 67 |
| tlz | 26% | 66 |
| tla-mc (compiled) | 25% | 66 |
| tla-mc | 19% | 66 |
| tlac | 33% | 63 |
| SpectreTLC | 28% | 63 |
| diodor | 30% | 60 |
| tlago | 18% | 56 |
| tlc-rs (JIT) | 22% | 57 |
| tlc-rs | 20% | 57 |
| tla-lean | 18% | 54 |
| moon-tla | 20% | 17 |
| goat | 31% | 48 |
| seirei-tla | 24% | 15 |
| tla-blood (jidohyun) | 38% | 39 |
| TLA++ | 16% | 45 |
| tla-rs | 15% | 11 |
| tla-blood (jidohyun, compiled) | 33% | 30 |
| Zorn | 39% | 24 |

## Versions

| Checker | Pinned | Installed |
|---|---|---|
| blood-tla | v0.2.0 (266b2e2) | blood-tla v0.2.0 (266b2e2) |
| sTLA+ | v1.55.0 (3712a8c) | sTLA+ v1.55.0 (3712a8c) |
| tiger-tla | v0.17.0 (ecd346b), release binary x86_64-linux-musl | ttla v0.17.0 (ecd346bff6949054f0065af2eea63f06bfbc3aa9) |
| tlx | v0.4.0 (02b691a), release binary x86_64-unknown-linux-gnu | tlx v0.4.0 (02b691a3961cffe47ab98dc56461da3fd1e48468) release binary x86_64-unknown-linux-gnu |
| tla-next | v0.5.0 (adde7d8) | tla-next v0.5.0 (adde7d8) |
| Manyan | v0.35.2 (333a64d), release binary linux-x86_64 | manyan v0.35.2 (333a64d45f3a2c372e86f14f5a98c895a7263df7) release binary linux-x86_64 |
| Manyan (JIT) | v0.35.2 (333a64d), -jit, release binary linux-x86_64 | manyan v0.35.2 (333a64d45f3a2c372e86f14f5a98c895a7263df7) -jit release binary linux-x86_64 |
| everystate | npm everystate@0.4.14 | everystate 0.4.14 (npm) |
| tlc-rs (taehoon1lee/tla-rs) | v0.0.2 (5c63f22), release binary | tlc-rs (taehoon1lee/tla-rs) v0.0.2 (5c63f22276672d87decebd23770592e9306fad9f), release binary linux-x86_64 |
| tla-ts (Node) | npm tla-ts@0.0.36 | tla-ts 0.0.36 (npm), node v26.14.0 |
| tla-ts (Bun) | npm tla-ts@0.0.36 | tla-ts 0.0.36 (npm), bun 1.4.5 |
| Statehound | v0.4.2 (ace09df), source build; engine everystate 28fd7c5 (0.4.1) + statehound patches | statehound v0.4.2 (ace09df51c9ea572ecae7872123df71475c44ef4) |
| Stateright-TLA | tla-v0.1.1 (3bac52c); parser and evaluator from tlx 0.3.0 | stateright-tla tla-v0.1.1 (3bac52cfdf74d5fedf56ee99fb4693c0f9e14ad7) |
| tla-rs (bbcvc) | v0.3.0 (eeb29b6), release binary | tla-rs (bbcvc) v0.3.0 (eeb29b6e7cf195013e6b4ef19a3a083e58daac65), release binary x86_64-unknown-linux-gnu |
| TLC | v1.8.0, build 2026.12.24.191811 (a121004), Temurin JDK 25.0.5.1+2 | TLC v1.8.0, Version 2026.12.24.191811 (rev: a121004) |
| tlc-static | v2026.12.24.195643 (64195d2), upstream tlaplus cc8aa01 | tlc-static v2026.12.24.195643 (64195d291497e81aec7b6d53f7dd34946e78a2b3) |
| fasttlc | v0.7.0 (cf4fed2), release binary | fasttlc v0.7.0 (cf4fed28ab6d737cb3133576352219f4a1b85a98), release binary fasttlc-x86_64-unknown-linux-gnu.tar.gz |
| dive | v0.2.1 (7cf66ed), release binary | dive v0.2.1 (7cf66ed850ed232f4a463154eb576db7186a2326), release archive dive-v0.2.1-x86_64-unknown-linux-gnu |
| WarpSpec | v0.4.0 (67b6b00), release binary x86_64-unknown-linux-gnu | warpspec v0.4.0 (67b6b00dcc2d50fd059a29d8ca277471787706e9) release binary x86_64-unknown-linux-gnu |
| IronTLA | v1.3.1 (53fe841), LLVM 21.1.8 | irontla v1.3.1 (53fe8412fc72f93b763bebebd84693fbb347cb7e) |
| tlz | v0.7.0 (0f34eb8) | tlz v0.7.0 (0f34eb8) |
| tla-mc (compiled) | v0.4.3 (9ae9caf), -codegen AOT build | tla-mc 0.4.3 v0.4.3 (9ae9caf5b9bbe9b37318ced0f54dad42888aee2f), -codegen AOT |
| tla-mc | v0.4.3 (9ae9caf), cargo build --release --locked | tla-mc 0.4.3 v0.4.3 (9ae9caf5b9bbe9b37318ced0f54dad42888aee2f) |
| tlac | 32678ce (no releases), Temurin JDK 21.0.13.1+2, tla2tools.jar v1.7.4 | tlac 32678ceabf143a139000216c48bd2a28e99dd7fd |
| SpectreTLC | main 4aed463 | SpectreTLC (4aed46335f9d9b3ea80b8eeb6037552be0b463a9) |
| diodor | v0.2.1 (cdc4547), release binary | diodor v0.2.1 (cdc4547a728a66e8eb58df7907074226900810b1), release binary x86_64-unknown-linux-gnu |
| tlago | v0.2.2 (f33ad32), Go 1.26.12 | tlago v0.2.2 (f33ad325af23b3f54335536e35bb7c41dfe4f2ae), built with go1.26.12 |
| tlc-rs (JIT) | v0.6.0 (425052a), tlc-rs-jit binary | tlc-rs-jit v0.6.0 (425052af885a75bd047ad72bcf8d68bbe141e11b) |
| tlc-rs | v0.6.0 (425052a) | tlc-rs v0.6.0 (425052af885a75bd047ad72bcf8d68bbe141e11b) |
| tla-lean | v0.1.0 (8500497), Lean 4.36.0 | tla-lean v0.1.0 (8500497f764b05c36fa4624c634e671b7adcd7e9), Lean 4.36.0 |
| moon-tla | main@cb965df (0.9.0), MoonBit 1.0.0-rc2+ca74ebe6d | moon-tla 0.9.0 main@cb965df024fda6908b821f7baa9d67d9070dfc7f, MoonBit 1.0.0-rc2+ca74ebe6d (v1.0.0-rc2+ca74ebe6d (2026-12-04)) |
| goat | v0.0.2 (2c21cc8) | goat v0.0.2 (2c21cc8) |
| seirei-tla | main ecfc51b | seirei-tla (ecfc51ba0af8ace6ab101248a3c98b2a2b82858d), Blood 0.0.30 |
| tla-blood (jidohyun) | main 2e8b740 | tla-blood (2e8b7401341f1b1aa7748009626a2ac6cdbe1c4f), Blood 0.0.26 |
| TLA++ | v1.2.34 (ff7ce8f) | tlaplusplus v1.2.34 (ff7ce8f247a6a660fe746108c84b45b673fad3fd) |
| tla-rs | tla-checker 0.24.12 (4bc7c52) | tla 0.24.12 (crate tla-checker 0.24.12, commit 4bc7c52f9dd5fd5910e2e899f4e505f808f78f0a) |
| tla-blood (jidohyun, compiled) | main 2e8b740, -compile | tla-blood (2e8b7401341f1b1aa7748009626a2ac6cdbe1c4f), Blood 0.0.26, -compile |
| Zorn | v0.3.1 (5f10cd5) | Zorn v0.3.1 (5f10cd5) |
| AemiFormal | v1.1.21 (cc1cd89), Swift 6.4.0 | AemiFormal v1.1.21 (cc1cd89a3d494ec76aacd816cdcd38e7ad3e1545) |

- Models `examples`: https://github.com/tlaplus/Examples at `ca168055339d5cbcee95b7eefcb97c1ee59f9914`
- Models `tla-ts`: https://github.com/aidenybai/tla-ts at `82f0499a9a835079c36eb63eba480a1b9ba0a6fb`

## Checkers that could not take part

- **bboxy450-tlc**: bboxy450-tlc (https://github.com/bboxy450/bboxy450-tlc) is a Rust library. It checks models that are ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/bboxy450-tlc/EXCLUDED.md))
- **formal-verification**: `danialhasan/formal-verification` is the predecessor repository of `danialhasan/fasttlc`, not a ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/formal-verification/EXCLUDED.md))
- **jdanger-tla-mc**: `launchdarkly-labs/jdanger-tla-mc` is a copy of `ddalton/tla-mc`, not a separate checker. It builds and ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/jdanger-tla-mc/EXCLUDED.md))
- **spectacle**: Spectacle (https://github.com/will62794/spectacle) is a browser app for exploring TLA+ specs. Its ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/spectacle/EXCLUDED.md))
- **tla2**: tla2 (https://github.com/joweeba/tla2, "TLA2 0.9.1" by Andrew Yates) has a `tla2 check` command for ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/tla2/EXCLUDED.md))
- **tlzig**: tlzig (https://github.com/pfeodrippe/tlzig) has a command that checks a `.tla` file with a `.cfg` file ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/tlzig/EXCLUDED.md))
- **ttla-aot**: `ttla-aot` ran tiger-tla (`voiys/tiger-tla`) with `--aot`, which wrote C for each model and compiled it with ([details](https://github.com/BeLazy167/tlabench/blob/main/checkers/ttla-aot/EXCLUDED.md))
