import fs from 'fs';
import path from 'path';

const root = path.resolve('src');
let filesChanged = 0;
let replacements = 0;

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walk(p);
      continue;
    }
    if (!/\.(tsx|ts|css)$/.test(ent.name)) continue;

    let s = fs.readFileSync(p, 'utf8');
    const before = s;

    // Black text on dark zinc-800 — primary CTAs must invert to light bg
    s = s.replaceAll(
      'dark:hover:bg-zinc-200 dark:bg-zinc-800 dark:text-black',
      'dark:bg-zinc-100 dark:text-black dark:hover:bg-white',
    );
    s = s.replaceAll('dark:bg-zinc-800 dark:text-black', 'dark:bg-zinc-100 dark:text-black');

    // Conflicting dark:bg-zinc-950 after intended invert
    s = s.replaceAll(
      'dark:bg-zinc-100 dark:text-black dark:hover:bg-white dark:bg-zinc-950',
      'dark:bg-zinc-100 dark:text-black dark:hover:bg-white',
    );
    s = s.replaceAll(
      'dark:hover:bg-white dark:bg-zinc-950 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white dark:bg-zinc-950',
      'text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white',
    );
    s = s.replaceAll(
      'hover:bg-black dark:hover:bg-white dark:bg-zinc-950 text-white',
      'hover:bg-black text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white',
    );

    // Light-mode white text on zinc-100 active tabs (invisible)
    s = s.replaceAll(
      'bg-zinc-100 dark:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black',
      'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black',
    );

    if (s !== before) {
      fs.writeFileSync(p, s);
      filesChanged += 1;
      console.log('fixed', path.relative(process.cwd(), p));
    }
  }
}

walk(root);
console.log(`DONE filesChanged=${filesChanged}`);
