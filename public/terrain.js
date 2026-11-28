import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createGround, createRibbon, gaussian, noise, ramp } from './stage.js';

const pi = Math.PI;
const scenarios = {
  forested: { pit: 0, mud: 0, controls: 0 },
  disturbed: { pit: 1, mud: 1, controls: 0 },
  controls: { pit: 1, mud: 0, controls: 1 },
};
const streamX = (z) => 2.25 + 0.65 * Math.sin(z * 0.88 - 0.3);
const sedimentRoute = (t) => [
  -0.68 + (streamX(0.73) + 0.68) * t,
  -0.61 + 1.34 * t + 0.34 * Math.sin(pi * t),
];
const diversionRoute = (t) => [-0.50 + 1.72 * t, -0.59 + 1.17 * t];
const pitRadius = (x, z) => Math.hypot((x + 2.25) / 1.92, (z + 0.82) / 1.48);

function heightAt(x, z, mix) {
  const ridge = 2.24 * gaussian(x + 3.6, 2.6) * gaussian(z + 2.15, 2.45);
  const foot = 0.94 * gaussian(x + 2.7, 2.55) * gaussian(z + 0.38, 2.85);
  const bank = 0.61 * gaussian(x - 4.9, 1.75) * gaussian(z + 1.05, 2.8);
  const valley = gaussian(x - streamX(z), 0.68);
  let height = 0.31 + ridge + foot + bank + 0.08 * noise(x, z) - 0.16 * valley;
  const p = pitRadius(x, z);

  if (mix.pit > 0 && p < 1.1) {
    const bench = Math.min(1, Math.floor(p * 7) / 7);
    const pit = 0.56 + bench * 1.28 + p * 0.14;
    const dug = THREE.MathUtils.lerp(Math.min(height, pit), height, THREE.MathUtils.smoothstep(p, 0.84, 1.1));
    height = THREE.MathUtils.lerp(height, dug, mix.pit);
  }
  return height;
}

function village(scene) {
  const walls = new THREE.MeshStandardMaterial({ color: '#eace9e' });
  const roofs = new THREE.MeshStandardMaterial({ color: '#9e4936' });
  const wallGeometry = new THREE.BoxGeometry(0.32, 0.25, 0.36);
  const roofGeometry = new THREE.ConeGeometry(0.28, 0.2, 4);
  for (const [x, z] of [[3.92, 2.76], [4.45, 2.4], [4.92, 3.13], [3.54, 3.42]]) {
    const y = heightAt(x, z, scenarios.forested);
    const home = new THREE.Mesh(wallGeometry, walls);
    const roof = new THREE.Mesh(roofGeometry, roofs);
    home.position.set(x, y + 0.10, z);
    roof.position.set(x, y + 0.3, z);
    roof.rotation.y = pi / 4;
    scene.add(home, roof);
  }
}

/* One watershed whose shape is rewritten as the scenario changes, so the change can be watched. */
function buildWatershed() {
  const scene = new THREE.Group();
  const ground = createGround({ width: 12, depth: 8, columns: 120, rows: 80, base: -0.54 });
  scene.add(ground.group);
  const forest = new THREE.Color('#587c53');
  const bare = new THREE.Color('#b87e55');
  const floor = new THREE.Color('#a8a46c');

  const route = Array.from({ length: 121 }, (_, index) => {
    const z = -4 + index / 15;
    return [streamX(z), z];
  });
  const upstream = createRibbon(route, 0.24, '#6cb4b8', 0.045);
  const muddy = createRibbon(route.slice(71), 0.245, '#a97950', 0.055);
  const sediment = createRibbon(Array.from({ length: 80 }, (_, i) => sedimentRoute(i / 79)), 0.115, '#a97950', 0.05);
  const diversion = createRibbon(Array.from({ length: 40 }, (_, i) => diversionRoute(i / 39)), 0.08, '#b1be8c', 0.05);
  const pond = createRibbon(Array.from({ length: 15 }, (_, i) => [1.22, 0.55 + 0.029 * i]), 0.25, '#72b3a4', 0.06);
  const channels = [upstream, muddy, sediment, diversion, pond];
  scene.add(...channels.map((channel) => channel.mesh));

  const sites = [];
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 20; col++) {
      const x = -5.65 + col * 0.57 + 0.22 * noise(row, col);
      const z = -3.72 + row * 0.58 + 0.19 * noise(col, row);
      if (Math.abs(x - streamX(z)) < 0.63 || (x > 2.6 && z > 1.18)) continue;
      if (noise(row * 2, col * 1.7) < -0.62) continue;
      const cleared = pitRadius(x, z) < 1.19 || (x > -0.5 && x < 1.75 && z > -0.45 && z < 1.4);
      sites.push([x, z, cleared]);
    }
  }
  const tops = new THREE.InstancedMesh(new THREE.ConeGeometry(0.17, 0.48, 6), new THREE.MeshStandardMaterial({ flatShading: true }), sites.length);
  tops.frustumCulled = false;
  const pine = new THREE.Color();
  sites.forEach(([x, z], i) => {
    pine.setHSL(0.29 + 0.025 * noise(x * 5, z), 0.29, 0.30 + 0.075 * noise(z, x * 5));
    tops.setColorAt(i, pine);
  });
  scene.add(tops);
  village(scene);
  const pose = new THREE.Object3D();

  function shape(mix) {
    const height = (x, z) => heightAt(x, z, mix);
    ground.update(height, (patch, x, z, y) => {
      patch.copy(forest).lerp(floor, Math.max(0, 0.77 - y * 0.37));
      if (pitRadius(x, z) < 1.07) patch.lerp(bare, mix.pit);
      patch.multiplyScalar(0.92 + noise(x, z) * 0.10);
    });
    for (const channel of channels) channel.drape(height);
    /* Sediment leaves the pit first, then clouds the stream below the confluence. */
    sediment.reveal(ramp(mix.mud, 0, 0.6));
    muddy.reveal(ramp(mix.mud, 0.45, 1));
    diversion.reveal(ramp(mix.controls, 0, 0.7));
    pond.reveal(ramp(mix.controls, 0.55, 1));
    sites.forEach(([x, z, cleared], i) => {
      const felled = cleared ? ramp(mix.pit * 1.5 - (i % 8) * 0.07, 0, 1) : 0;
      const scale = (0.86 + 0.34 * noise(x * 6, z * 6)) * Math.max(0.0001, 1 - felled);
      pose.scale.setScalar(scale);
      pose.position.set(x, height(x, z) + 0.22 * scale, z);
      pose.rotation.y = i * 2.4;
      pose.updateMatrix();
      tops.setMatrixAt(i, pose.matrix);
    });
    tops.instanceMatrix.needsUpdate = true;
  }
  return { scene, shape };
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
      ground = drops.map(([x, z]) => heightAt(x, z, scenarios[scenario]));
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
      flowPositions.setXYZ(i, px + Math.sin(i * 3) * .046, heightAt(px, pz, scenarios[scenario]) + .085, pz);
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

  const watershed = buildWatershed();
  scene.add(watershed.scene);
  let mix = { ...scenarios[initialScenario] };
  let morph = 0;
  watershed.shape(mix);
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
    setScenario(scenario, animate = false) {
      cancelAnimationFrame(morph);
      activeScenario = scenario;
      const from = { ...mix };
      const to = scenarios[scenario];
      const start = performance.now();
      const step = (now) => {
        const t = animate ? Math.min(1, Math.max(0, (now - start) / 1400)) : 1;
        for (const key of Object.keys(to)) mix[key] = from[key] + (to[key] - from[key]) * ramp(t, 0, 1);
        watershed.shape(mix);
        weather(rainTime, activeScenario, raining);
        render();
        if (t < 1) morph = requestAnimationFrame(step);
      };
      step(start);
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
