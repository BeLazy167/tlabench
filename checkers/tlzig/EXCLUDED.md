# tlzig: excluded

tlzig (https://github.com/pfeodrippe/tlzig) has a command that checks a `.tla` file with a `.cfg` file
(`tlzig --spec SPEC.tla --cfg CFG.cfg --max-states N`, IMPLEMENTATION.md section 9). It does not build on
Linux: its source assumes macOS.

Tried on 2026-12-19 at `56515faff4864031d45c342ce5d537f756677a54` (main, "Wip", 2026-09-05; the
repository has no tags). The Zig it pins (`build.zig.zon` `minimum_zig_version`,
`0.17.0-dev.1552+79dc16a0e`) is no longer on ziglang.org/builds. Three community mirrors
(zig.squirl.dev, zig.vortan.dev, zig.mirror.mschae23.de) serve the same file:

```
2e5f9330a587f521264fe6a2930b1aa725843dcaac27809499573223098397ed  zig-x86_64-linux-0.17.0-dev.1552+79dc16a0e.tar.xz
```

The build, as IMPLEMENTATION.md gives it, in the ReleaseFast mode its numbers use:

```
$ zig version
0.17.0-dev.1552+79dc16a0e
$ zig build -Doptimize=ReleaseFast
/…/zig/lib/std/c.zig:10682:12: error: dependency on libc must be explicitly specified in the build command
pub extern "c" fn fopen(noalias filename: [*:0]const u8, noalias modes: [*:0]const u8) ?*FILE;
           ^~~
Build Summary: 0/7 steps succeeded (3 failed)
+- install tlzig transitive failure
|  +- compile exe tlzig fast native 1 errors
```

The code calls libc, and `build.zig` never links it. On macOS every program links libc, so the error
does not happen there. To see whether that was the only problem, two local patches were tried. They are
not part of any adapter. With `.link_libc = true` on every module in `build.zig`:

```
src/module_loader.zig:142:20: error: type 'void' does not support field access
            if ((st.mode & std.c.S.IFMT) == std.c.S.IFDIR) {
                 ~~^~~~~
```

With the mode constants written as numbers, the same line still fails, because in this Zig `std.c.Stat`
is `void` on Linux:

```
src/module_loader.zig:142:20: error: type 'void' does not support field access
            if ((st.mode & 0o170000) == 0o040000) {
                 ~~^~~~~
```

Making it build would mean porting its module loader to Linux, which is a change to the checker, not to
the build. `src/checker.zig` also has macOS-only paths (`builtin.os.tag == .macos`) at lines 58–247.
