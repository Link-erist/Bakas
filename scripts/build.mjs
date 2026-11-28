import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const modules = join(root, 'node_modules');
const vendor = join(dist, 'vendor');
const dependencies = [
  ['three/build/three.module.js', 'three/build/three.module.js'],
  ['three/build/three.core.js', 'three/build/three.core.js'],
  ['three/examples/jsm/controls/OrbitControls.js', 'three/examples/jsm/controls/OrbitControls.js'],
  ['three/LICENSE', 'three/LICENSE.txt'],
  ['@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', 'archivo-latin-wdth-normal.woff2'],
  ['@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2', 'source-serif-4-latin-opsz-normal.woff2'],
  ['@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-italic.woff2', 'source-serif-4-latin-opsz-italic.woff2'],
  ['@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono-latin-wght-normal.woff2'],
  ['@fontsource-variable/archivo/LICENSE', 'archivo-LICENSE.txt'],
  ['@fontsource-variable/source-serif-4/LICENSE', 'source-serif-4-LICENSE.txt'],
  ['@fontsource-variable/jetbrains-mono/LICENSE', 'jetbrains-mono-LICENSE.txt'],
];

await rm(dist, { recursive: true, force: true });
await cp(join(root, 'public'), dist, { recursive: true });
await Promise.all(dependencies.map(async ([source, output]) => {
  const destination = join(vendor, output);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(modules, source), destination);
}));
console.log('Built the static website in dist/.');
