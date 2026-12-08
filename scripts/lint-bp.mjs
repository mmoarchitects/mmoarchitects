// Fails on any width @media query other than max-width 767px / 1100px or min-width 1101px.
import fs from 'node:fs';
import path from 'node:path';
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (/\.astro$/.test(e.name)) {
      fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach((l, i) => {
        if (/@media[^{]*\((?:max|min)-width/.test(l) && !/(?:max-width:\s*(?:767|1100)px|min-width:\s*1101px)/.test(l)) {
          console.error(`${f}:${i + 1}: ${l.trim()}`);
          process.exitCode = 1;
        }
      });
    }
  }
}
walk('src');
