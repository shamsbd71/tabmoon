// Makes the zip to upload to the Chrome Web Store and Edge Add-ons: dist/tabmoon-<version>.zip
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const repo = path.resolve(import.meta.dirname, '..');
execFileSync(process.execPath, [path.join(repo, 'scripts', 'check.mjs')], { stdio: 'inherit' });
const { version } = JSON.parse(fs.readFileSync(path.join(repo, 'extension', 'manifest.json'), 'utf8'));
const out = path.join(repo, 'dist', `tabmoon-${version}.zip`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(out, { force: true });
// The source icon (icon.svg) isn't needed in the package.
execFileSync('zip', ['-r', '-X', '-q', out, '.', '-x', '.*', '-x', 'icons/icon.svg'], { cwd: path.join(repo, 'extension'), stdio: 'inherit' });
console.log(`Packed ${path.relative(repo, out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
