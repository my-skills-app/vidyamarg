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
  [/bg-zinc-900((?:\s+[\w:/\[\]\-%\.]+)*)\s+text-zinc-900/g, 'bg-zinc-900$1 text-white'],
  [/bg-zinc-900 hover:bg-emerald-500/g, 'bg-zinc-900 hover:bg-zinc-800'],
  [/hover:bg-emerald-500/g, 'hover:bg-zinc-800'],
  [/bg-emerald-500/g, 'bg-zinc-900'],
  [/bg-emerald-700\/80/g, 'bg-zinc-700'],
  [/bg-emerald-950\/40/g, 'bg-zinc-100'],
  [/bg-emerald-950/g, 'bg-zinc-100'],
  [/border-emerald-500\/60/g, 'border-zinc-300'],
  [/border-emerald-500\/50/g, 'border-zinc-300'],
  [/focus:border-emerald-500\/60/g, 'focus:border-blue-500'],
  [/focus:border-emerald-500\/50/g, 'focus:border-blue-500'],
  [/focus:border-emerald-500/g, 'focus:border-blue-500'],
  [/focus:border-amber-500/g, 'focus:border-blue-500'],
  [/text-emerald-500/g, 'text-zinc-600'],
  [/text-emerald-600/g, 'text-zinc-700'],
  [/ring-emerald-400\/40/g, 'ring-zinc-300'],
  [/shadow-emerald-500\/30/g, 'shadow-zinc-200'],
  [/from-emerald-600 to-teal-600/g, 'from-zinc-900 to-zinc-800'],
  [/hover:from-emerald-500 hover:to-teal-500/g, 'hover:from-zinc-800 hover:to-zinc-700'],
  [/from-emerald-950\/60 via-slate-900 to-slate-900/g, 'from-zinc-50 via-white to-white'],
  [/from-emerald-950\/40 via-slate-900 to-slate-900/g, 'from-zinc-50 via-white to-white'],
  [/from-slate-900 via-slate-900 to-emerald-950\/40/g, 'from-white via-white to-zinc-50'],
  [/text-slate-950/g, 'text-white'],
  [/placeholder-slate-500/g, 'placeholder-zinc-400'],
  [/border-emerald-[^\s"'`]+/g, 'border-zinc-300'],
  [/text-emerald-[^\s"'`]+/g, 'text-zinc-600'],
  [/bg-emerald-[^\s"'`]+/g, 'bg-zinc-100'],
  [/from-emerald-[^\s"'`]+/g, 'from-zinc-100'],
  [/to-emerald-[^\s"'`]+/g, 'to-zinc-100'],
  [/via-emerald-[^\s"'`]+/g, 'via-zinc-100'],
  [/ring-emerald-[^\s"'`]+/g, 'ring-zinc-200'],
  [/shadow-emerald-[^\s"'`]+/g, 'shadow-zinc-200'],
  [/bg-purple-[^\s"'`]+/g, 'bg-zinc-100'],
  [/text-purple-[^\s"'`]+/g, 'text-zinc-600'],
  [/border-purple-[^\s"'`]+/g, 'border-zinc-200'],
  [/from-purple-[^\s"'`]+/g, 'from-zinc-100'],
  [/to-purple-[^\s"'`]+/g, 'to-zinc-100'],
  [/via-purple-[^\s"'`]+/g, 'via-zinc-100'],
  [/bg-amber-500(?![/\w-])/g, 'bg-zinc-900'],
  [/text-amber-[^\s"'`]+/g, 'text-zinc-700'],
  [/border-amber-[^\s"'`]+/g, 'border-zinc-200'],
  [/from-amber-[^\s"'`]+/g, 'from-zinc-100'],
  [/to-amber-[^\s"'`]+/g, 'to-zinc-100'],
  [/via-amber-[^\s"'`]+/g, 'via-zinc-100'],
  [/bg-amber-[^\s"'`]+/g, 'bg-zinc-100'],
  [/via-slate-900/g, 'via-white'],
  [/to-slate-900/g, 'to-white'],
  [/from-slate-900/g, 'from-white'],
  [/bg-slate-900/g, 'bg-white'],
  [/bg-slate-950/g, 'bg-zinc-50'],
  [/border-slate-[^\s"'`]+/g, 'border-zinc-200'],
  [/text-slate-100/g, 'text-zinc-900'],
  [/text-slate-200/g, 'text-zinc-800'],
  [/text-slate-300/g, 'text-zinc-700'],
  [/text-slate-400/g, 'text-zinc-500'],
];

let n = 0;
for (const f of walk('src')) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  for (const [re, to] of reps) s = s.replace(re, to);
  // second pass for remaining invisible combos
  s = s.replace(/bg-zinc-900((?:\s+[\w:/\[\]\-%\.]+)*)\s+text-zinc-900/g, 'bg-zinc-900$1 text-white');
  if (s !== before) {
    fs.writeFileSync(f, s);
    n++;
    console.log(path.relative(process.cwd(), f));
  }
}
console.log(`fixed ${n} files`);
