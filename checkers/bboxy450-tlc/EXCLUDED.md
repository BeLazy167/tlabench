# bboxy450-tlc: excluded

bboxy450-tlc (https://github.com/bboxy450/bboxy450-tlc) is a Rust library. It checks models that are
written as Rust values (`Model`, `Variable`, `Action`, `Expr`). It has no command that reads a `.tla`
file or a `.cfg` file. It writes `.tla` and `.cfg` files, so that Java TLC can check the same model.

Tried on 2026-12-19 at `842412003c27b0f993b6fe3565c3ba6d3d4da017` (main; the last tag is v0.1.1):

```
$ cargo build --release --locked
   Compiling bboxy450-tlc v0.1.1
    Finished `release` profile [optimized] target(s) in 47.44s
$ cargo build --release --locked --examples
    Finished `release` profile [optimized] target(s) in 17.18s
```

The build makes no binary, only the library. The only program in the repository is
`examples/verify.rs`, whose usage line is `usage: verify OUTPUT_DIRECTORY`. It takes no spec. Given the
arguments of a TLC run, it treats the first one as an output folder and writes its own 12 built-in models:

```
$ target/release/examples/verify -config DiningPhilosophers.cfg DiningPhilosophers.tla; echo "exit $?"
exit 0
$ ls ./-config
BrokenCheckpointFence.cfg  BrokenCheckpointFence.tla  ...  Counter.tla  ...  manifest.tsv
```

`src/lib.rs` line 9 calls the accepted input "the Yarn finite integer/Boolean expression subset, not a
parser". Neither the library nor the example has a `.tla` parser.
