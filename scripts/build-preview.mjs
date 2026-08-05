/* Builds a single self-contained preview.html from src/index.html:
   inlines the compiled CSS, app.js, and the portrait images (as data URIs)
   so the file renders anywhere with no server, build step or asset folder.
   Run:  node scripts/build-preview.mjs   (after the tailwind build) */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
let html = readFileSync(root + 'src/index.html', 'utf8');
const css = readFileSync(root + 'dist/css/main.css', 'utf8');
const js  = readFileSync(root + 'src/js/app.js', 'utf8');

html = html.replace(/<link rel="stylesheet" href="\.\/css\/main\.css" \/>/, '<style>\n' + css + '\n</style>');
html = html.replace(/<script src="\.\/js\/app\.js"><\/script>/, '<script>\n' + js + '\n</script>');

// Inline portrait images as data URIs
html = html.replace(/src="\.\/assets\/img\/([a-z0-9_-]+\.webp)"/g, (m, file) => {
  const p = root + 'src/assets/img/' + file;
  if (!existsSync(p)) return m;
  const b64 = readFileSync(p).toString('base64');
  return 'src="data:image/webp;base64,' + b64 + '"';
});

html = html.replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="data:,">');
html = html.replace('<head>', '<head>\n<!-- SELF-CONTAINED PREVIEW · generated from src/ by scripts/build-preview.mjs · do not hand-edit -->');

writeFileSync(root + 'preview.html', html);
console.log('preview.html built:', html.length, 'bytes');
