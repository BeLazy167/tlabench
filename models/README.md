# Local models

- `philosophers7/`: `Philosophers.tla` copied unchanged from aidenybai/tla-ts at 82f0499
  (`packages/tla-ts/benchmarks/philosophers`). The config sets `Count = 7` where the original sets 5.
  14,267,241 distinct states, the largest model of the set.
  tla-ts is MIT licensed; its licence text is in `philosophers7/LICENSE-tla-ts`.
- `deadlock/`: two processes take two locks in opposite order. Written for this benchmark, because
  the pinned tlaplus/Examples has no small model whose expected result is a deadlock.
