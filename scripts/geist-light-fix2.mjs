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
  [/from-zinc-100 to-indigo-600/g, 'from-zinc-900 to-zinc-800'],
  [/hover:from-zinc-100 hover:to-indigo-500/g, 'hover:from-zinc-800 hover:to-zinc-700'],
  [/shadow-purple-[^\s"'`]+/g, 'shadow-zinc-200'],
  [/accent-emerald-500/g, 'accent-blue-600'],
  [/bg-zinc-100 text-white/g, 'bg-zinc-900 text-white'],
  [/hover:bg-zinc-100 text-white/g, 'hover:bg-black text-white'],
];

let n = 0;
for (const f of walk('src')) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  for (const [re, to] of reps) s = s.replace(re, to);
  if (s !== before) {
    fs.writeFileSync(f, s);
    n++;
    console.log(path.relative(process.cwd(), f));
  }
}
console.log(`fixed ${n}`);
