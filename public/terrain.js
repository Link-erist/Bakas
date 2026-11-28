import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const pi = Math.PI;
const gaussian = (value, width) => Math.exp(-((value / width) ** 2));
const streamX = (z) => 2.25 + 0.65 * Math.sin(z * 0.88 - 0.3);
const sedimentRoute = (t) => [
  -0.68 + (streamX(0.73) + 0.68) * t,
  -0.61 + 1.34 * t + 0.34 * Math.sin(pi * t),
];
const diversionRoute = (t) => [-0.50 + 1.72 * t, -0.59 + 1.17 * t];
const pitRadius = (x, z) => Math.hypot((x + 2.25) / 1.92, (z + 0.82) / 1.48);
const noise = (x, z) => Math.sin(x * 2.68 + z * 0.94) * Math.cos(z * 2.13 - x * 0.83);

function heightAt(x, z, scenario) {
  const ridge = 2.24 * gaussian(x + 3.6, 2.6) * gaussian(z + 2.15, 2.45);
  const foot = 0.94 * gaussian(x + 2.7, 2.55) * gaussian(z + 0.38, 2.85);
  const bank = 0.61 * gaussian(x - 4.9, 1.75) * gaussian(z + 1.05, 2.8);
  const valley = gaussian(x - streamX(z), 0.68);
  let height = 0.31 + ridge + foot + bank + 0.08 * noise(x, z) - 0.16 * valley;
  const p = pitRadius(x, z);

  if (scenario !== 'forested' && p < 1.1) {
    const bench = Math.min(1, Math.floor(p * 7) / 7);
    const pit = 0.56 + bench * 1.28 + p * 0.14;
    height = THREE.MathUtils.lerp(Math.min(height, pit), height, THREE.MathUtils.smoothstep(p, 0.84, 1.1));
  }
  return height;
}

function surface(scene, scenario) {
  const ground = new THREE.PlaneGeometry(12, 8, 120, 80);
  ground.rotateX(-pi / 2);
  const positions = ground.attributes.position;
  const colors = [];
  const forest = new THREE.Color('#587c53');
  const bare = new THREE.Color('#b87e55');
  const floor = new THREE.Color('#a8a46c');
  const patch = new THREE.Color();

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    const height = heightAt(x, z, scenario);
    positions.setY(i, height);
    patch.copy(forest).lerp(floor, Math.max(0, 0.77 - height * 0.37));
    if (scenario !== 'forested' && pitRadius(x, z) < 1.07) patch.copy(bare);
    patch.multiplyScalar(0.92 + noise(x, z) * 0.10);
    colors.push(patch.r, patch.g, patch.b);
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ground.computeVertexNormals();
  scene.add(new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true })));

  const edges = [];
  const perimeter = [
    (i) => [-6 + 12 * i, -4],
    (i) => [6, -4 + 8 * i],
    (i) => [6 - 12 * i, 4],
    (i) => [-6, 4 - 8 * i],
  ];
  for (const side of perimeter) {
    for (let i = 0; i < 120; i++) {
      const [ax, az] = side(i / 120);
      const [bx, bz] = side((i + 1) / 120);
      const a = [ax, heightAt(ax, az, scenario), az];
      const b = [bx, heightAt(bx, bz, scenario), bz];
      const c = [ax, -0.54, az];
      const d = [bx, -0.54, bz];
      edges.push(...a, ...c, ...b, ...c, ...d, ...b);
    }
  }
  const sides = new THREE.BufferGeometry();
  sides.setAttribute('position', new THREE.Float32BufferAttribute(edges, 3));
  sides.computeVertexNormals();
  scene.add(new THREE.Mesh(sides, new THREE.MeshStandardMaterial({ color: '#705645', side: THREE.DoubleSide })));
}

function channel(scene, scenario, points, width, color) {
  const vertices = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const angle = Math.atan2(bz - az, bx - ax);
    const wx = width * Math.sin(angle);
    const wz = -width * Math.cos(angle);
    const vertex = (x, z) => [x, heightAt(x, z, scenario) + 0.045, z];
    const a = vertex(ax - wx, az - wz);
    const b = vertex(ax + wx, az + wz);
    const c = vertex(bx - wx, bz - wz);
    const d = vertex(bx + wx, bz + wz);
    vertices.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const ribbon = new THREE.BufferGeometry();
  ribbon.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  ribbon.computeVertexNormals();
  scene.add(new THREE.Mesh(ribbon, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
}

function trees(scene, scenario) {
  const trees = [];
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 20; col++) {
      const x = -5.65 + col * 0.57 + 0.22 * noise(row, col);
      const z = -3.72 + row * 0.58 + 0.19 * noise(col, row);
      if (Math.abs(x - streamX(z)) < 0.63 || (x > 2.6 && z > 1.18)) continue;
      if (scenario !== 'forested' && (pitRadius(x, z) < 1.19 || (x > -0.5 && x < 1.75 && z > -0.45 && z < 1.4))) continue;
      if (noise(row * 2, col * 1.7) < -0.62) continue;
      trees.push([x, z]);
    }
  }
  const tops = new THREE.InstancedMesh(new THREE.ConeGeometry(0.17, 0.48, 6), new THREE.MeshStandardMaterial({ flatShading: true }), trees.length);
  const pose = new THREE.Object3D();
  const pine = new THREE.Color();
  trees.forEach(([x, z], i) => {
    const scale = 0.86 + 0.34 * noise(x * 6, z * 6);
    pose.scale.setScalar(scale);
    pose.position.set(x, heightAt(x, z, scenario) + 0.22 * scale, z);
    pose.rotation.y = i * 2.4;
    pose.updateMatrix();
    tops.setMatrixAt(i, pose.matrix);
    pine.setHSL(0.29 + 0.025 * noise(x * 5, z), 0.29, 0.30 + 0.075 * noise(z, x * 5));
    tops.setColorAt(i, pine);
  });
  scene.add(tops);
}

function village(scene, scenario) {
  const walls = new THREE.MeshStandardMaterial({ color: '#eace9e' });
  const roofs = new THREE.MeshStandardMaterial({ color: '#9e4936' });
  const wallGeometry = new THREE.BoxGeometry(0.32, 0.25, 0.36);
  const roofGeometry = new THREE.ConeGeometry(0.28, 0.2, 4);
  for (const [x, z] of [[3.92, 2.76], [4.45, 2.4], [4.92, 3.13], [3.54, 3.42]]) {
    const y = heightAt(x, z, scenario);
    const home = new THREE.Mesh(wallGeometry, walls);
    const roof = new THREE.Mesh(roofGeometry, roofs);
    home.position.set(x, y + 0.10, z);
    roof.position.set(x, y + 0.3, z);
    roof.rotation.y = pi / 4;
    scene.add(home, roof);
  }
}

function buildWatershed(scenario) {
  const scene = new THREE.Group();
  surface(scene, scenario);
  const route = Array.from({ length: 121 }, (_, index) => {
    const z = -4 + index / 15;
    return [streamX(z), z];
  });
  if (scenario === 'disturbed') {
    channel(scene, scenario, route.slice(0, 72), 0.24, '#6cb4b8');
    channel(scene, scenario, route.slice(71), 0.24, '#a97950');
    const sediment = Array.from({ length: 80 }, (_, i) => sedimentRoute(i / 79));
    channel(scene, scenario, sediment, 0.115, '#a97950');
  } else {
    channel(scene, scenario, route, 0.24, '#6cb4b8');
  }
  if (scenario === 'controls') {
    const diversion = Array.from({ length: 40 }, (_, i) => diversionRoute(i / 39));
    channel(scene, scenario, diversion, 0.08, '#b1be8c');
    const pond = Array.from({ length: 15 }, (_, i) => [1.22, 0.55 + 0.029 * i]);
    channel(scene, scenario, pond, 0.25, '#72b3a4');
  }
  trees(scene, scenario);
  village(scene, scenario);
  return scene;
}

function disposeGroup(group) {
  const resources = new Set();
  group.traverse((object) => {
    if (object.geometry) resources.add(object.geometry);
    if (object.material) resources.add(object.material);
    if (object.isInstancedMesh) object.dispose();
  });
  resources.forEach((resource) => resource.dispose());
}

function weatherLayer(scene) {
  const dropCount = 180;
  const dropGeometry = new THREE.BufferGeometry();
  const dropPositions = new THREE.BufferAttribute(new Float32Array(dropCount * 6), 3);
  dropGeometry.setAttribute('position', dropPositions.setUsage(THREE.DynamicDrawUsage));
  const rain = new THREE.LineSegments(dropGeometry, new THREE.LineBasicMaterial({ color: '#e6fbf4', transparent: true, depthWrite: false }));
  rain.frustumCulled = false;

  const flowGeometry = new THREE.BufferGeometry();
  const flowPositions = new THREE.BufferAttribute(new Float32Array(54 * 3), 3);
  flowGeometry.setAttribute('position', flowPositions.setUsage(THREE.DynamicDrawUsage));
  const runoff = new THREE.Points(flowGeometry, new THREE.PointsMaterial({ size: 0.105, color: '#b9fbef' }));
  runoff.frustumCulled = false;
  const drops = Array.from({ length: dropCount }, (_, index) => [
    -5.94 + ((index * 769) % 991) / 991 * 11.88,
    -3.94 + ((index * 853) % 997) / 997 * 7.88,
    ((index * 617) % 983) / 983,
  ]);
  let ground = [];
  let currentScenario;

  rain.visible = runoff.visible = false;
  scene.add(rain, runoff);

  return (seconds, scenario, raining) => {
    rain.visible = raining;
    runoff.visible = seconds !== null;
    if (seconds === null) return;
    if (currentScenario !== scenario) {
      ground = drops.map(([x, z]) => heightAt(x, z, scenario));
      currentScenario = scenario;
    }
    if (raining) {
      rain.material.opacity = Math.min(0.8, 0.29 + seconds * 0.6, (4.2 - seconds) * 1.1);
      drops.forEach(([x, z, phase], index) => {
        const y = ground[index] + 0.08 + ((phase + 1 - (seconds * 2.25) % 1) % 1) * 3;
        dropPositions.setXYZ(index * 2, x, y, z);
        dropPositions.setXYZ(index * 2 + 1, x + .09, y + .32, z - .06);
      });
      dropPositions.needsUpdate = true;
    }
    const hasBranch = scenario !== 'forested';
    flowGeometry.setDrawRange(0, hasBranch ? 54 : 36);
    runoff.material.color.set(scenario === 'disturbed' ? '#ffd19c' : '#baf6eb');
    for (let i = 0; i < flowGeometry.drawRange.count; i++) {
      const phase = (i * 0.618 + seconds * 0.27) % 1;
      const z = -3.98 + 7.92 * phase;
      const route = scenario === 'disturbed' ? sedimentRoute : diversionRoute;
      const [px, pz] = i < 36 ? [streamX(z), z] : route(phase);
      flowPositions.setXYZ(i, px + Math.sin(i * 3) * .046, heightAt(px, pz, scenario) + .085, pz);
    }
    flowPositions.needsUpdate = true;
  };
}

export function mountTerrain(container, initialScenario) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#f9f4df', '#819477', 2.15));
  const sun = new THREE.DirectionalLight('#ffe4bd', 2.3);
  sun.position.set(-6, 10, 6);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 90);
  camera.position.set(11.3, 9.8, 14.3);
  const controls = new OrbitControls(camera, renderer.domElement);
  renderer.domElement.style.touchAction = 'pan-y pinch-zoom';
  controls.target.set(0, 0.65, 0);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minDistance = 10;
  controls.maxDistance = 35;
  controls.maxPolarAngle = pi * 0.47;
  controls.update();
  controls.saveState();
  const render = () => renderer.render(scene, camera);
  controls.addEventListener('change', render);

  let watershed = buildWatershed(initialScenario);
  scene.add(watershed);
  const weather = weatherLayer(scene);
  let activeScenario = initialScenario;
  let rainTime = null;
  let raining = false;
  const resize = () => {
    const { clientWidth, clientHeight } = container;
    camera.aspect = clientWidth / clientHeight;
    camera.zoom = Math.min(1.13, camera.aspect / 1.29);
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    render();
  };
  new ResizeObserver(resize).observe(container);
  resize();

  return {
    setScenario(scenario) {
      scene.remove(watershed);
      disposeGroup(watershed);
      watershed = buildWatershed(scenario);
      scene.add(watershed);
      activeScenario = scenario;
      weather(rainTime, activeScenario, raining);
      render();
    },
    drawWeather(seconds, active) {
      rainTime = seconds;
      raining = active;
      weather(seconds, activeScenario, active);
      render();
    },
    view(direction) {
      if (direction === 'reset') {
        controls.reset();
        return;
      }
      const offset = camera.position.clone().sub(controls.target);
      const orbit = new THREE.Spherical().setFromVector3(offset);
      if (direction === 'left' || direction === 'right') {
        orbit.theta += direction === 'left' ? -pi / 9 : pi / 9;
      } else if (direction === 'up' || direction === 'down') {
        orbit.phi = THREE.MathUtils.clamp(
          orbit.phi + (direction === 'up' ? -pi / 14 : pi / 14),
          pi / 12,
          controls.maxPolarAngle,
        );
      } else {
        orbit.radius = THREE.MathUtils.clamp(
          orbit.radius * (direction === 'closer' ? 0.84 : 1.19),
          controls.minDistance,
          controls.maxDistance,
        );
      }
      offset.setFromSpherical(orbit);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
  };
}
