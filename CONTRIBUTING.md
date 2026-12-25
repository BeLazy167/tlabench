# Contributing

## Add a checker

A checker takes part if it has a command that checks a `.tla` file with a TLC `.cfg` file.

1. Read `checkers/README.md`. It is the contract for the two files you add:
   `checkers/<id>/install.sh` and `checkers/<id>/checker.toml`.
2. Install your checker and run the ten check models:

   ```bash
   bun install --frozen-lockfile
   bun tlabench.ts fetch
   bun tlabench.ts install <id>
   bun tlabench.ts run --out results/check --checkers <id> --rounds 1 --workers 1,4 --timeout 180 \
     --models DiningPhilosophers,Queue,GameOfLife,Commit,TokenRing,FastPaxos,MCbtree,DieHard,Deadlock,ReplicatedLogLive
   bun tlabench.ts report results/check
   ```

   `results/check/REPORT.md` shows each model as correct, wrong, error or timeout. The log of every run
   is in `results/check/logs/<id>/`.
3. Open a pull request with the two files. Do not include `results/`.

The pull request check builds the Docker image with your checker and runs the same ten models. It
fails only if the checker does not install or the run does not finish. A checker that fails some
models still takes part: the failures are results.

A fast mode that changes how the checker runs (a compiler per model, a JIT that is off by default) is
a second entry with its own id, as `manyan-jit` is beside `manyan`.

## Change an existing adapter

If you maintain a checker and its adapter runs it with the wrong flags, or at an old version, open a
pull request that changes `checkers/<id>/`. Say what the flag does. A flag that reduces the state
space on models whose config does not ask for a reduction is not accepted, because the distinct state
count must match TLC's.

## How the published numbers are made

Times in a pull request are never published. After a merge, a maintainer reruns the new or changed
entry on the reference machines, beside the others, and updates the report and the site. The machine,
the run count and the spread are in `results/boat/REPORT.md`.

## Dispute a result

If a `wrong` or `error` cell is the benchmark's fault, open an issue with the checker id, the model
and the log path from the report. A wrong expected value in `models.toml` is a bug in the benchmark
and is fixed with priority.

## Add a model

Open an issue first. A model needs a pinned public source, an expected result that Java TLC
reproduces, and a reason: a scenario or a language feature that the current models do not cover.
