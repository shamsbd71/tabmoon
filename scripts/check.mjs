// Checks the extension folder before packing: the manifest is valid, every file it points to exists,
// the store limits hold, and no code loads anything from the internet.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'extension');
const problems = [];
const fail = (msg) => problems.push(msg);
const exists = (rel) => fs.existsSync(path.join(root, rel));

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
if (manifest.manifest_version !== 3) fail('manifest_version must be 3');
if (manifest.name.length > 75) fail(`name is ${manifest.name.length} characters (max 75)`);
if (manifest.description.length > 132) fail(`description is ${manifest.description.length} characters (max 132)`);
if (/chrome/i.test(manifest.name)) fail('the store name must not contain "Chrome"');

const refs = [
  manifest.background.service_worker,
  manifest.action.default_popup,
  manifest.options_ui.page,
  ...Object.values(manifest.icons),
  ...Object.values(manifest.action.default_icon),
  ...manifest.content_scripts.flatMap((c) => c.js),
];
for (const r of refs) if (!exists(r)) fail(`manifest points to a missing file: ${r}`);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}
const files = walk(root);

for (const f of files.filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(f, 'utf8');
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (/^https?:/.test(ref)) fail(`${path.relative(root, f)} loads from the internet: ${ref}`);
    else if (!fs.existsSync(path.resolve(path.dirname(f), ref))) fail(`${path.relative(root, f)} points to a missing file: ${ref}`);
  }
  if (/<script(?![^>]*src=)[^>]*>\s*\S/.test(html)) fail(`${path.relative(root, f)} has inline script (not allowed by the extension's content policy)`);
}

for (const f of files.filter((f) => f.endsWith('.js'))) {
  const code = fs.readFileSync(f, 'utf8');
  for (const [, from] of code.matchAll(/from\s+'([^']+)'/g)) {
    if (!fs.existsSync(path.resolve(path.dirname(f), from))) fail(`${path.relative(root, f)} imports a missing file: ${from}`);
  }
  if (/\bfetch\(|XMLHttpRequest|WebSocket\(|sendBeacon|\beval\(|new Function\(/.test(code)) fail(`${path.relative(root, f)} uses the network or runs text as code`);
}

if (problems.length) {
  console.error('Problems found:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`OK: ${manifest.name} ${manifest.version}, ${files.length} files.`);
