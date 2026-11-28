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

if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveals.unobserve(target);
      if (root.dataset.motion !== 'on') continue;
      const primary = target.matches('h2, h3, #atlas-title span');
      const animation = target.animate(
        [{ transform: primary ? 'translateY(.32em)' : 'translateY(7px)' }, { transform: 'translateY(0)' }],
        { duration: primary ? 660 : 440, easing: 'cubic-bezier(.18,.77,.27,1)' },
      );
      activeReveals.add(animation);
      animation.finished.then(
        () => activeReveals.delete(animation),
        () => activeReveals.delete(animation),
      );
      if (primary) target.classList.add('has-arrived');
    }
  }, { rootMargin: '0px 0px -5% 0px', threshold: .15 });

  for (const target of document.querySelectorAll(
    '[data-reveal], .section-head h2, .section-head p, .story-copy h3, .timeline h4, .watershed-text h2, .action-layout h2, .sources-grid h2, .impact-list h3',
  )) {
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
