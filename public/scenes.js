/* Loads each scroll-driven scene when it comes near, then ties it to the reader's position. */
const clamp = (value) => Math.min(1, Math.max(0, value));

function whenNear(element, callback) {
  if (!('IntersectionObserver' in window)) return callback();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    callback();
  }, { rootMargin: '400px' });
  observer.observe(element);
}

const cycle = document.querySelector('.cycle');
if (cycle) {
  const view = cycle.querySelector('.cycle-canvas');
  const status = cycle.querySelector('#cycle-status');
  const steps = [...cycle.querySelectorAll('.cycle-steps > li')];
  whenNear(cycle, async () => {
    try {
      const [{ mountMine }, stage] = await Promise.all([import('./mine-scene.js'), import('./stage.js')]);
      const scene = mountMine(view);
      view.classList.add('three-ready');
      let shown = -1;
      const set = stage.damped((p) => scene.draw(p), -0.8);
      scene.draw(-0.8);
      stage.onScrollFrame(() => {
        const stacked = matchMedia('(max-width: 960px)').matches;
        const box = view.getBoundingClientRect();
        const probe = innerHeight * (stacked ? 0.76 : 0.52);
        const p = stage.stepProgress(steps, probe);
        const entered = box.top < innerHeight * 0.75;
        set(entered ? p : -0.8);
        const index = Math.round(p);
        if (index === shown) return;
        shown = index;
        steps.forEach((step, i) => step.classList.toggle('is-current', i === index));
        status.textContent = 'Stage ' + (index + 1) + ' of ' + steps.length + ': ' + steps[index].dataset.stage;
      });
    } catch {
      view.classList.add('three-failed');
      status.textContent = '3D is unavailable on this device. The five stages are described in full.';
    }
  });
}

const spill = document.querySelector('.spill');
if (spill) {
  const view = spill.querySelector('.spill-canvas');
  const story = spill.closest('.story');
  const steps = [...story.querySelectorAll('[data-step]')];
  whenNear(spill, async () => {
    try {
      const [{ mountSpill }, stage] = await Promise.all([import('./spill-scene.js'), import('./stage.js')]);
      const scene = mountSpill(view);
      spill.classList.add('three-ready');
      const set = stage.damped((p) => scene.draw(p), -0.9);
      scene.draw(-0.9);
      stage.onScrollFrame(() => {
        const box = view.getBoundingClientRect();
        if (box.top > innerHeight * 0.85) return set(-0.9);
        /* Beside the timeline, follow the entries. Stacked, follow the view up the screen. */
        const p = matchMedia('(max-width: 960px)').matches
          ? 2 * clamp((innerHeight * 0.72 - box.top) / (innerHeight * 0.6))
          : stage.stepProgress(steps, innerHeight * 0.66);
        set(p);
      });
    } catch {
      spill.classList.add('three-failed');
    }
  });
}

/* Locator maps: start on the whole country, then close in on the case. */
const locators = [...document.querySelectorAll('.locator[data-site]')];
if (locators.length) {
  const { cases } = await import('./cases.js');
  const ns = 'http://www.w3.org/2000/svg';
  const node = (name, attributes) => {
    const element = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  };
  for (const figure of locators) {
    const site = cases.find((item) => item.id === figure.dataset.site);
    const [lon, lat] = site.location;
    const x = (lon - 122) * 34 + 285;
    const y = (21.55 - lat) * 35 + 25;
    const far = [0, 0, 570, 655];
    const near = [x - 105, y - 66, 210, 132];
    const svg = node('svg', { viewBox: near.join(' '), preserveAspectRatio: 'xMidYMid slice', role: 'img', 'aria-label': 'Approximate location of ' + site.name + ', ' + site.place });
    const clip = node('clipPath', { id: 'clip-' + site.id });
    clip.append(node('use', { href: '#coastline' }));
    const pin = node('g', { class: 'locator-pin' });
    pin.append(node('rect', { x: x - 4, y: y - 4, width: 8, height: 8, rx: 1 }));
    svg.append(
      clip,
      node('use', { href: '#coastline', class: 'locator-land' }),
      node('image', { href: './assets/philippines-relief.webp', width: 570, height: 655, preserveAspectRatio: 'none', 'clip-path': 'url(#clip-' + site.id + ')', opacity: '.72' }),
      pin,
    );
    figure.prepend(svg);
    if (!('IntersectionObserver' in window) || document.documentElement.dataset.motion !== 'on') continue;
    svg.setAttribute('viewBox', far.join(' '));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const move = (now) => {
        const t = document.documentElement.dataset.motion === 'on' ? clamp((now - start - 150) / 1100) : 1;
        const eased = t === 1 ? 1 : 1 - 2 ** (-9 * t);
        svg.setAttribute('viewBox', far.map((value, i) => value + (near[i] - value) * eased).join(' '));
        if (t < 1) requestAnimationFrame(move);
      };
      requestAnimationFrame(move);
    }, { threshold: 0.45 });
    observer.observe(figure);
  }
}
