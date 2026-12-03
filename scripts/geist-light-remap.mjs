/**
 * Remap common dark / funky Tailwind classes → Geist light equivalents.
 * Runs on src/components (and App.tsx). Skips layout/ (already rewritten).
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve('src');
const SKIP_DIRS = new Set(['layout', 'ui']);

const REPLACEMENTS = [
  // Backgrounds
  [/bg-slate-950\/80/g, 'bg-zinc-50/80'],
  [/bg-slate-950\/70/g, 'bg-zinc-50/70'],
  [/bg-slate-950\/60/g, 'bg-zinc-50/60'],
  [/bg-slate-950\/50/g, 'bg-zinc-50/50'],
  [/bg-slate-950\/40/g, 'bg-zinc-50/40'],
  [/bg-slate-950\/30/g, 'bg-white'],
  [/bg-slate-950/g, 'bg-zinc-50'],
  [/bg-slate-900\/95/g, 'bg-white/95'],
  [/bg-slate-900\/90/g, 'bg-white'],
  [/bg-slate-900\/80/g, 'bg-white'],
  [/bg-slate-900\/70/g, 'bg-white'],
  [/bg-slate-900\/60/g, 'bg-zinc-50'],
  [/bg-slate-900\/50/g, 'bg-zinc-50'],
  [/bg-slate-900\/40/g, 'bg-zinc-50'],
  [/bg-slate-900\/30/g, 'bg-zinc-50'],
  [/bg-slate-900/g, 'bg-white'],
  [/bg-slate-800\/90/g, 'bg-zinc-100'],
  [/bg-slate-800\/80/g, 'bg-zinc-100'],
  [/bg-slate-800\/60/g, 'bg-zinc-100'],
  [/bg-slate-800\/50/g, 'bg-zinc-100'],
  [/bg-slate-800/g, 'bg-zinc-100'],
  [/bg-slate-700/g, 'bg-zinc-200'],

  // Borders
  [/border-slate-800\/90/g, 'border-zinc-200'],
  [/border-slate-800\/80/g, 'border-zinc-200'],
  [/border-slate-800\/60/g, 'border-zinc-200'],
  [/border-slate-800/g, 'border-zinc-200'],
  [/border-slate-700\/80/g, 'border-zinc-200'],
  [/border-slate-700/g, 'border-zinc-300'],
  [/divide-slate-800\/60/g, 'divide-zinc-100'],
  [/divide-slate-800/g, 'divide-zinc-100'],

  // Text
  [/text-slate-100/g, 'text-zinc-900'],
  [/text-slate-200/g, 'text-zinc-800'],
  [/text-slate-300/g, 'text-zinc-700'],
  [/text-slate-400/g, 'text-zinc-500'],
  [/text-slate-500/g, 'text-zinc-500'],
  [/text-slate-600/g, 'text-zinc-400'],
  [/text-white(?![/\w-])/g, 'text-zinc-900'],

  // Funky accents → neutral / functional blue
  [/from-amber-500 to-orange-600/g, 'from-zinc-900 to-zinc-800'],
  [/from-amber-400 to-orange-500/g, 'from-zinc-800 to-zinc-700'],
  [/hover:from-amber-400 hover:to-orange-500/g, 'hover:from-zinc-800 hover:to-zinc-700'],
  [/bg-gradient-to-r from-amber-500\/20 to-orange-500\/10/g, 'bg-zinc-100'],
  [/bg-gradient-to-r from-emerald-950\/80 via-slate-900 to-slate-900/g, 'bg-white'],
  [/bg-gradient-to-br from-emerald-950\/80 via-slate-950 to-slate-950/g, 'bg-white'],
  [/bg-gradient-to-br from-sky-950\/70 via-slate-950 to-slate-950/g, 'bg-white'],
  [/bg-gradient-to-br from-amber-950\/60 via-slate-950 to-slate-950/g, 'bg-white'],
  [/bg-gradient-to-br from-purple-950\/60 via-slate-950 to-slate-950/g, 'bg-white'],
  [/bg-gradient-to-r from-emerald-950\/70 via-slate-900 to-slate-900/g, 'bg-white'],
  [/bg-gradient-to-tr from-emerald-600 to-emerald-400/g, 'bg-zinc-900'],
  [/bg-gradient-to-tr from-amber-500 to-indigo-600/g, 'bg-zinc-900'],
  [/from-amber-200 via-white to-amber-400/g, 'from-zinc-900 via-zinc-800 to-zinc-900'],
  [/bg-clip-text text-transparent/g, ''],

  [/border-amber-500\/40/g, 'border-zinc-200'],
  [/border-amber-500\/30/g, 'border-zinc-200'],
  [/border-amber-500\/20/g, 'border-zinc-200'],
  [/border-amber-400/g, 'border-zinc-300'],
  [/border-emerald-500\/80/g, 'border-zinc-300'],
  [/border-emerald-500\/40/g, 'border-zinc-200'],
  [/border-emerald-500\/30/g, 'border-zinc-200'],
  [/border-emerald-500\/20/g, 'border-zinc-200'],
  [/border-emerald-400/g, 'border-zinc-300'],
  [/border-purple-500\/40/g, 'border-zinc-200'],
  [/border-purple-500\/30/g, 'border-zinc-200'],
  [/border-sky-500\/40/g, 'border-zinc-200'],
  [/border-sky-500\/30/g, 'border-zinc-200'],
  [/border-rose-500\/40/g, 'border-red-200'],
  [/border-rose-500\/30/g, 'border-red-200'],

  [/bg-amber-500\/30/g, 'bg-zinc-100'],
  [/bg-amber-500\/20/g, 'bg-zinc-100'],
  [/bg-amber-500\/15/g, 'bg-zinc-100'],
  [/bg-amber-500\/10/g, 'bg-zinc-100'],
  [/bg-amber-500(?![/\w-])/g, 'bg-zinc-900'],
  [/bg-emerald-500\/20/g, 'bg-zinc-100'],
  [/bg-emerald-500\/30/g, 'bg-zinc-100'],
  [/bg-emerald-600/g, 'bg-zinc-900'],
  [/bg-emerald-400/g, 'bg-zinc-700'],
  [/bg-purple-600\/30/g, 'bg-zinc-100'],
  [/bg-purple-600\/20/g, 'bg-zinc-100'],
  [/bg-purple-500\/20/g, 'bg-zinc-100'],
  [/bg-sky-500\/20/g, 'bg-zinc-100'],
  [/bg-sky-950/g, 'bg-zinc-100'],
  [/bg-rose-950\/60/g, 'bg-red-50'],
  [/bg-rose-950\/50/g, 'bg-red-50'],
  [/bg-rose-950\/40/g, 'bg-red-50'],
  [/bg-rose-900\/60/g, 'bg-red-50'],
  [/bg-rose-900/g, 'bg-red-50'],
  [/bg-rose-500\/10/g, 'bg-red-50'],
  [/bg-rose-500/g, 'bg-red-500'],
  [/hover:bg-amber-500\/30/g, 'hover:bg-zinc-100'],
  [/hover:bg-amber-500\/20/g, 'hover:bg-zinc-100'],
  [/hover:bg-amber-500(?![/\w-])/g, 'hover:bg-zinc-800'],
  [/hover:bg-purple-600\/30/g, 'hover:bg-zinc-100'],
  [/hover:bg-rose-900\/60/g, 'hover:bg-red-50'],
  [/hover:bg-rose-900/g, 'hover:bg-red-50'],
  [/hover:bg-rose-500\/10/g, 'hover:bg-red-50'],
  [/hover:bg-slate-800/g, 'hover:bg-zinc-100'],
  [/hover:bg-slate-700/g, 'hover:bg-zinc-200'],

  [/text-amber-400/g, 'text-zinc-700'],
  [/text-amber-300/g, 'text-zinc-800'],
  [/text-amber-200/g, 'text-zinc-800'],
  [/text-emerald-400/g, 'text-zinc-700'],
  [/text-emerald-300/g, 'text-zinc-700'],
  [/text-emerald-200/g, 'text-zinc-600'],
  [/text-purple-400/g, 'text-zinc-600'],
  [/text-purple-300/g, 'text-zinc-700'],
  [/text-sky-400/g, 'text-zinc-600'],
  [/text-sky-300/g, 'text-zinc-700'],
  [/text-sky-200/g, 'text-zinc-700'],
  [/text-rose-400/g, 'text-red-600'],
  [/text-rose-300/g, 'text-red-600'],
  [/text-rose-100/g, 'text-red-700'],
  [/hover:text-amber-400/g, 'hover:text-zinc-900'],
  [/hover:text-amber-300/g, 'hover:text-zinc-900'],
  [/hover:text-amber-200/g, 'hover:text-zinc-900'],
  [/hover:text-emerald-300/g, 'hover:text-zinc-900'],
  [/hover:text-purple-300/g, 'hover:text-zinc-900'],
  [/hover:text-sky-300/g, 'hover:text-zinc-900'],
  [/hover:text-rose-100/g, 'hover:text-red-700'],
  [/hover:text-white/g, 'hover:text-zinc-900'],
  [/hover:text-slate-200/g, 'hover:text-zinc-800'],
  [/hover:text-slate-950/g, 'hover:text-white'],
  [/group-hover:text-amber-400/g, 'group-hover:text-zinc-900'],
  [/group-hover:text-amber-300/g, 'group-hover:text-zinc-900'],
  [/group-hover:text-emerald-300/g, 'group-hover:text-zinc-900'],
  [/group-hover:text-purple-300/g, 'group-hover:text-zinc-900'],
  [/group-hover:text-sky-300/g, 'group-hover:text-zinc-900'],
  [/group-hover:text-slate-950/g, 'group-hover:text-white'],
  [/group-hover:text-slate-200/g, 'group-hover:text-zinc-800'],

  [/shadow-amber-500\/20/g, 'shadow-zinc-200'],
  [/shadow-emerald-500\/25/g, 'shadow-zinc-200'],
  [/shadow-emerald-950/g, 'shadow-zinc-200'],
  [/ring-emerald-500\/30/g, 'ring-zinc-200'],
  [/ring-2 ring-emerald-500\/30/g, 'ring-1 ring-zinc-200'],
  [/selection:bg-amber-500 selection:text-slate-950/g, 'selection:bg-blue-100 selection:text-zinc-900'],
];

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name) || name === 'node_modules') continue;
      walk(p, out);
    } else if (/\.(tsx|ts|jsx|js)$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

const files = [
  ...walk(path.join(ROOT, 'components')),
  path.join(ROOT, 'App.tsx'),
  path.join(ROOT, 'app', 'page.tsx'),
];

let changed = 0;
for (const file of files) {
  if (!fs.existsSync(file)) continue;
  // skip already-rewritten layout
  if (file.includes(`${path.sep}layout${path.sep}`)) continue;
  let src = fs.readFileSync(file, 'utf8');
  const before = src;
  for (const [re, to] of REPLACEMENTS) src = src.replace(re, to);
  // clean double spaces left by empty replacements
  src = src.replace(/className="([^"]*)"/g, (_, cls) => {
    const cleaned = cls.replace(/\s{2,}/g, ' ').trim();
    return `className="${cleaned}"`;
  });
  if (src !== before) {
    fs.writeFileSync(file, src);
    changed += 1;
    console.log('updated', path.relative(process.cwd(), file));
  }
}
console.log(`Done. ${changed} files updated.`);
