import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root = process.cwd();
const problems = [];
let checked = 0;
const logo = /(?:^|\/)logo[-_][^/]+\.png$/i;
const isGraphic = u => logo.test(u) || /\.(svg|ico)$/i.test(u);
function getRefs(html) {
  const refs = new Set();
  for (const tag of html.matchAll(/<(?:img|source)\b[^>]*>/gi)) {
    const src = tag[0].match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    if (src) refs.add(src[1] || src[2] || src[3]);
    const srcset = tag[0].match(/\bsrcset\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (srcset) for (const u of (srcset[1] || srcset[2]).split(',')) refs.add(u.trim().split(/\s+/)[0]);
  }
  for (const m of html.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/gi)) {
    const u = m[1] || m[2] || m[3];
    if (/\.(jpe?g|png|webp|avif|gif)(?:[?#].*)?$/i.test(u)) refs.add(u);
  }
  return refs;
}
function validate(p, u) {
  if (isGraphic(u)) return;
  if (/^(?:https?:)?\/\//i.test(u)) {problems.push(p + ': imagen externa ' + u);return;}
  if (/^data:/i.test(u)) {problems.push(p + ': imagen embebida, usar archivo WebP local');return;}
  const clean = u.split(/[?#]/)[0];
  if (!/\.webp$/i.test(clean)) {problems.push(p + ': fotografía no WebP ' + u);return;}
  const dest = clean.startsWith('/') ? path.join(root, clean.slice(1)) : path.resolve(root, path.dirname(p), clean);
  if (!dest.startsWith(root+path.sep) || !fs.existsSync(dest)) {problems.push(p + ': falta ' + u);return;}
  const b = fs.readFileSync(dest);
  if (b.length < 12 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') problems.push(p + ': WebP inválido ' + u);
  checked++;
}
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : e.name.endsWith('.html') ? [path.join(dir,e.name)] : []);
}
for (const p of [...walk('blog'), ...walk('estilos')]) {
  for (const u of getRefs(fs.readFileSync(p,'utf8'))) validate(p,u);
}
// Para páginas preexistentes fuera de blog/estilos, validar solo nuevas referencias;
// no bloquear las fotografías antiguas aún no migradas.
const idx = process.argv.indexOf('--base');
if (idx >= 0) {
  const base = process.argv[idx+1];
  if (!base) throw new Error('Falta el commit base.');
  const changed = execFileSync('git',['diff','--name-only',base,'--'],{encoding:'utf8'}).trim().split('\n');
  const untracked = execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'}).trim().split('\n');
  for (const p of new Set([...changed,...untracked])) {
    if (!p.endsWith('.html') || /^(blog|estilos)\//.test(p) || !fs.existsSync(p)) continue;
    let old = '';
    try {old=execFileSync('git',['show',base+':'+p],{encoding:'utf8',stdio:['ignore','pipe','ignore']});} catch {}
    const previous=getRefs(old);
    for(const u of getRefs(fs.readFileSync(p,'utf8'))) if(!previous.has(u)) validate(p,u);
  }
}
if(problems.length){console.error(problems.join('\n'));process.exit(1);}
console.log('Fotografías verificadas: '+checked+' referencias locales WebP.');
