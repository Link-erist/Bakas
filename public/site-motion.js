const root = document.documentElement;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const activeReveals = new Set();
const storyRoutes = [];

function storyStep(story, step) {
  const { route, steps } = story;
  const index = steps.indexOf(step);
  const fraction = [0.8, 0.42, 0][index] ?? 0;
  route?.style.setProperty('--route-offset', root.dataset.motion === 'on' ? fraction : 0);
  steps.forEach((item) => item.classList.toggle('is-current', item === step));
}

for (const article of document.querySelectorAll('[data-story]')) {
  storyRoutes.push({
    route: article.querySelector('.story-route'),
    steps: [...article.querySelectorAll('[data-step]')],
  });
}

function applyMotion() {
  const enabled = !motionQuery.matches;
  root.dataset.motion = enabled ? 'on' : 'reduced';
  if (!enabled) {
    activeReveals.forEach((animation) => animation.cancel());
    for (const { route } of storyRoutes) route?.style.setProperty('--route-offset', 0);
  }
  window.dispatchEvent(new CustomEvent('bakas:motion', { detail: enabled }));
}

motionQuery.addEventListener('change', applyMotion);
applyMotion();

/* Reveals: content is always visible; motion only settles it into place. */
if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveals.unobserve(target);
      if (root.dataset.motion !== 'on') continue;
      const primary = target.matches('h2, #opener-title span');
      const animation = target.animate(
        primary
          ? [{ transform: 'translateY(.18em)', clipPath: 'inset(0 0 22% 0)' }, { transform: 'translateY(0)', clipPath: 'inset(0 0 -10% 0)' }]
          : [{ transform: 'translateY(8px)' }, { transform: 'translateY(0)' }],
        { duration: primary ? 820 : 520, easing: 'cubic-bezier(.16,1,.3,1)' },
      );
      activeReveals.add(animation);
      animation.finished.then(
        () => activeReveals.delete(animation),
        () => activeReveals.delete(animation),
      );
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: .15 });

  for (const target of document.querySelectorAll('[data-reveal], .chapter-band h2, .story-copy h3, .satellite-intro h3, .timeline h4')) {
    reveals.observe(target);
  }

  for (const story of storyRoutes) {
    if (root.dataset.motion === 'on') story.route?.style.setProperty('--route-offset', '1');
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).at(-1);
      if (visible) storyStep(story, visible.target);
    }, { rootMargin: '-24% 0px -33% 0px' });
    story.steps.forEach((step) => observer.observe(step));
  }
}

/* Chapter rail, header state, and the opener's water clouding as the reader leaves it. */
const header = document.querySelector('.site-header');
const opener = document.querySelector('.opener');
const chapters = [...document.querySelectorAll('[data-chapter]')].map((section) => ({
  section,
  chip: document.querySelector(`.rail [data-chapter="${section.id}"]`),
  link: document.querySelector(`[data-chapter-link="${section.id}"]`),
}));
let current;
let frame = 0;

function measure() {
  const total = chapters.reduce((sum, { section }) => sum + section.offsetHeight, 0) || 1;
  for (const { section, chip } of chapters) {
    chip?.parentElement.style.setProperty('--extent', (section.offsetHeight / total * 100).toFixed(2));
  }
  update();
}

function update() {
  frame = 0;
  const y = scrollY;
  const probe = y + innerHeight * .35;
  let active = chapters[0];
  for (const chapter of chapters) {
    const top = chapter.section.offsetTop;
    const height = chapter.section.offsetHeight;
    const fill = Math.min(1, Math.max(0, (probe - top) / height));
    chapter.chip?.style.setProperty('--fill', fill.toFixed(3));
    if (probe >= top) active = chapter;
  }
  if (active !== current) {
    current?.chip?.classList.remove('is-current');
    current?.link?.removeAttribute('aria-current');
    active.chip?.classList.add('is-current');
    active.link?.setAttribute('aria-current', 'true');
    current = active;
  }
  const openerEnd = opener.offsetHeight - header.offsetHeight;
  header.toggleAttribute('data-over', y < openerEnd - 4);
  const silt = Math.min(1, Math.max(0, y / Math.max(openerEnd, 1)));
  opener.style.setProperty('--silt-mix', (silt * 48).toFixed(1) + '%');
}

addEventListener('scroll', () => { frame ||= requestAnimationFrame(update); }, { passive: true });
if ('ResizeObserver' in window) {
  new ResizeObserver(() => requestAnimationFrame(measure)).observe(document.querySelector('main'));
} else {
  addEventListener('resize', measure);
}
measure();

/* Satellite comparison: a range input drives the divider, so keyboard and touch both work. */
for (const compare of document.querySelectorAll('.compare')) {
  const input = compare.querySelector('input');
  const set = () => compare.style.setProperty('--pos', input.value + '%');
  input.addEventListener('input', set);
  set();
}

/* The satellite divider sweeps once when first seen, to show that it moves. Any touch stops it. */
if ('IntersectionObserver' in window) {
  for (const compare of document.querySelectorAll('.compare')) {
    const input = compare.querySelector('input');
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    for (const type of ['pointerdown', 'keydown', 'input']) input.addEventListener(type, stop);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (root.dataset.motion !== 'on' || input.value !== '50') return;
      const start = performance.now();
      const sweep = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / 1800));
        compare.style.setProperty('--pos', (50 + 28 * Math.sin(t * Math.PI * 2) * (1 - t * 0.35)).toFixed(2) + '%');
        if (t < 1) frame = requestAnimationFrame(sweep);
        else compare.style.setProperty('--pos', input.value + '%');
      };
      frame = requestAnimationFrame(sweep);
    }, { threshold: 0.6 });
    observer.observe(compare);
  }
}
