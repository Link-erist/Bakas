const terrain = document.querySelector('#terrain');
const scenarioNote = document.querySelector('#scenario-note');
const modelStatus = document.querySelector('#model-status');
const modelView = document.querySelector('#model-view');
const scenarios = {
  forested: 'Vegetation and roots help hold soil in place. Rain still runs downhill into the stream.',
  disturbed: 'Exposed soil and rock can send more sediment downhill. The brown channel shows one possible path into the stream.',
  controls: 'A diversion channel and settling pond can slow runoff and trap some sediment. Their effectiveness depends on design, upkeep, and storm size.',
};
let scenario = 'forested';
let model;

for (const button of document.querySelectorAll('[data-scenario]')) {
  if (button === terrain) continue;
  button.addEventListener('click', () => {
    scenario = button.dataset.scenario;
    for (const option of document.querySelectorAll('button[data-scenario]')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    scenarioNote.textContent = scenarios[scenario];
    terrain.dataset.scenario = scenario;
    model?.setScenario(scenario);
  });
}
for (const button of modelView.querySelectorAll('button')) {
  button.addEventListener('click', () => model?.view(button.dataset.view));
}

async function loadModel() {
  try {
    const { mountTerrain } = await import('./terrain.js');
    model = mountTerrain(terrain, scenario);
    terrain.classList.add('three-ready');
    modelView.hidden = false;
    modelStatus.textContent = 'Drag to rotate · Pinch or scroll to zoom';
  } catch {
    modelStatus.textContent = '3D is unavailable on this device. The diagrams and scenario controls still work.';
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadModel();
  }, { rootMargin: '260px' });
  observer.observe(terrain);
} else {
  loadModel();
}
