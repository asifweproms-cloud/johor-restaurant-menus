// Images and hero videos are stored base64-encoded under assets/**.b64 so
// the repo can be pushed through text-only tooling; decode them into
// public/ at dev/build time. Existing files are overwritten with identical
// content.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
let n = 0;
for (const kind of ['images', 'videos']) {
  const srcRoot = join(process.cwd(), 'assets', kind);
  if (!existsSync(srcRoot)) continue;
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.b64')) {
        const rel = relative(srcRoot, p).replace(/\.b64$/, '');
        const out = join(process.cwd(), 'public', kind, rel);
        mkdirSync(dirname(out), { recursive: true });
        writeFileSync(out, Buffer.from(readFileSync(p, 'utf8').replace(/\s/g, ''), 'base64'));
        n++;
      }
    }
  };
  walk(srcRoot);
}
console.log(`decode-assets: wrote ${n} files to public/`);
