// Images are stored base64-encoded under assets/images/**.b64 so the repo
// can be pushed through text-only tooling; decode them into public/ at
// dev/build time. If public/images already exists with files, this is a
// no-op refresh (files are overwritten with identical content).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
const srcRoot = join(process.cwd(), 'assets', 'images');
if (!existsSync(srcRoot)) { console.log('decode-images: no assets/images, skipping'); process.exit(0); }
let n = 0;
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.b64')) {
      const rel = relative(srcRoot, p).replace(/\.b64$/, '');
      const out = join(process.cwd(), 'public', 'images', rel);
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, Buffer.from(readFileSync(p, 'utf8').replace(/\s/g, ''), 'base64'));
      n++;
    }
  }
};
walk(srcRoot);
console.log(`decode-images: wrote ${n} images to public/images`);
