# formal-verification: excluded, it is the earlier repository of fasttlc

`danialhasan/formal-verification` is the predecessor repository of `danialhasan/fasttlc`, not a
separate model checker. It builds and passes all 10 check models at 1 and 4 workers, so excluding it
avoids counting the same checker twice (same policy as `jdanger-tla-mc`).

## What was found

- Pinned tag tested: `v0.5.0-bitpack` (`ecedaaa3388da66ed988110d9b80b0cae5498e73`).
- Its binary reports itself as `everystate 0.4.1` because the repository started as a fork of
  everystate 0.4.1 with a bit-packed engine.
- Comparing its `engine/src` against `danialhasan/fasttlc`'s `src` at tag `v0.5.0` shows differences
  only in the program name (`everystate` instead of `fasttlc`) across 5 files.
- The benchmark already includes `danialhasan/fasttlc` at tag `v0.7.0` (`cf4fed28`), the newer
  release of the same checker.
- Prior run logs remain in `results/adapters/formal-verification/` (20 of 20 passed, matching
  `fasttlc`).
