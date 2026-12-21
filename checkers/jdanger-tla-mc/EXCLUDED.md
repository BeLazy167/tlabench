# jdanger-tla-mc: excluded, it is the same checker as tla-mc

`launchdarkly-labs/jdanger-tla-mc` is a copy of `ddalton/tla-mc`, not a separate checker. It builds and
runs, and it gives the same answers as the `tla-mc` adapter on the check models, so the benchmark
reports it once, as `tla-mc`.

## What was tried

- Its head is commit `90cb4b00d020b77f8806bb4bad61fd505c3d52d6` ("results: the lock-free seen set
  against main at 192 workers"). It has no tags; its `Cargo.toml` says `tla-mc` version `0.4.3`.
- That commit is an ancestor of tla-mc's `v0.4.3` tag (`9ae9caf`):
  `git merge-base --is-ancestor 90cb4b0 9ae9caf` exits 0. tla-mc `v0.4.3` holds it and 8 later commits
  (function hashing, `VIEW` hashing, results). The fork has no commit tla-mc lacks.
- It was built the same way as the tla-mc adapter: `git fetch --depth 1` of that commit, then
  `cargo build --release --locked` (the repository's `.cargo/config.toml` sets `target-cpu=native`).
  The build succeeded: `tla-mc 0.4.3 (no tag) (90cb4b00d020b77f8806bb4bad61fd505c3d52d6)`.
  The script and the adapter used are kept in `results/adapters/jdanger-tla-mc/` as
  `install.sh.tried` and `checker.toml.tried`, with `install.log`.
- It ran the ten check models at 1 and 4 workers with the same command as tla-mc
  (`-workers N -lib <CommunityModules>/modules -metadir {tmp}/states -config X.cfg X.tla`):
  `tlabench run --out results/adapters/jdanger-tla-mc --checkers jdanger-tla-mc --rounds 1
  --workers 1,4 --timeout 180 --models DiningPhilosophers,Queue,GameOfLife,Commit,TokenRing,FastPaxos,MCbtree,DieHard,Deadlock,ReplicatedLogLive`

## Result

`results/adapters/jdanger-tla-mc/compare-with-tla-mc.txt`, written by a script over both `runs.jsonl`
files: 19 of 20 runs give the same verdict and distinct count as tla-mc. Both pass the same 16 runs
with the same counts, both time out on FastPaxos, and both stop on ReplicatedLogLive with the same
output, byte for byte:

```
tla-mc: PROPERTY AllExtending: unsupported shape under []
```

The 20th run, GameOfLife at 1 worker, timed out at 180 s, where tla-mc passed in 105.9 s; the load
average was about 135 on 24 logical CPUs. Run again with a 600 s limit, it passed in 118.4 s with
65,536 distinct states (`results/adapters/jdanger-tla-mc/gameoflife-w1-600s/`). The difference is
time on a loaded machine, not behaviour.
