/* The Marcopper timeline as a schematic valley. p: 0 = 1990 storage, 1 = 1996 failure, 2 = 2000 visit. */
import * as THREE from 'three';
import { clamp, createGround, createRibbon, createStage, gaussian, noise, ramp } from './stage.js';

const PIT = [-4.35, -0.55];
const riverPoint = (t) => [
  -3.35 + 9.35 * t,
  -0.45 + 0.85 * Math.sin(t * 5.6) * Math.min(1, t * 2.4),
];
const route = Array.from({ length: 140 }, (_, i) => riverPoint(i / 139));
const riverZ = (x) => riverPoint(clamp((x + 3.35) / 9.35))[1];
const pitRadius = (x, z) => Math.hypot(x - PIT[0], z - PIT[1]);

function height(x, z) {
  const fall = clamp((6 - x) / 12);
  const channel = gaussian(z - riverZ(x), 0.5);
  const sides = Math.min(1.5, Math.abs(z - riverZ(x)) * 0.52) * (0.25 + fall);
  let y = 0.2 + 1.35 * fall ** 1.5 + sides - 0.13 * channel + 0.07 * noise(x, z);
  const r = pitRadius(x, z);
  const bowl = 1 - THREE.MathUtils.smoothstep(r, 0.65, 1.2);
  y = THREE.MathUtils.lerp(y, 0.95, bowl);
  return y;
}

export function mountSpill(container) {
  const { scene, render } = createStage(container, {
    position: [1.2, 8.6, 10.4],
    target: [0, 0.55, 0],
    fov: 30,
    fit: 2.15,
  });
  const ground = createGround({ width: 12, depth: 5.4, columns: 110, rows: 50, base: -0.2 });
  const forest = new THREE.Color('#587c53');
  const meadow = new THREE.Color('#a8a46c');
  const bare = new THREE.Color('#b87e55');
  ground.update(height, (paint, x, z, y) => {
    paint.copy(forest).lerp(meadow, clamp(1.25 - y * 0.65));
    if (pitRadius(x, z) < 1.3) paint.lerp(bare, 0.9);
    paint.multiplyScalar(0.92 + noise(x, z) * 0.09);
  });
  scene.add(ground.group);

  const river = createRibbon(route, 0.17, '#6cb4b8', 0.05);
  const spill = createRibbon(route, 0.27, '#d99a57', 0.075);
  river.drape(height);
  spill.drape(height);
  scene.add(river.mesh, spill.mesh);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 5.4), new THREE.MeshStandardMaterial({ color: '#2e6e72' }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(5.46, 0.34, 0);
  scene.add(sea);

  const stored = new THREE.Mesh(new THREE.CircleGeometry(0.86, 32), new THREE.MeshStandardMaterial({ color: '#c7a56f' }));
  stored.rotation.x = -Math.PI / 2;
  scene.add(stored);

  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.46), new THREE.MeshStandardMaterial({ color: '#1c1f1b' }));
  scene.add(plug);

  const grains = 70;
  const flow = new THREE.BufferGeometry();
  const flowPositions = new THREE.BufferAttribute(new Float32Array(grains * 3), 3);
  flow.setAttribute('position', flowPositions);
  const particles = new THREE.Points(flow, new THREE.PointsMaterial({ size: 0.11, color: '#ffe0ad' }));
  particles.frustumCulled = false;
  scene.add(particles);

  const trees = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 22; col++) {
      const x = -5.7 + col * 0.5 + 0.2 * noise(row, col);
      const z = -2.45 + row * 0.6 + 0.18 * noise(col, row);
      if (x > 4.5 || Math.abs(z - riverZ(x)) < 0.75 || pitRadius(x, z) < 1.4) continue;
      trees.push([x, z]);
    }
  }
  const canopy = new THREE.InstancedMesh(new THREE.ConeGeometry(0.13, 0.36, 6), new THREE.MeshStandardMaterial({ color: '#47683f', flatShading: true }), trees.length);
  const pose = new THREE.Object3D();
  trees.forEach(([x, z], i) => {
    pose.position.set(x, height(x, z) + 0.16, z);
    pose.updateMatrix();
    canopy.setMatrixAt(i, pose.matrix);
  });
  scene.add(canopy);

  for (const t of [0.5, 0.56, 0.78, 0.84]) {
    const [x, z] = riverPoint(t);
    const side = t < 0.7 ? 0.68 : -0.68;
    const y = height(x, z + side);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.3), new THREE.MeshStandardMaterial({ color: '#eace9e' }));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.18, 4), new THREE.MeshStandardMaterial({ color: '#9e4936', flatShading: true }));
    wall.position.set(x, y + 0.11, z + side);
    roof.position.set(x, y + 0.31, z + side);
    roof.rotation.y = Math.PI / 4;
    scene.add(wall, roof);
  }

  const fresh = new THREE.Color('#d99a57');
  const settled = new THREE.Color('#a98f68');

  function draw(p) {
    const filling = ramp(p, -0.9, 0);
    const release = ramp(p, 0.18, 1);
    const after = ramp(p, 1.2, 2);
    stored.scale.setScalar(Math.max(0.001, (0.35 + 0.65 * filling) * (1 - 0.45 * release)));
    stored.position.set(PIT[0], 0.99 + 0.2 * filling - 0.17 * release, PIT[1]);
    const burst = ramp(p, 0.15, 0.4);
    plug.position.set(-3.38 + 0.55 * burst, height(-3.38, -0.45) + 0.14 - 0.12 * burst, -0.45 + 0.55 * burst);
    plug.rotation.set(burst * 1.2, 0, burst * -1.1);
    spill.reveal(release);
    spill.material.color.copy(fresh).lerp(settled, after);
    spill.mesh.scale.y = 1;
    particles.visible = release > 0.02 && after < 0.98;
    for (let i = 0; i < grains; i++) {
      const lane = (i * 0.618) % 1;
      const t = clamp(release * (0.2 + 0.8 * lane));
      const [x, z] = riverPoint(t);
      flowPositions.setXYZ(i, x + 0.08 * Math.sin(i * 7), height(x, z) + 0.16 + 0.2 * after * lane, z + 0.2 * Math.sin(i * 3));
    }
    flowPositions.needsUpdate = true;
    render();
  }

  return { draw };
}
