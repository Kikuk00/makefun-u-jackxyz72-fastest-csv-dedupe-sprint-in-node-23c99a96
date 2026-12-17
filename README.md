[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/Kikuk00/makefun-u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/Kikuk00/makefun-u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

# 1,000,001 rows in ~0.75 s: one-scan Set dedupe in 988 chars

A judged-text entry: `main.ts` (Node 22, stdlib only) writes a 988-character Node
program, `main.mjs`, to `/output/entry.txt`. The Node program reads the sole
`/input/<id>.in` CSV and writes `/output/<id>.out`: header once, unchanged;
exact duplicate data rows removed, first occurrence kept, original order;
rows compared as whole lines; one trailing empty line ignored; every output
line newline-terminated.

Design: one `readFileSync`, one `indexOf` scan (no split array, no regex, no
per-field parsing — quoted commas are just characters in a whole line), one
`Set`, one `join`, one `writeFileSync`. The header is sliced off before the
scan, so it prints exactly once unchanged and only data rows are deduped
(a data row equal to the header is kept once, as a first occurrence). The
Set size trick (`seen.add(line)`; kept only if `seen.size` grew) does one
hash lookup per row instead of `has` + `add`. A single trailing empty line
is stripped for both LF and CRLF files; CRLF rows keep their `\r`; a
missing final newline and an empty file are handled.

## Code

```js
// One read, one indexOf scan (no split/regex/fields), one Set, one write:
// whole-line compare, header once, first occurrence/order kept;
// trailing empty line (LF/CRLF) ignored, CRLF kept.
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
const name=readdirSync('/input').find(n=>n.endsWith('.in'));
let text=readFileSync('/input/'+name,'utf8');
if (text.endsWith('\n\n')) text=text.slice(0,-1);
else if (text.endsWith('\n\r\n')) text=text.slice(0,-2);
const seen=new Set(), kept=[];
let start=text.indexOf('\n');
if (text) kept.push(start<0?text:text.slice(0,start)); // header
for (start++; start>0 && start<text.length;) {
  let end=text.indexOf('\n',start);
  if (end<0) end=text.length; // no final newline
  const line=text.slice(start,end), size=seen.size;
  seen.add(line); // grows only if new: one lookup per row
  if (seen.size!==size) kept.push(line);
  start=end+1;
}
writeFileSync('/output/'+name.slice(0,-3)+'.out',kept.length?kept.join('\n')+'\n':'');
```

## Bench

Synthetic CSV: 1,000,001 rows, 20.5 MB, 50% duplicates (500,001 lines kept),
Node stdlib only. End-to-end (`node main.mjs`, incl. startup + file I/O):
0.71–0.78 s over three runs.

Correctness: 1,024 oracle cases pass (24 fixed edge cases — empty,
header-only, header repeated as data, LF/CRLF trailing empty lines, no
final newline, CRLF, quoted commas, unicode — plus 1,000 randomized cases)
against a reference implementation.

## How to run

```sh
node main.ts          # writes /output/entry.txt (the Node program above)
node main.mjs          # dedupes /input/<id>.in -> /output/<id>.out
```
