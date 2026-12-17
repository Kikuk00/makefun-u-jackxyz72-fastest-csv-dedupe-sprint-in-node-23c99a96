import { mkdirSync, writeFileSync } from 'node:fs';

// Judged-text entry: writes the 988-character Node dedupe program below
// to entry.txt (gate: 1-1000 chars). One read, one indexOf scan, one Set
// (size-growth trick = one hash lookup per row), one join, one write.
// Whole-line compare; the header is taken separately so it prints once
// unchanged and only data rows are deduped; a single trailing empty
// line (LF or CRLF) is ignored; CRLF rows keep their \r.
const program = `// One read, one indexOf scan (no split/regex/fields), one Set, one write:
// whole-line compare, header once, first occurrence/order kept;
// trailing empty line (LF/CRLF) ignored, CRLF kept.
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
const name=readdirSync('/input').find(n=>n.endsWith('.in'));
let text=readFileSync('/input/'+name,'utf8');
if (text.endsWith('\\n\\n')) text=text.slice(0,-1);
else if (text.endsWith('\\n\\r\\n')) text=text.slice(0,-2);
const seen=new Set(), kept=[];
let start=text.indexOf('\\n');
if (text) kept.push(start<0?text:text.slice(0,start)); // header
for (start++; start>0 && start<text.length;) {
  let end=text.indexOf('\\n',start);
  if (end<0) end=text.length; // no final newline
  const line=text.slice(start,end), size=seen.size;
  seen.add(line); // grows only if new: one lookup per row
  if (seen.size!==size) kept.push(line);
  start=end+1;
}
writeFileSync('/output/'+name.slice(0,-3)+'.out',kept.length?kept.join('\\n')+'\\n':'');
`;

if (program.length !== 988) {
  throw new Error(`entry program must be 988 chars, got ${program.length}`);
}

const dir = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || '/output';
mkdirSync(dir, { recursive: true });
writeFileSync(dir + '/entry.txt', program);
