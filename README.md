# TLA+ model checker benchmark

This repository compares 39 TLA+ model checker entries across 25 models in six scenarios, with Java TLC v1.8.0 as the reference. Every checker runs at a pinned version on the same machine, and `hyperfine` times the whole process.

- Results as a website: https://tlabench.vercel.app/gh
- Results as a report: [results/boat/REPORT.md](results/boat/REPORT.md), with the raw output of every run in `results/boat/logs/`
- Add your checker or dispute a result: [CONTRIBUTING.md](CONTRIBUTING.md)

The main run is in `results/boat`: 9,362 runs on 5 cloud VMs (AMD EPYC Zen 5, 8 cores, 16.8 GB) rented from Boat, a VM provider, on 2026-12-24 and 2026-12-25. Every checker ran at its newest version of 2026-12-24 19:28 UTC, and entries with a newer version are timed again later (see below). Each model ran on one VM, with all checkers taking turns on it.

A model's part of the run counts only when it passed a rule that was written down before: other users of the VM's host took less than 2% of the CPU time, and the entries without a new version took on average between 0.8 and 1.25 times as long as in the run of 21 December. Four parts did not pass and were run again.

`Deadlock` is an exception. It did not pass in eight attempts on a quiet VM, because the entries were faster than the rule allows, 0.55 to 0.69 times the time of 21 December. The VM of that day started small programs slowly, so the comparison is wrong for this model. The first attempt counts. With any of the other seven, no entry in the first six places changes its place. `results/boat/env.json` lists all parts that do not count under `rejected`.

### Entries timed again since then

diodor, tlc-static, AemiFormal, tlx, tla-ts (Node and Bun) and tlac had a newer version on 2026-12-29 19:14 UTC. `results/boat-2026-12-29` holds their run: 3,321 runs on 10 VMs of the same kind, from 2026-12-29 to 2026-12-31. Its rows replace the older rows of these seven entries. TLC, everystate and fasttlc ran beside them, and the speeds against TLC use those TLC runs. Where checkers are ranked by seconds, the times of these entries are scaled by the speed of TLC on the two groups of VMs.

The same rule applied, with TLC, everystate and fasttlc compared with the main run. On `EWD998PCal` the comparison uses TLC and everystate only, because fasttlc fails on that model in both runs. Fifteen parts did not pass and were run again. `results/boat-2026-12-29/env.json` lists them under `rejected`. Three models need a note:

- `Sailfish` counts by an exception. The three unchanged entries took 1.41 times their published time, on a VM with 0.2% steal. The two other attempts gave 1.43 and 1.54 with more steal, so the published times look unusually fast. This attempt was stopped early, so six entries have 4 runs instead of 5 at 8 workers.
- `NanoMedium` counts by an exception. The ratio was 0.79, just below the limit of 0.8. The other attempt gave 0.81 with too much steal.
- `Deadlock` passed at its eighth attempt. It takes a few milliseconds, and everystate and fasttlc took anywhere from 2 to 26 ms from run to run, so the ratio moved between 0.77 and 2.12. Do not read much into its times.

The owner of this benchmark approved both exceptions after the times were seen. Both use the first attempt with less than 2% steal.

### Entries added on 1 January 2027

sTLA+, tla-next, goat, Zorn, tlz, SpectreTLC, tla-blood (jidohyun), its compile mode and seirei-tla joined the benchmark at their newest versions of 2027-01-01. They ran on 8 VMs of the same kind, on 2027-01-01 and 2027-01-02, with TLC, everystate, fasttlc and blood-tla taking turns beside them. The times of blood-tla in the tables stay those of the main run.

- `results/boat-2027-01-01`: 3,407 runs of all these entries except the compile mode.
- `results/boat-2027-01-01-compile`: 1,308 runs of the compile mode of tla-blood (jidohyun), with TLC, everystate and fasttlc beside it. This entry joined when five models had started. Four of them (PaxosCommit, FastPaxos, BinarySearch and MultiPaxosSmall) got a separate short part for it, so its speeds use the TLC times of its own parts. The plan named `Sailfish` for a short part too. Its first two full parts did not pass, and the full part that passed already held this entry, so that one counts. The compile mode fails on `Sailfish` in any case, with `unknown operator: Max`.

The same rule applied as on 29 December, and no model needed an exception. The times of the new entries and of blood-tla were not used to accept or reject a part. Eighteen parts did not pass and were run again, and each `env.json` lists those of its run under `rejected`. `MCLamportMutex` passed at its sixth attempt: four of the five before it ran on one VM that was slower than the others. `DieHard` passed at its fourth attempt. It takes a few milliseconds, so do not read much into its times.

The runs of 21 and 23 December are in the history of this repository, at commit `287a28d`.

Passing all 25 models does not prove a checker correct. It means the checker gave the expected answer on these 25 models. [fuzz/README.md](fuzz/README.md) compares 11 of the checkers with TLC on 2,000 random specs each. Run-to-run spread was 15% to 61%, so a small gap between two checkers is not a difference.

## Methodology

The published runs use 5 rounds and a time limit of 300 s. `models.toml` sets other values for two models: `PaxosCommit` has 3 rounds, and `Philosophers7` has 3 rounds and a limit of 600 s. tlc-static needs more than 400 s for `Philosophers7` at 1 worker, so with 300 s it would not pass there.

1. **Correctness first.** A cell is timed only when every run in that cell gives the expected verdict. For a correct model, the distinct state count must also match `models.toml`. A wrong count, a missed violation, or a violation on a correct model is marked `wrong`.
2. **Whole-process wall time.** `hyperfine` times each checker from start to exit, including start-up and parsing. Checkers take turns inside each round so drift or background activity hits them alike.
3. **Cold runs and isolated caches.** Every run starts in a fresh copy of the model folder with an empty temp folder `{tmp}`. Checkers that cache compiled models or results (`tlx`, `warpspec`, `tla-mc-compile`, `manyan-jit`, `tlac`, `statehound`, `tla-ts`, `tla-ts-bun`, `tlz`, `tla-blood-jidohyun-compile`) point their cache at `{tmp}` or disable caching.
4. **Exact reductions off.** Automatic symmetry and projection modes stay off unless the model's `.cfg` declares `SYMMETRY` (`tlx` passes `-tlc`, `tlaplusplus` passes `--auto-tune false --bloom-auto-switch false`).
5. **Uniform libraries.** Java TLC gets `CommunityModules-deps.jar` (tag `202612160103`) and `tlapm/library` (commit `342a744`), matching `tlaplus/Examples` CI. Every other checker with a documented library-folder flag receives `tla-library` via `checkers/_tla-lib.sh`. Both exclude `Bags.tla`, `FiniteSets.tla`, and `RealTime.tla` from `tlapm/library` so built-in standard modules are not shadowed. Checkers with no library-folder flag run as they ship.
6. **Build time separate from check time.** Ahead-of-time compilers with a separate build step (`tlac`, `tla-mc-compile`, `tla-blood-jidohyun-compile`) run their build in `prepare`. The report shows check time alone and build plus check time in separate tables.
7. **Memory and scaling.** Every timed run records peak resident memory (RSS). Checkers with a worker option run at several worker counts. The published run used 1, 4 and 8, because its machines have 8 cores.

## Scenarios and models

`models.toml` pins `tlaplus/Examples` at `ca168055339d5cbcee95b7eefcb97c1ee59f9914`, `aidenybai/tla-ts` at `82f0499a9a835079c36eb63eba480a1b9ba0a6fb`, and two local models under `models/`.

- **startup** (1 model): `DiningPhilosophers` (58 states), measures process start-up and parsing.
- **safety** (10 models): `Queue`, `GameOfLife`, `Sailfish`, `Philosophers`, `SlushSmall`, `Commit`, `MCbtree`, `NanoMedium`, `MCBakery`, `MCLamportMutex`.
- **liveness** (5 models): `BinarySearch`, `TokenRing`, `ACP_SB`, `EWD998PCal`, `CoffeeCan1000`.
- **symmetry** (2 models): `FastPaxos`, `MultiPaxosSmall`.
- **violation** (5 models): `DieHard`, `SlidingPuzzles`, `CheckpointFailure` (invariants), `Deadlock`, `ReplicatedLogLive` (liveness).
- **large** (2 models): `PaxosCommit` (1,321,761 states) and `Philosophers7` (14,267,241 states).

## Reproduce on Linux

The pinned checker binaries need Linux on x86-64. Install Bun 1.4.5, `hyperfine` 2.0.0, Node 26 with npm, stable Rust, bash, curl, git, tar, xz, unzip, make, gcc, g++, clang, cmake, pkg-config and the DejaVu Sans fonts in `/usr/share/fonts`. Some checkers also need the libraries that the `Dockerfile` installs with apt (`libssl-dev`, `zlib1g-dev`, `libcurl4`, `libxml2-16`, `libsqlite3-0`, `libncurses6`). Bun runs the TypeScript commands directly.

```bash
bun install --frozen-lockfile
bun tlabench.ts fetch
bun tlabench.ts install
bun tlabench.ts run --out results/final --workers 1,4,8 --rounds 5 --timeout 300 --max-load 4
bun tlabench.ts report results/final
```

`bun tlabench.ts run` resumes from `runs.jsonl` in the output folder. It skips a cell after one timeout or two non-pass runs. Pass `--checkers a,b` or `--models x,y` to run a subset. `--max-load 4` makes it wait while the machine's load average is above 4. Set `TLABENCH_CACHE` and `TLABENCH_TOOLS` to override `.cache` and `.tools`.

## Reproduce with Docker

The `Dockerfile` uses `ubuntu:26.04` and pins SHA-256 hashes for `hyperfine` 2.0.0, Node `v26.14.0`, Bun `v1.4.5`, and `rustup-init`.

```bash
docker build --build-arg INSTALL_CHECKERS="everystate manyan" -t tlabench .
docker run --rm -v "$PWD/results:/bench/results" tlabench bash -c \
  "bun tlabench.ts run --out results/docker-smoke --checkers everystate,manyan --models DiningPhilosophers,Queue --workers 1 --rounds 1 && \
   bun tlabench.ts report results/docker-smoke"
```

Pass `--build-arg INSTALL_CHECKERS=all` to install every entry inside the image; that build takes over an hour. The container runs as root, so the files it writes in `results/` belong to root.

## Participating checkers (39 entries)

35 base checkers plus 4 opt-in fast modes (`tla-mc-compile`, `manyan-jit`, `tlc-rs-jit`, `tla-blood-jidohyun-compile`).

| ID | Name | Language | Engine | Workers | Pinned version |
|---|---|---|---|---|---|
| `tlc` | TLC | Java | interpreter | yes | v1.8.0, build 2026.12.24.191811 (`a121004`), Temurin JDK 25.0.5.1+2 |
| `tlc-static` | tlc-static | Java (GraalVM native-image) | interpreter | yes | v2026.12.24.195643 (`64195d2`), upstream tlaplus `cc8aa01` |
| `everystate` | everystate | Rust | interpreter | yes | npm `everystate@0.4.14` |
| `tla-ts` | tla-ts (Node) | TypeScript | interpreter | yes | npm `tla-ts@0.0.36` |
| `tla-ts-bun` | tla-ts (Bun) | TypeScript | interpreter | yes | npm `tla-ts@0.0.36` |
| `manyan` | Manyan | C | interpreter | yes | v0.35.2 (`333a64d`) |
| `manyan-jit` | Manyan (JIT) | C | jit | yes | v0.35.2 (`333a64d`), `-jit` |
| `tlx` | tlx | Rust | jit | yes | v0.4.0 (`02b691a`), `-tlc` |
| `warpspec` | WarpSpec | Rust | jit | yes | v0.4.0 (`67b6b00`), `--cpu` |
| `ttla` | tiger-tla | Zig | jit | yes | v0.17.0 (`ecd346b`) |
| `tla-mc` | tla-mc | Rust | interpreter | yes | v0.4.3 (`9ae9caf`) |
| `tla-mc-compile` | tla-mc (compiled) | Rust | aot | yes | v0.4.3 (`9ae9caf`), `-codegen` |
| `fasttlc` | fasttlc | Rust | interpreter | yes | v0.7.0 (`cf4fed2`) |
| `tlac` | tlac | Java + C | aot | yes | `32678ce`, JDK 21.0.13.1+2, `tla2tools.jar` v1.7.4 |
| `diodor` | diodor | Rust | interpreter | yes | v0.2.1 (`cdc4547`) |
| `statehound` | Statehound | Rust | interpreter | yes | v0.4.2 (`ace09df`), patched everystate `28fd7c5` |
| `bbcvc-tla-rs` | tla-rs (bbcvc) | Rust | interpreter | yes | v0.3.0 (`eeb29b6`) |
| `taehoon-tla-rs` | tlc-rs (taehoon1lee/tla-rs) | Rust | interpreter | yes | v0.0.2 (`5c63f22`) |
| `dive` | dive | Rust | interpreter | yes | v0.2.1 (`7cf66ed`) |
| `irontla` | IronTLA | LLVM IR | interpreter | yes | v1.3.1 (`53fe841`), LLVM 21.1.8, `--no-gpu` |
| `tlaplusplus` | TLA++ | Rust | interpreter | yes | v1.2.34 (`ff7ce8f`) |
| `tlc-rs` | tlc-rs | Rust | interpreter | yes | v0.6.0 (`425052a`) |
| `tlc-rs-jit` | tlc-rs (JIT) | Rust | jit | yes | v0.6.0 (`425052a`), `tlc-rs-jit` binary |
| `stateright-tla` | Stateright-TLA | Rust | interpreter | yes | tla-v0.1.1 (`3bac52c`), parser and evaluator from tlx 0.3.0 |
| `blood-tla` | blood-tla | Blood | jit | no | v0.2.0 (`266b2e2`) |
| `tla-rs` | tla-rs | Rust | interpreter | no | crate `tla-checker` 0.24.12 (`4bc7c52`) |
| `tlago` | tlago | Go | interpreter | yes | v0.2.2 (`f33ad32`), Go 1.26.12 |
| `tla-lean` | tla-lean | Lean 4 | interpreter | yes | v0.1.0 (`8500497`), Lean 4.36.0 |
| `moon-tla` | moon-tla | MoonBit | interpreter | no | `main@cb965df` (0.9.0), MoonBit `1.0.0-rc2` |
| `aemiformal` | AemiFormal | Swift | interpreter | yes | v1.1.21 (`cc1cd89`), Swift 6.4.0 |
| `stlaplus` | sTLA+ | Blood | jit | yes | v1.55.0 (`3712a8c`) |
| `tla-next` | tla-next | Rust | interpreter | yes | v0.5.0 (`adde7d8`) |
| `tlz` | tlz | Zig | jit | yes | v0.7.0 (`0f34eb8`), Zig 0.17.1 |
| `spectretlc` | SpectreTLC | Rust | interpreter | yes | `main@4aed463` |
| `goat` | goat | Go | interpreter | yes | v0.0.2 (`2c21cc8`) |
| `zorn` | Zorn | Rust | interpreter | yes | v0.3.1 (`5f10cd5`), `--no-por` |
| `seirei-tla` | seirei-tla | Blood | interpreter | no | `main@ecfc51b`, Blood 0.0.30 |
| `tla-blood-jidohyun` | tla-blood (jidohyun) | Blood | interpreter | yes | `main@2e8b740`, Blood 0.0.26 |
| `tla-blood-jidohyun-compile` | tla-blood (jidohyun, compiled) | Blood | aot | yes | `main@2e8b740`, `-compile` |

### Checker caveats

- **blood-tla:** the owner of this benchmark also owns this checker, and it was built and tuned on these 25 models. It accepts `-workers N` but always searches with one worker, so it has no times at 4 and 8 workers.
- **statehound:** starts the exhaustive search plus guided hunter child processes (1 hunter at 1 worker, 2 at 2 or more). One worker can use two CPU cores. It bundles community modules and uses `STATEHOUND_CACHE=off`.
- **taehoon-tla-rs:** parallel search does not cover liveness checking, so liveness models fall back to one thread.
- **irontla:** v1.3.1 still has the regressions that came after v1.0.8, also with the official release binaries. It reports a violation on the correct model `EWD998PCal`. With 2 or more workers it misses the violation in `ReplicatedLogLive`. `BinarySearch` does not finish within the time limit, and `NanoMedium` is much slower. Its native compiler, which failed to link on Linux x86-64 in v1.0.8, now links. By default it compiles none of the 25 models, so IronTLA runs as an interpreter; `--aot-cpu`, which forces compilation, compiles only `DieHard`. A compiled model would stay in `/tmp/irontla_aot9_<hash>.bin`.
- **tlaplusplus:** reserves about 1.7 GB of memory even on a 58-state model. The adapter passes `--auto-tune false --bloom-auto-switch false` so worker count and exact state storage stay fixed.
- **tlac:** compiles generated C for the x86-64 level of the CPU it runs on, `-march=x86-64-v4` (AVX-512) on the benchmark machines. Since `32678ce` it stores a 128-bit fingerprint of each state, not the state itself. This version is slower than `7f6087f`: over the 21 models it gets right, it went from 30.4 to 22.7 times the speed of TLC at 1 worker, and from 37.5 to 34.0 times at 8. Without the three models named in the notes above, whose times are less certain, it went from 33.5 to 28.0 and from 41.6 to 40.2. `TLAC_NO_CACHE=1` and `TLAC_NO_DAEMON=1` disable its cache of binaries, object files and precompiled headers, and its resident Java front end.
- **tla-mc and tla-mc-compile:** upstream `.cargo/config.toml` sets `-C target-cpu=native`. `tla-mc-compile` compiles each model in `prepare` with a pre-warmed target dir inside `.tools/tla-mc-compile/compile-target` so `~/.cache/tla-mc` is never touched.
- **manyan-jit:** sets `TMPDIR={tmp}` so generated C stays isolated per run. The crash of v0.31.1 (exit 136, SIGFPE, for example on `PaxosCommit`) is fixed since v0.33.2. `-jit` starts the compiler only after the check has run about twice as long as compiling would take, so short checks run in the interpreter.
- **stateright-tla:** the `tlx` 0.3.0 crates parse the module and evaluate its expressions, so an error there affects both checkers. Stateright-TL does the state search and the temporal checking.
- **tla-ts and tla-ts-bun:** passing `-DTLA-Library=` puts `tla-ts` into JVM-argument mode, so both adapters place `tlc2.TLC` before TLC flags. The package keeps its own compiled JavaScript in `$TMPDIR/node-compile-cache` between runs, so both adapters set `TMPDIR={tmp}`. Runs before 0.0.24 did not, so their later rounds could reuse that cache.
- **dive:** uses its default `dive` profile (not `--compat=tlc`) and 64-bit fingerprints.
- **tlc-rs-jit:** the second binary of tlc-rs. It compiles the next-state relation when the model allows it and uses the interpreter of `tlc-rs` when it does not (`TLCRS_ENGINE=auto`, its default). In v0.6.0 it compiles 9 of the 25 models; the log line that starts with `tlc-rs engine:` names the engine.
- **ttla:** several models take much longer than with v0.14.0, also with the official release binaries: `GameOfLife` took 4 ms and takes 1.7 s, and `Commit`, `Queue` and `Philosophers7` take 3 to 10 times as long. The change came with v0.15.0. Since v0.16.0 its licence is "MIT + NO CLAUDE" (MITNC-1.0). Read its section 2 before you use it. v0.15.0 is the last release under the MIT licence.
- **tla-rs, tlc-rs and tlc-rs-jit:** none exposes a library-folder flag, so models that import external modules fail on them.
- **aemiformal:** has no `Package.resolved` (resolved dependencies are recorded in `.tools/aemiformal/VERSION`). Its parser rejects standard TLA+ syntax in our models, though it passes its own example model `Proofs/models/TLCCheckerBFS`.
- **tlc:** the project replaces `tla2tools.jar` under the same name `v1.8.0`, so `checkers/tlc/install.sh` checks the build that the file prints as well as its checksum. A copy of the pinned file is a release asset of this repository, for when the project has replaced its own.
- **tlc-static:** its TLC is `cc8aa01`, one commit newer than the `tlc` entry. That commit only changes an error message. It runs GraalVM's default garbage collector rather than `-XX:+UseParallelGC`.
- **fasttlc:** its bit-packed engine is on by default.
- **stlaplus:** its author says that its compiler for specifications follows the design of blood-tla. It also prints TLC's output and takes TLC's options.
- **tla-blood-jidohyun and tla-blood-jidohyun-compile:** not related to `blood-tla`, in spite of the name. The checker leaves out temporal properties, says so, and then prints "No error has been found". That is no answer for a model with such a property, so these runs count as errors. `-compile` builds a program for each model. The build is timed on its own. Its compiler cache starts with what the build of one tiny warm-up model leaves there, mainly the standard library, and with nothing from a benchmark model. This spares it work that `tlz` does in each run that compiles the model, so do not compare the build times of the two.
- **zorn:** also leaves out some temporal properties with a note, and these runs count as errors. `--no-por` turns its partial order reduction off, so that it counts every state.
- **seirei-tla:** refuses models with temporal properties or `SYMMETRY`. It has no worker option.
- **tla-next:** a fork of tla-ts, rewritten in Rust. With 2 or more workers it stops with "not native yet" on some models whose expected answer is a violation.
- **tlz:** starts in its interpreter and compiles longer runs in the background. The adapter raises its time limit of 60 s, turns its daemon off and gives each run an empty cache, which also holds Zig's own compiler cache.
- **goat, zorn, spectretlc and both tla-blood entries:** none has an option for a library folder, so models that import external modules can fail on them.

## Excluded checkers (7)

- **bboxy450-tlc:** Rust library with no `.tla` parser or CLI (`checkers/bboxy450-tlc/EXCLUDED.md`).
- **formal-verification:** Earlier repository of `fasttlc` (`v0.5.0-bitpack`, differing from `fasttlc` v0.5.0 only in the binary name across 5 files) (`checkers/formal-verification/EXCLUDED.md`).
- **jdanger-tla-mc:** Older fork of `tla-mc` whose head commit is an ancestor of `tla-mc` v0.4.3 (`checkers/jdanger-tla-mc/EXCLUDED.md`).
- **spectacle:** Browser app with no `.cfg` reader, deadlock check, or temporal checking (`checkers/spectacle/EXCLUDED.md`).
- **tla2:** Depends on three deleted GitHub repositories (`z4`, `tMIR`, `LLVM2`) (`checkers/tla2/EXCLUDED.md`).
- **ttla-aot:** tiger-tla removed its `--aot` mode in v0.15.0 (`checkers/ttla-aot/EXCLUDED.md`). The published times of this entry are from v0.14.0.
- **tlzig:** Source targets macOS only and fails to compile on Linux (`checkers/tlzig/EXCLUDED.md`).

## Output files

Run `bun tlabench.ts report results/NAME` to write these files in `results/NAME`.

- `REPORT.md`: summary, scenario speedups, correctness table, wall times, peak memory, worker scaling, AOT build times, failures, run-to-run spread, versions, and exclusions.
- `summary.json`: machine-readable cell medians, min, max, and counts.
- `chart-ranking.png` and `chart-grid-w*.png`: ranking and model-by-checker heat maps.

## Rebuild the site

`bun tlabench.ts site` reads the recorded run in `results/boat` and writes `data.json`, `llms.txt` and `report.md` in `site/public`. The site has its own dependencies.

```bash
bun tlabench.ts repos   # optional: GitHub stars and licences; set GITHUB_TOKEN to avoid the rate limit
bun tlabench.ts site
cd site && bun install && bun run build
```

To check the port against the published Boat files, start with a clean checkout. Run `bun install --frozen-lockfile`, `bun tlabench.ts fetch` and `bun tlabench.ts install tlc everystate tla-ts manyan`. Then run `bun harness/verify-port.ts`. It compares the report, summary, site and checker logs, runs a sample and repeats a fresh fetch and install. It writes `results/boat/port-verification.md`.

## Repository layout

- `tlabench.ts` runs the benchmark commands.
- `harness/` contains the runner, log classifier, report and chart generators, site exporter and verification script.
- `models.toml` and `models/`: model manifest and two local specs (`deadlock`, `philosophers7`).
- `checkers/`: one folder per checker (`install.sh` and `checker.toml`, or `EXCLUDED.md`), `README.md`, and `_tla-lib.sh`.
- `fuzz/`: the FuzzTLA results and three short specs that show bugs. `bun tlabench.ts fuzz` runs it again.
- `results/boat/`: the main run: `runs.jsonl`, `env.json`, the report, the charts and one log per run.
- `results/boat-2026-12-29/`: the run of the entries timed again since then, in the same format.
- `results/boat-2027-01-01/` and `results/boat-2027-01-01-compile/`: the runs of the entries added on 1 January 2027, in the same format.
- `site/`: the website, a Vite app that reads `site/public/data.json`.
- `.github/workflows/check.yml`: the pull request check.
