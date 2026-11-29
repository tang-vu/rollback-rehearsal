const { mkdir, copyFile } = require('node:fs/promises');
const path = require('node:path');
const { build } = require('esbuild');

async function main() {
  const panel = path.join(__dirname, '../static/panel');
  const out = path.join(panel, 'dist');
  await mkdir(out, { recursive: true });
  for (const asset of ['index.html', 'panel.css', 'icon.svg']) {
    await copyFile(path.join(panel, asset), path.join(out, asset));
  }
  await build({
    entryPoints: [path.join(panel, 'forge.js')], outfile: path.join(out, 'panel.js'),
    bundle: true, minify: true, platform: 'browser', target: 'es2022'
  });
}
main().catch(error => { console.error(error); process.exitCode = 1; });
