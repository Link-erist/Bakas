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
  ['@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2', 'fraunces-latin-wght-normal.woff2'],
  ['@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', 'manrope-latin-wght-normal.woff2'],
  ['@fontsource-variable/fraunces/LICENSE', 'fraunces-LICENSE.txt'],
  ['@fontsource-variable/manrope/LICENSE', 'manrope-LICENSE.txt'],
];

await rm(dist, { recursive: true, force: true });
await cp(join(root, 'public'), dist, { recursive: true });
await Promise.all(dependencies.map(async ([source, output]) => {
  const destination = join(vendor, output);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(modules, source), destination);
}));
console.log('Built the static website in dist/.');
