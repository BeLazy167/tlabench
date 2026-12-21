# Checker adapters

One folder per checker. The folder name is the checker's id.

```
checkers/<id>/checker.toml   how to run it and how to read its output
checkers/<id>/install.sh     how to install it at a pinned version
checkers/<id>/EXCLUDED.md    instead of the two files above, when the checker cannot take part
```

## install.sh

- Runs as `TOOLS=<abs path>/.tools/<id> CACHE=<abs path>/.cache bash install.sh`. `$TOOLS` exists and is
  the only place it writes (`$CACHE` is for downloads that several checkers share).
- Installs one pinned version: a release tag, a package version, or a full commit hash. Never a branch.
  Verify a downloaded binary with a SHA-256 where the project publishes one.
- Builds the way the project's own README says to build a release (for Rust, `cargo build --release`
  with the repository's lock file). Add no tuning flag the project does not document.
- May assume only these tools: bash, curl, git, tar, xz, unzip, make, gcc and g++, clang (installed in
  the Dockerfile; bare hosts may lack it), cmake, pkg-config, Node 26 with npm, Bun, and
  stable Rust (cargo). It downloads any other toolchain (Zig, Go, Lean, MoonBit, a JDK) into `$TOOLS`,
  pinned.
- Can run twice: the second run changes nothing and is fast.
- Ends by writing `$TOOLS/VERSION`, whose first line names the version and the commit.

## checker.toml

```toml
id = "example"                 # the folder name
name = "Example"               # as shown in the report
repo = "https://github.com/owner/example"
pinned = "v1.2.3 (abc1234)"    # what install.sh installs
language = "Rust"
engine = "interpreter"         # interpreter | jit | aot (builds a program per model)
workers = true                 # false when it has no worker option; it then runs with 1 only
run = ["{tools}/bin/example", "-workers", "{workers}", "-config", "{config}", "{module}"]

# Only for an aot engine whose build is a separate command. It runs before each timed run and is
# timed on its own, so the report can show the check alone and the build plus the check.
# prepare = ["{tools}/bin/example", "gen", "{module}", "{config}"]

# Override only the lines that differ from TLC's. Use JavaScript regular expressions
# without enclosing slashes or flags. The last match supplies the count.
# [parse]
# distinct  = '([\d,]+) distinct states found'    # first group: the count
# generated = '([\d,]+) states generated'
# ok        = 'No error has been found'           # printed when the check finishes with no violation
# invariant = 'Invariant \S+ is violated'
# deadlock  = 'Deadlock reached'
# liveness  = 'Temporal propert(?:y|ies) .*(?:was|were) violated'
```

Placeholders in `run` and `prepare`: `{tools}` is `.tools/<id>`, `{module}` and `{config}` are file
names (`Spec.tla`, `Spec.cfg`), `{name}` is the module name without `.tla`, `{workers}` is the worker
count, `{dir}` is the folder the command runs in (a fresh copy of the model's folder, made for each
run), and `{tmp}` is an empty folder for the checker's own files.

The command must do an exhaustive breadth-first check of the whole state space, with every state
reduction off unless the model's config asks for one, so that the distinct state count is TLC's.
It runs the checker binary itself, not a launcher script that starts it, when the package has both.

To set an environment variable, start `run` with `/usr/bin/env`, as in
`["/usr/bin/env", "TLX_CACHE={tmp}/cache", "{tools}/bin/tlx", ...]`. `env` replaces itself with the
checker, so no extra process is timed. Point any cache the checker keeps between runs at `{tmp}`, so
every timed run starts cold.

## Community modules and TLAPS library

Some models in `tlaplus/Examples` import modules from `tlaplus/CommunityModules` or `tlaplus/tlapm`
(`TLAPS.tla` and theorem modules), just as `tlaplus/Examples` CI does. TLC gets
`CommunityModules-deps.jar` plus `tlapm/library` on its class path (with `Bags.tla`, `FiniteSets.tla`,
and `RealTime.tla` excluded from `tlapm/library` so TLC's standard modules are not shadowed).
Every other checker gets the same chance: if it has a documented option for a library folder, its
`install.sh` runs `bash "$(dirname "$0")/../_tla-lib.sh"` to populate `$TOOLS/tla-library` (pinning
CommunityModules tag `202612160103`, commit `1208ecff78e617762ca5d85d2bcdd75a06cc7a13`, and tlapm
commit `342a744003437958b7c80e11933a8eb55b8f83e3`) and `run` passes that folder. A checker with no
such option runs as it ships.

## How a run is judged

`bun tlabench.ts run` compares the output with the model's entry in `models.toml`.

- `pass`: the verdict matches. For a correct model the distinct state count matches as well.
- `wrong`: the checker finished and gave another answer: a different count, a missed violation, or a
  violation on a correct model.
- `error`: the checker did not finish: a crash, a parse error, an unsupported construct.
- `timeout`: no result within the limit.

Only `pass` runs are timed in the report.

## EXCLUDED.md

A checker that cannot take part gets this file and no `checker.toml`. It states what was tried, with
the commit, the commands and the exact error output. "Its README says so" is not a reason.
