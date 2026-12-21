# spectacle: excluded

Spectacle (https://github.com/will62794/spectacle) is a browser app for exploring TLA+ specs. Its
interpreter, `js/eval.js`, can run under Node. But the repository has no command that checks a `.tla`
file with a `.cfg` file, and its JavaScript has no `.cfg` reader and no deadlock check.

Tried on 2026-12-19 at `8193eb02717a90a64cfe5b03f40d90c2b4bc18a2` (master; the repository has no tags
or releases), after `npm install`.

The repository's only Node entry point, `js/main.js`, is a stub ("TODO: See if all of this stuff can run
fully locally"):

```
$ cd js && node main.js
hello
[class Parser] { Language: [class Language] }
/…/spectacle/js/main.js:27
console.log(Eval.jjjj())
                 ^
TypeError: Eval.jjjj is not a function
```

`eval.js` exports nothing; the browser loads it with a `<script>` tag. A loader written for this test
(below) puts it in Node's global scope, as `index.html` does. It sets the two browser globals that
`eval.js` reads (`enableEvalTracing`, `languageName`), and calls the BFS that the app and
`js/benchmark.js` call: `TlaInterpreter.computeReachableStates`. The constant values are passed by hand,
because nothing in spectacle reads a `.cfg`. In the app, the user types each constant into the Config tab.

```
$ node spectacle-probe.js <spectacle> DiningPhilosophers.tla N=5
58 distinct states, 21715 ms
$ time node spectacle-probe.js <spectacle> Queue.tla 'Items={a,b,c}' Capacity=4
real    5m1.284s        (stopped by `timeout 300`, no result)
```

58 is TLC's count for DiningPhilosophers. Queue does not finish: its `.cfg` bounds the search with
`CONSTRAINT ReceivedIsBounded`, and `computeReachableStates` has no constraint parameter.

What a `.cfg` asks for and spectacle lacks (`grep -rn 'INVARIANT\|\.cfg\|deadlock' js/*.js` finds
nothing):

- No `.cfg` parser. CONSTANTS, INIT/NEXT/SPECIFICATION, INVARIANT, PROPERTY, CONSTRAINT and SYMMETRY
  have no reader. `computeReachableStates` always uses the definitions named `Init` and `Next`.
- One invariant expression per run, which the app's "Check Invariant" button passes in. It is checked on
  successor states only, not on initial states.
- No deadlock check and no temporal properties.

An adapter would have to supply all of that in its own code, so the benchmark would measure that code
and not spectacle.

The loader, `spectacle-probe.js`, run as `node spectacle-probe.js <spectacle dir> <spec.tla> NAME=VALUE...`:

```js
// Probe: can spectacle's eval.js run under Node on a .tla file? argv: spectacleDir spec.tla NAME=VALUE...
const fs = require('fs'), vm = require('vm'), path = require('path');
const [dir, specFile, ...consts] = process.argv.slice(2);
const js = path.join(dir, 'js');
globalThis._ = require(path.join(js, 'lib/lodash.min.js'));
const load = f => vm.runInThisContext(fs.readFileSync(path.join(js, f), 'utf8'), { filename: f });
vm.runInThisContext('var enableEvalTracing = false; var languageName = "tlaplus";'); load('hash-sum/hash-sum.js'); load('eval.js');
const TreeSitter = require(path.join(js, 'tree-sitter.js'));
(async () => {
  await TreeSitter.init({ locateFile: f => path.join(js, f) });
  globalThis.parser = new TreeSitter();
  const lang = await TreeSitter.Language.load(path.join(js, 'tree-sitter-tlaplus.wasm'));
  parser.setLanguage(lang);
  vm.runInThisContext('parser = globalThis.parser');
  const spec = new TLASpec(fs.readFileSync(specFile, 'utf8'), path.dirname(specFile));
  globalThis.fetch = async u => ({ text: async () => fs.readFileSync(u.replace(/^file:\/\//, ''), 'utf8') });
  await spec.parse();
  const constvals = {};
  for (const kv of consts) {
    const [k, v] = kv.split('=');
    const ctx = new Context(null, new TLAState({}), spec.spec_obj.op_defs, {}, constvals);
    ctx.evalModelVals = true;
    constvals[k] = evalExprStrInContext(ctx, v);
  }
  const t0 = Date.now();
  const r = new TlaInterpreter().computeReachableStates(spec.spec_obj, constvals, undefined, spec);
  console.log(`${r.numStatesExplored} distinct states, ${Date.now() - t0} ms`);
})().catch(e => { console.error('ERROR', e); process.exit(1); });
```
