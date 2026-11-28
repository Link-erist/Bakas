/* A cutaway hillside that moves through the five stages of a mine. p runs from 0 to 4. */
import * as THREE from 'three';
import { clamp, createGround, createStage, gaussian, noise, ramp } from './stage.js';

const FRONT = 3.5;
const pitRadius = (x, z) => Math.hypot((x + 1.8) / 2.6, (z - FRONT) / 2.8);
const dumpWeight = (x, z) => gaussian(x - 2.35, 0.95) * gaussian(z - 2.15, 0.9);
const pondRadius = (x, z) => Math.hypot((x - 3.9) / 1.45, (z + 0.9) / 1.2);
const plantWeight = (x, z) => gaussian(x - 1.5, 0.85) * gaussian(z + 1.55, 0.75);
const baseHeight = (x, z) => 2 + 1.15 * gaussian(x + 2.6, 2.7) * gaussian(z + 1.2, 4) + 0.07 * noise(x, z);

function stateAt(p) {
  return {
    survey: ramp(p, -0.8, 0),
    permit: ramp(p, 0.35, 1),
    dig: ramp(p, 1.15, 2),
    process: ramp(p, 2.15, 3),
    heal: ramp(p, 3.15, 4),
  };
}

function heightFor(s) {
  return (x, z) => {
    let height = baseHeight(x, z);
    const r = pitRadius(x, z);
    if (r < 1.08) {
      const bench = Math.min(1, Math.floor(r * 6) / 6);
      const pit = 0.55 + bench * 1.9 + r * 0.12;
      const shaped = THREE.MathUtils.lerp(Math.min(height, pit), height, THREE.MathUtils.smoothstep(r, 0.9, 1.08));
      height = THREE.MathUtils.lerp(height, shaped, s.dig);
    }
    height += 1.05 * dumpWeight(x, z) * s.dig * (1 - 0.25 * s.heal);
    height -= 0.42 * (1 - THREE.MathUtils.smoothstep(pondRadius(x, z), 0.75, 1.15)) * s.process;
    return height;
  };
}

const forest = new THREE.Color('#587c53');
const meadow = new THREE.Color('#a8a46c');
const bare = new THREE.Color('#b87e55');
const waste = new THREE.Color('#9b8a76');
const regrown = new THREE.Color('#7f9560');

function colorFor(s) {
  return (paint, x, z, y) => {
    paint.copy(forest).lerp(meadow, clamp(1.9 - y * 0.62));
    const pit = pitRadius(x, z) < 1.05 ? s.dig : 0;
    const pile = clamp(dumpWeight(x, z) * 2.2) * s.dig;
    const pad = clamp(plantWeight(x, z) * 1.8) * s.process;
    const basin = pondRadius(x, z) < 1.1 ? s.process : 0;
    paint.lerp(bare, Math.max(pit, pad));
    paint.lerp(waste, Math.max(pile, basin));
    paint.lerp(regrown, Math.max(pit * 0.65, pile, pad, basin) * s.heal);
    paint.multiplyScalar(0.92 + noise(x, z) * 0.09);
  };
}

const solid = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true });
const flat = (color) => new THREE.MeshBasicMaterial({ color });

export function mountMine(container) {
  const { scene, render } = createStage(container, {
    position: [6.4, 8.4, 15.2],
    target: [0, 1.25, 0.5],
    fit: 1.42,
  });
  const ground = createGround({ width: 12, depth: FRONT * 2, columns: 96, rows: 56, base: -0.25 });
  scene.add(ground.group);

  /* Orebody, seen in the cut face; the pit removes whatever sits above its floor. */
  const rim = 48;
  const ore = new THREE.BufferGeometry();
  const orePositions = new THREE.BufferAttribute(new Float32Array(rim * 9), 3);
  ore.setAttribute('position', orePositions);
  const oreMesh = new THREE.Mesh(ore, new THREE.MeshBasicMaterial({ color: '#e0a64e', side: THREE.DoubleSide }));
  oreMesh.frustumCulled = false;
  scene.add(oreMesh);
  function shapeOre(height) {
    const point = (i) => {
      const angle = (i / rim) * Math.PI * 2;
      const wobble = 1 + 0.13 * Math.sin(angle * 5);
      const x = -1.8 + 1.7 * Math.cos(angle) * wobble;
      const y = 0.72 + 0.56 * Math.sin(angle) * wobble;
      return [x, Math.min(y, height(x, FRONT) - 0.03), FRONT + 0.015];
    };
    for (let i = 0; i < rim; i++) {
      orePositions.array.set([-1.8, Math.min(0.72, height(-1.8, FRONT) - 0.03), FRONT + 0.015, ...point(i), ...point(i + 1)], i * 9);
    }
    orePositions.needsUpdate = true;
  }

  /* Drill holes and rigs */
  const holes = [-3.2, -2.25, -1.25, -0.35].map((x) => {
    const hole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.04), flat('#f4f5f2'));
    const rig = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.75, 4, 1, true), flat('#1c1f1b'));
    rig.material.wireframe = true;
    scene.add(hole, rig);
    return { x, hole, rig };
  });

  /* Project boundary posts */
  const boundary = [];
  const corners = [[-4.9, 3.32], [3.2, 3.32], [5.55, 1.1], [5.55, -2.8], [-4.9, -2.8], [-4.9, 3.32]];
  for (let c = 0; c < corners.length - 1; c++) {
    const [ax, az] = corners[c];
    const [bx, bz] = corners[c + 1];
    const count = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 0.65));
    for (let i = 0; i < count; i++) boundary.push([ax + (bx - ax) * i / count, az + (bz - az) * i / count]);
  }
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), flat('#f4f5f2'), boundary.length);
  posts.frustumCulled = false;
  scene.add(posts);

  /* Forest */
  const stand = [];
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 20; col++) {
      const x = -5.65 + col * 0.58 + 0.2 * noise(row, col);
      const z = -3.15 + row * 0.56 + 0.18 * noise(col, row);
      if (x > 4.55 && z > 1.2) continue;
      if (noise(row * 2, col * 1.7) < -0.55) continue;
      stand.push([x, z]);
    }
  }
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.46, 6), solid('#47683f'), stand.length);
  trees.frustumCulled = false;
  scene.add(trees);

  /* Processing plant and conveyor */
  const plant = new THREE.Group();
  const shed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.6), solid('#d9dcd4'));
  shed.position.set(0, 0.25, 0);
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.85, 10), solid('#8c8d85'));
  silo.position.set(0.68, 0.42, 0.05);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.1, 8), solid('#a4402a'));
  stack.position.set(-0.6, 0.55, -0.1);
  plant.add(shed, silo, stack);
  scene.add(plant);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1, 0.07, 0.14), flat('#1c1f1b'));
  scene.add(belt);

  /* Tailings in the storage basin, and the lake that fills a closed pit */
  const tailings = new THREE.Mesh(new THREE.CircleGeometry(1, 36), solid('#b59a6b'));
  tailings.rotation.x = -Math.PI / 2;
  scene.add(tailings);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.9), solid('#4f9094'));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(-1.8, 0, FRONT - 1.46);
  scene.add(lake);

  /* Homes beside the project */
  for (const [x, z] of [[5.15, 2.25], [5.55, 2.8], [4.7, 2.95]]) {
    const y = baseHeight(x, z);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.32), solid('#eace9e'));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.2, 4), solid('#9e4936'));
    wall.position.set(x, y + 0.12, z);
    roof.position.set(x, y + 0.34, z);
    roof.rotation.y = Math.PI / 4;
    scene.add(wall, roof);
  }

  const pose = new THREE.Object3D();
  const place = (mesh, index, x, y, z, scale) => {
    pose.position.set(x, y, z);
    pose.scale.setScalar(Math.max(scale, 0.0001));
    pose.rotation.set(0, index * 2.4, 0);
    pose.updateMatrix();
    mesh.setMatrixAt(index, pose.matrix);
  };

  function draw(p) {
    const s = stateAt(p);
    const height = heightFor(s);
    ground.update(height, colorFor(s));
    shapeOre(height);

    const drilling = 1 - ramp(p, 1.1, 1.5);
    for (const { x, hole, rig } of holes) {
      const surface = height(x, FRONT);
      const length = Math.max(0.001, (surface - 0.7) * s.survey);
      hole.visible = rig.visible = drilling > 0.01;
      hole.scale.set(drilling, length, 1);
      hole.position.set(x, surface - length / 2, FRONT + 0.03);
      rig.scale.setScalar(Math.max(0.001, drilling * s.survey));
      rig.position.set(x, surface + 0.36 * drilling, FRONT - 0.18);
    }

    boundary.forEach(([x, z], i) => {
      const shown = ramp(s.permit * 1.6 - (i / boundary.length) * 0.6, 0, 1);
      place(posts, i, x, height(x, z) + 0.16 * shown, z, shown);
    });
    posts.instanceMatrix.needsUpdate = true;

    stand.forEach(([x, z], i) => {
      const inPit = pitRadius(x, z) < 1.14 || dumpWeight(x, z) > 0.2;
      const inWorks = plantWeight(x, z) > 0.2 || pondRadius(x, z) < 1.2;
      const cleared = inPit ? ramp(p, 1.1 + (i % 7) * 0.05, 1.5 + (i % 7) * 0.05)
        : inWorks ? ramp(p, 2.05 + (i % 5) * 0.05, 2.45 + (i % 5) * 0.05) : 0;
      /* Lake bed stays bare; the rest regrows smaller than the old forest. */
      const drowned = pitRadius(x, z) < 0.62;
      const regrowth = drowned ? 0 : ramp(s.heal * 1.5 - (i % 9) * 0.055, 0, 1) * 0.62;
      const size = (0.9 + 0.3 * noise(x * 6, z * 6)) * (1 - cleared * (1 - regrowth));
      place(trees, i, x, height(x, z) + 0.2 * size, z, size);
    });
    trees.instanceMatrix.needsUpdate = true;

    const standing = s.process * (1 - ramp(p, 3.2, 3.75));
    plant.visible = standing > 0.01;
    plant.position.set(1.4, height(1.5, -1.55), -1.55);
    plant.scale.set(1, Math.max(0.001, standing), 1);
    const from = new THREE.Vector3(-0.35, height(-0.35, 0.9) + 0.18, 0.9);
    const to = new THREE.Vector3(1.15, height(1.15, -1.25) + 0.28, -1.25);
    belt.visible = standing > 0.01;
    belt.position.lerpVectors(from, to, standing / 2);
    belt.scale.x = Math.max(0.001, from.distanceTo(to) * standing);
    belt.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), to.clone().sub(from).normalize());

    tailings.visible = s.process > 0.05;
    tailings.scale.set(1.3 * s.process, 1.05 * s.process, 1);
    tailings.position.set(3.9, baseHeight(3.9, -0.9) - 0.42 + 0.22 * s.process, -0.9);
    tailings.material.color.set('#b59a6b').lerp(regrown, s.heal);

    lake.visible = s.heal > 0.02;
    lake.position.y = 0.5 + 0.95 * s.heal;
    render();
  }

  return { draw };
}
