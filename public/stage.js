/* Shared plumbing for the scroll-driven Three.js scenes: renderer, damping and scroll progress. */
import * as THREE from 'three';

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const ramp = (value, start, end) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};
export const gaussian = (value, width) => Math.exp(-((value / width) ** 2));
export const noise = (x, z) => Math.sin(x * 2.68 + z * 0.94) * Math.cos(z * 2.13 - x * 0.83);
export const motionOn = () => document.documentElement.dataset.motion === 'on';

/* Renders on demand only: nothing runs while the reader is still. */
export function createStage(container, { position, target, fov = 34, fit = 1.5 }) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#f9f4df', '#819477', 2.15));
  const sun = new THREE.DirectionalLight('#ffe4bd', 2.1);
  sun.position.set(-6, 10, 6);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 90);
  camera.position.set(...position);
  camera.lookAt(...target);
  const render = () => renderer.render(scene, camera);
  const resize = () => {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.zoom = Math.min(1.1, camera.aspect / fit);
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    render();
  };
  new ResizeObserver(resize).observe(container);
  resize();
  return { scene, camera, render };
}

/* A height field whose shape and colour can be rewritten every frame, with soil sides. */
export function createGround({ width, depth, columns, rows, base = -0.2 }) {
  const top = new THREE.PlaneGeometry(width, depth, columns, rows);
  top.rotateX(-Math.PI / 2);
  const positions = top.attributes.position;
  const colors = new THREE.BufferAttribute(new Float32Array(positions.count * 3), 3);
  top.setAttribute('color', colors);
  const halfW = width / 2;
  const halfD = depth / 2;
  const edge = [
    (i) => [-halfW + width * i, halfD],
    (i) => [halfW, halfD - depth * i],
    (i) => [halfW - width * i, -halfD],
    (i) => [-halfW, -halfD + depth * i],
  ];
  const segments = columns;
  const sides = new THREE.BufferGeometry();
  const wall = new THREE.BufferAttribute(new Float32Array(edge.length * segments * 18), 3);
  sides.setAttribute('position', wall);

  const group = new THREE.Group();
  group.add(
    new THREE.Mesh(top, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true })),
    new THREE.Mesh(sides, new THREE.MeshStandardMaterial({ color: '#705645', side: THREE.DoubleSide, flatShading: true })),
  );
  const paint = new THREE.Color();

  function update(heightAt, colorAt) {
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const y = heightAt(x, z);
      positions.setY(i, y);
      colorAt(paint, x, z, y);
      colors.setXYZ(i, paint.r, paint.g, paint.b);
    }
    positions.needsUpdate = colors.needsUpdate = true;
    let offset = 0;
    for (const side of edge) {
      for (let i = 0; i < segments; i++) {
        const [ax, az] = side(i / segments);
        const [bx, bz] = side((i + 1) / segments);
        const ay = heightAt(ax, az);
        const by = heightAt(bx, bz);
        wall.array.set([ax, ay, az, ax, base, az, bx, by, bz, ax, base, az, bx, base, bz, bx, by, bz], offset);
        offset += 18;
      }
    }
    wall.needsUpdate = true;
    sides.computeVertexNormals();
  }
  return { group, update };
}

/* A ribbon draped over the ground; draw a fraction of it to show something travelling. */
export function createRibbon(points, width, color, lift = 0.05) {
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array((points.length - 1) * 18), 3);
  geometry.setAttribute('position', positions);
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  function drape(heightAt) {
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, az] = points[i];
      const [bx, bz] = points[i + 1];
      const angle = Math.atan2(bz - az, bx - ax);
      const wx = width * Math.sin(angle);
      const wz = -width * Math.cos(angle);
      const corner = (x, z) => [x, heightAt(x, z) + lift, z];
      const a = corner(ax - wx, az - wz);
      const b = corner(ax + wx, az + wz);
      const c = corner(bx - wx, bz - wz);
      const d = corner(bx + wx, bz + wz);
      positions.array.set([...a, ...b, ...c, ...b, ...d, ...c], i * 18);
    }
    positions.needsUpdate = true;
  }
  const reveal = (fraction) => geometry.setDrawRange(0, Math.round(clamp(fraction) * (points.length - 1)) * 6);
  return { mesh, material, drape, reveal };
}

/* Ease toward a target value, or jump to it when the reader prefers less motion. */
export function damped(apply, initial) {
  let current = initial;
  let goal = initial;
  let frame = 0;
  let last = 0;
  function tick(now) {
    const dt = Math.min(64, now - last);
    last = now;
    current += (goal - current) * (1 - Math.exp(-dt / 170));
    if (Math.abs(goal - current) < 0.002) current = goal;
    apply(current);
    frame = current === goal ? 0 : requestAnimationFrame(tick);
  }
  return (next) => {
    goal = next;
    if (!motionOn()) {
      cancelAnimationFrame(frame);
      frame = 0;
      current = Math.round(next);
      apply(current);
      return;
    }
    if (frame || current === goal) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
}

/* Continuous index across a list of steps, holding on each one before moving to the next. */
export function stepProgress(steps, probe) {
  const marks = steps.map((step) => {
    const box = step.getBoundingClientRect();
    return box.top + Math.min(box.height / 2, 90);
  });
  const next = marks.findIndex((mark) => mark > probe);
  if (next === 0) return 0;
  if (next === -1) return steps.length - 1;
  const t = (probe - marks[next - 1]) / (marks[next] - marks[next - 1]);
  return next - 1 + ramp(t, 0.15, 0.85);
}

export function onScrollFrame(callback) {
  let frame = 0;
  const queue = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      callback();
    });
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('bakas:motion', queue);
  queue();
}
