# tla2: excluded

tla2 (https://github.com/joweeba/tla2, "TLA2 0.9.1" by Andrew Yates) has a `tla2 check` command for
`.tla` files. It cannot be built here, because the workspace depends on three git repositories that no
longer exist.

Tried on 2026-12-19 at `5e828d3fa53a3b9a13d85c2386a4ff138baccb54` (main, "Complete dpub release
artifacts for tla2 0.9.1"). The repository has no tags and no GitHub releases, and crates.io has no
`tla2` or `tla-check` crate. The build command is the one the README gives, with the lock file:

```
$ cargo build --release -p tla-cli --locked
    Updating git repository `https://github.com/andrewdyates/tMIR.git`
warning: spurious network error (3 tries remaining): unexpected http status code: 404; class=Http (34)
warning: spurious network error (2 tries remaining): unexpected http status code: 404; class=Http (34)
warning: spurious network error (1 try remaining): unexpected http status code: 404; class=Http (34)
error: failed to load source for dependency `tmir`

Caused by:
  unable to update https://github.com/andrewdyates/tMIR.git?rev=02b4f872948b67fe61632765c31542da7166dfe4#02b4f872
...
Caused by:
  unexpected http status code: 404; class=Http (34)
```

`Cargo.toml` takes `z4-*` from `https://github.com/andrewdyates/z4`, `tmir` from
`https://github.com/andrewdyates/tMIR.git` and `llvm2-*` from `https://github.com/andrewdyates/LLVM2.git`.
All three are gone:

```
$ git ls-remote https://github.com/andrewdyates/z4
remote: Repository not found.
fatal: repository 'https://github.com/andrewdyates/z4/' not found
$ git ls-remote https://github.com/andrewdyates/tMIR
remote: Repository not found.
$ git ls-remote https://github.com/andrewdyates/LLVM2
remote: Repository not found.
$ gh api repos/andrewdyates/tla2
{"message":"Not Found", ... "status":"404"}
```

Cargo resolves the whole workspace before it builds one package, so `-p tla-cli` needs them as well.
The repository has no vendored copy (`crates/tla-z4`, `crates/tla-tmir` and `crates/tla-llvm2` are
tla2's own wrappers that depend on them).
