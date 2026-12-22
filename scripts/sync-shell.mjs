/* ==========================================================================
   sync-shell.mjs — one menu and one footer for the whole site

   Rewrites what sits between these markers in every page, from siteNav() and
   siteFooter() in lib/site-shell.mjs:

     <!-- shell:nav active=research -->  …  <!-- /shell:nav -->
     <!-- shell:foot -->                 …  <!-- /shell:foot -->

   Options live in the opening marker:
     active=<key>          the menu item for this page (keys are in site-shell)
     kind=home|app         the home page's own links, or the platform app's
     cta="href|text|arrow" a different button at the end of the pill
     email=<address>       foot: an Email link in the Connect column
   Anything between <!-- lead --> and <!-- /lead --> in a footer is kept.

     node scripts/sync-shell.mjs           write
     node scripts/sync-shell.mjs --check   list pages that are out of date
   ========================================================================== */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteNav, siteFooter } from './lib/site-shell.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '*.html'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const options = (text) =>
  Object.fromEntries([...text.matchAll(/([a-z]+)=(?:"([^"]*)"|(\S+))/g)].map((m) => [m[1], m[2] ?? m[3]]));

let pages = 0, changed = 0;
for (const file of files) {
  const before = readFileSync(join(ROOT, file), 'utf8');
  if (!before.includes('<!-- shell:nav')) continue;
  pages++;
  const depth = file.split('/').length - 1;
  const after = before
    .replace(/(<!-- shell:nav(.*?)-->)[\s\S]*?(<!-- \/shell:nav -->)/, (_, open, opts, close) => {
      const o = options(opts);
      return `${open}\n${siteNav({ depth, active: o.active, kind: o.kind, cta: o.cta?.split('|') })}\n${close}`;
    })
    .replace(/(<!-- shell:foot(.*?)-->)([\s\S]*?)(<!-- \/shell:foot -->)/, (_, open, opts, old, close) => {
      const o = options(opts);
      const lead = old.match(/ *<!-- lead -->[\s\S]*?<!-- \/lead -->\n/)?.[0] ?? '';
      return `${open}\n${siteFooter({ depth, lead, connect: o.email ? [[`mailto:${o.email}`, 'Email']] : [] })}\n${close}`;
    });
  if (after === before) continue;
  changed++;
  if (check) console.log('out of date:', file);
  else writeFileSync(join(ROOT, file), after);
}
console.log(`${pages} pages, ${changed} ${check ? 'out of date' : 'updated'}`);
if (check && changed) process.exitCode = 1;
