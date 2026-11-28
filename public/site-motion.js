const root = document.documentElement;
const motionToggle = document.querySelector('#motion-toggle');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let chosenMotion;

try {
  chosenMotion = localStorage.getItem('bakas-motion');
} catch {
  // The control still works for this visit.
}

function applyMotion() {
  const reduced = chosenMotion ? chosenMotion === 'reduced' : motionQuery.matches;
  root.dataset.motion = reduced ? 'reduced' : 'on';
  motionToggle.setAttribute('aria-pressed', String(reduced));
  window.dispatchEvent(new CustomEvent('bakas:motion', { detail: !reduced }));
}

motionToggle.hidden = false;
motionToggle.addEventListener('click', () => {
  chosenMotion = root.dataset.motion === 'on' ? 'reduced' : 'on';
  try {
    localStorage.setItem('bakas-motion', chosenMotion);
  } catch {
    // Storage is optional.
  }
  applyMotion();
});
motionQuery.addEventListener('change', applyMotion);
applyMotion();

for (const story of document.querySelectorAll('[data-story]')) {
  const steps = [...story.querySelectorAll('[data-step]')];
  const route = story.querySelector('.story-route');
  const choices = steps.map((step, index) => {
    const title = step.querySelector('h4');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title.textContent;
    button.addEventListener('click', () => focusStep(index));
    title.replaceChildren(button);
    return button;
  });

  function focusStep(index) {
    choices.forEach((button, choice) => {
      if (choice === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    route.style.setProperty('--route-offset', [0.8, 0.42, 0][index]);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).at(-1);
      if (visible) focusStep(steps.indexOf(visible.target));
    }, { rootMargin: '-31% 0px -38% 0px' });
    route.style.setProperty('--route-offset', '1');
    steps.forEach((step) => observer.observe(step));
  } else {
    focusStep(0);
  }
}

const photoControls = document.querySelector('.photo-options');
const photoButtons = [...photoControls.querySelectorAll('button')];
const photos = [...photoControls.parentElement.querySelectorAll('[data-photo]')];
photoControls.hidden = false;
for (const selected of photoButtons) {
  selected.addEventListener('click', () => {
    if (selected.getAttribute('aria-pressed') === 'true') return;
    photoButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
    const photo = photos.find((figure) => figure.dataset.photo === selected.dataset.viewPhoto);
    photos.forEach((figure) => { figure.hidden = figure !== photo; });
    if (root.dataset.motion === 'on') {
      photo.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 330 });
    }
  });
}

const recordCheck = document.querySelector('#record-check');
const recordFeedback = document.querySelector('#record-feedback');
const recordOptions = [...recordCheck.querySelectorAll('button')];
const recordExplanations = {
  photo: 'The photo shows where and when the water looked cloudy. It cannot tell you how water quality changed across the river or over time.',
  permit: 'A permit lists the conditions the operator should follow. You still need measurements to see what was in the water.',
  sample: 'Start with tests taken upstream and downstream on comparable dates. Repeat sampling helps separate a persistent pattern from a one-off observation.',
};
recordCheck.hidden = false;
for (const option of recordOptions) {
  option.addEventListener('click', () => {
    recordOptions.forEach((button) => button.setAttribute('aria-pressed', String(button === option)));
    recordFeedback.textContent = recordExplanations[option.dataset.record];
    if (root.dataset.motion === 'on') {
      recordFeedback.getAnimations().forEach((animation) => animation.cancel());
      recordFeedback.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 285 });
    }
  });
}
