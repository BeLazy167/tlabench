# ttla-aot: excluded, tiger-tla removed its `--aot` mode

`ttla-aot` ran tiger-tla (`voiys/tiger-tla`) with `--aot`, which wrote C for each model and compiled it with
`cc -O3`. The published times of this entry come from v0.14.0, the last release with that mode. The
default mode still takes part, as `ttla`.

## What was tried

- The release binary of v0.17.0 (`ecd346bff6949054f0065af2eea63f06bfbc3aa9`,
  `tiger-tla-x86_64-linux-musl.tar.gz`), with the command that this entry used, on `Queue`:
  `ttla --aot --aot-cache-dir /tmp/q/aot --no-aot-cache -workers 1 -config Queue.cfg Queue.tla`
- It stops before it reads the model, and prints its usage text after this line:

```
Error: unsupported option --aot
```

- `bun tlabench.ts run --checkers ttla-aot --rounds 1 --workers 1,4,8` with that binary: all 75 runs on the
  25 models stop this way, with exit status 1.
- Commit `8c3eb8911b0fbdc5cb50864f8a9377e7550f02c5` of 2026-12-18 ("retire aot_c_emit.zig and legacy --aot
  C-compiler plumbing") removed the mode and its options. v0.15.0 is the first release with that commit.
- `ttla --help` of v0.17.0 lists no other mode that builds a program per model.
