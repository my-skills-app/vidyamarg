/**
 * 1) Add dark: counterparts for common zinc light classes
 * 2) Normalize oversized radii toward Geist 6/12px
 * 3) Neutralize leftover colorful accents
 */
import fs from 'fs';
import path from 'path';

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === 'ui' || name === 'theme') continue;
      walk(p, out);
    } else if (/\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

function addDarkPair(cls, darkCls, s) {
  // Avoid double-adding
  const re = new RegExp(`(?<!dark:)\\b${cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b(?!\\S*dark:)`, 'g');
  return s.replace(re, (match, offset, full) => {
    // if already has dark: nearby in same class token cluster, skip naive — check next 40 chars
    const slice = full.slice(offset, offset + match.length + 48);
    if (slice.includes(`dark:${darkCls}`) || slice.includes('dark:bg-') && match.startsWith('bg-')) {
      // still add if this specific dark pair missing
    }
    if (full.slice(Math.max(0, offset - 20), offset + match.length + 40).includes(`dark:${darkCls}`)) {
      return match;
    }
    return `${match} dark:${darkCls}`;
  });
}

const DARK_PAIRS = [
  ['bg-zinc-50', 'bg-black'],
  ['bg-zinc-100', 'bg-zinc-900'],
  ['bg-zinc-200', 'bg-zinc-800'],
  ['bg-white', 'bg-zinc-950'],
  ['bg-white/95', 'bg-zinc-950/95'],
  ['text-zinc-900', 'text-zinc-50'],
  ['text-zinc-800', 'text-zinc-100'],
  ['text-zinc-700', 'text-zinc-200'],
  ['text-zinc-600', 'text-zinc-300'],
  ['text-zinc-500', 'text-zinc-400'],
  ['text-zinc-400', 'text-zinc-500'],
  ['border-zinc-200', 'border-zinc-800'],
  ['border-zinc-300', 'border-zinc-700'],
  ['divide-zinc-100', 'divide-zinc-800'],
  ['divide-zinc-200', 'divide-zinc-800'],
  ['hover:bg-zinc-50', 'hover:bg-zinc-900'],
  ['hover:bg-zinc-100', 'hover:bg-zinc-800'],
  ['hover:text-zinc-900', 'hover:text-zinc-50'],
  ['hover:text-zinc-800', 'hover:text-zinc-100'],
  ['placeholder-zinc-400', 'placeholder-zinc-500'],
  ['ring-zinc-200', 'ring-zinc-800'],
  ['shadow-zinc-200', 'shadow-black/40'],
];

const COLOR_NEUTRAL = [
  [/bg-green-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-green-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-green-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-yellow-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-yellow-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-yellow-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-lime-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-lime-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/bg-orange-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-orange-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-orange-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-amber-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-amber-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-amber-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-emerald-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-emerald-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-emerald-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-sky-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-sky-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-sky-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-cyan-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-cyan-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/bg-teal-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-teal-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/bg-indigo-[^\s"'`]+/g, 'bg-zinc-900 dark:bg-zinc-100'],
  [/text-indigo-[^\s"'`]+/g, 'text-zinc-700 dark:text-zinc-300'],
  [/from-indigo-[^\s"'`]+/g, 'from-zinc-800'],
  [/to-indigo-[^\s"'`]+/g, 'to-zinc-700'],
  [/bg-rose-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-rose-[^\s"'`]+/g, 'text-red-600 dark:text-red-400'],
  [/border-rose-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-purple-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-purple-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/border-purple-[^\s"'`]+/g, 'border-zinc-200 dark:border-zinc-800'],
  [/bg-fuchsia-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-fuchsia-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
  [/bg-violet-[^\s"'`]+/g, 'bg-zinc-100 dark:bg-zinc-900'],
  [/text-violet-[^\s"'`]+/g, 'text-zinc-600 dark:text-zinc-400'],
];

const RADIUS = [
  // Buttons & controls → 6px (rounded-md)
  [/rounded-3xl/g, 'rounded-xl'],
  [/rounded-2xl/g, 'rounded-lg'],
  // keep rounded-full for avatars/dots
];

let changed = 0;
for (const file of walk('src')) {
  let s = fs.readFileSync(file, 'utf8');
  const before = s;

  for (const [re, to] of COLOR_NEUTRAL) s = s.replace(re, to);
  for (const [re, to] of RADIUS) s = s.replace(re, to);

  // Primary buttons that used colorful bg → black/white neutral
  s = s.replace(/bg-zinc-900 text-white/g, 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black');
  s = s.replace(/hover:bg-black/g, 'hover:bg-black dark:hover:bg-white');
  s = s.replace(/hover:bg-zinc-800 text-white/g, 'hover:bg-zinc-800 text-white dark:hover:bg-zinc-200 dark:text-black');

  for (const [light, dark] of DARK_PAIRS) {
    s = addDarkPair(light, dark, s);
  }

  // cleanup duplicated dark pairs
  s = s.replace(/(dark:bg-black)(\s+\1)+/g, '$1');
  s = s.replace(/(dark:bg-zinc-950)(\s+\1)+/g, '$1');
  s = s.replace(/(dark:text-zinc-50)(\s+\1)+/g, '$1');
  s = s.replace(/(dark:border-zinc-800)(\s+\1)+/g, '$1');
  s = s.replace(/className="([^"]*)"/g, (_, cls) => `className="${cls.replace(/\s{2,}/g, ' ').trim()}"`);

  if (s !== before) {
    fs.writeFileSync(file, s);
    changed++;
    console.log(path.relative(process.cwd(), file));
  }
}
console.log(`polished ${changed} files`);
