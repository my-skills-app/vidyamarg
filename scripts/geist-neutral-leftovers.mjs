import fs from 'fs';
import path from 'path';

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === 'ui') continue;
      walk(p, out);
    } else if (/\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

const reps = [
  [/bg-gradient-to-[^\s"'`]*\s+from-[^\s"'`]+\s+(via-[^\s"'`]+\s+)?to-[^\s"'`]+/g, 'bg-[var(--vm-surface)]'],
  [/from-zinc-100 to-teal-[^\s"'`]+/g, 'from-zinc-900 to-zinc-800'],
  [/from-zinc-100 to-orange-[^\s"'`]+/g, 'from-zinc-900 to-zinc-800'],
  [/hover:from-zinc-100 hover:to-(teal|orange)-[^\s"'`]+/g, 'hover:from-zinc-800 hover:to-zinc-700'],
  [/to-teal-[^\s"'`]+/g, 'to-zinc-800'],
  [/to-orange-[^\s"'`]+/g, 'to-zinc-800'],
  [/via-sky-950\/[^\s"'`]+/g, 'via-[var(--vm-surface-2)]'],
  [/via-indigo-950\/[^\s"'`]+/g, 'via-[var(--vm-surface-2)]'],
  [/border-indigo-500\/[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/border-teal-500\/[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/border-cyan-500\/[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/ring-amber-500\/[^\s"'`]+/g, 'ring-zinc-300 dark:ring-zinc-700'],
  [/focus:ring-amber-500\/[^\s"'`]+/g, 'focus:ring-blue-500/20'],
  [/placeholder-amber-500\/[^\s"'`]+/g, 'placeholder-zinc-400'],
  [/hover:border-indigo-500\/[^\s"'`]+/g, 'hover:border-zinc-300 dark:hover:border-zinc-600'],
];

let n = 0;
for (const f of walk('src')) {
  let s = fs.readFileSync(f, 'utf8');
  const b = s;
  for (const [re, to] of reps) s = s.replace(re, to);
  if (s !== b) {
    fs.writeFileSync(f, s);
    n++;
    console.log(path.relative(process.cwd(), f));
  }
}
console.log(`cleaned ${n}`);
