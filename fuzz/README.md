# Random specs with FuzzTLA

[FuzzTLA](https://github.com/tlaplus/model-checker-hardening) writes random TLA+ specs, runs each one through Java TLC and another checker, and compares the two verdicts. The 25 benchmark models cannot show what a checker does outside those models. This run tests more of the language, with small specs. It does not measure speed.

Igor Konnov, who maintains FuzzTLA, suggested this run.

## Results

2,000 specs per checker on 2026-12-21, at the versions in `results.json`, against the TLC 1.8.0 snapshot that FuzzTLA pins.

| Checker | Agree | Differ | Crash | What the differences are |
|---|---:|---:|---:|---|
| tla-ts | 1947 | 0 | 51 | none |
| manyan | 1946 | 0 | 51 | none |
| everystate | 1943 | 0 | 19 | none |
| tlx | 1902 | 0 | 71 | none |
| dive | 1785 | 1 | 205 | TLC stops on a large number and dive does not |
| tlc-rs | 1375 | 24 | 586 | mostly parse errors on specs TLC accepts |
| bbcvc-tla-rs | 1896 | 50 | 1 | mostly the error "The invariant of Inv is equal to FALSE" for an invariant that is not constant |
| taehoon-tla-rs | 1843 | 57 | 90 | one missed violation, `specs/Square.tla`, and errors on specs TLC accepts |
| diodor | 1756 | 177 | 12 | mostly parse errors on specs TLC accepts |
| fasttlc | 1740 | 207 | 0 | mostly a violation where TLC reports that the invariant is always FALSE |
| statehound | 839 | 209 | 926 | the same as fasttlc |

- "Differ" is not a count of bugs. One bug can cause many differences, and a different exit status for the same problem also counts.
- "Crash" means that the checker ended with an exit status FuzzTLA does not know. An evaluation error with exit status 255 counts, and so does a refusal such as dive's "unsupported". Java TLC itself ended that way on 52 to 57 of the specs.
- The rest of the 2,000 are specs where TLC gave no verdict to compare with.
- Four of the tlc-rs differences are liveness violations that TLC 1.8.0 does not report. TLC 1.7.4, the version tlc-rs ports, reports them too.
- The specs do not use the `Apalache` module, because most of these checkers do not support it. In a separate run of 200 specs with that module, tla-ts 0.0.22 refused 50. `specs/Recursive.tla` shows why.
- tiger-tla is not in this run because of its licence. The other checkers in the benchmark were not tried.

## Specs that show a bug

Each file in `specs/` is a short example of a bug from this work. Java TLC 1.8.0 gives the expected answer on all three.

| Spec | Checker | TLC | Checker's answer |
|---|---|---|---|
| `Square.tla` | taehoon-tla-rs v0.0.2 | invariant violated | no error, [taehoon1lee/tla-rs#7](https://github.com/taehoon1lee/tla-rs/issues/7) |
| `Nested.tla` | tlc-rs v0.4.0 | no error | internal error, "RefCell already borrowed", [samuraisatoshi/tlc-rs#119](https://github.com/samuraisatoshi/tlc-rs/issues/119) |
| `Recursive.tla` | tla-ts 0.0.22 | no error | parse error, [aidenybai/tla-ts#2501](https://github.com/aidenybai/tla-ts/issues/2501) |

## Run it again

You need the checkers from `bun tlabench.ts install`, a JDK, and a FuzzTLA checkout at the commit in `results.json`, built with `mvn -DskipTests package`.

```bash
bun tlabench.ts fuzz --fuzztla ../model-checker-hardening --out results/fuzz --entries 2000
```

The command writes `results.json`, one log per checker and FuzzTLA's own files to the `--out` folder. The published run used the same settings from a shell script. A full disk stopped it once, and FuzzTLA continued from its saved files, so a new run may not give exactly the same counts.
