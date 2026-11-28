const terrain = document.querySelector('#terrain');
const scenarioNote = document.querySelector('#scenario-note');
const modelStatus = document.querySelector('#model-status');
const modelView = document.querySelector('#model-view');
const rainButton = document.querySelector('#rain-button');
const rainNote = document.querySelector('#rain-note');
const duration = 4800;
const scenarios = {
  forested: 'Vegetation and roots help hold soil in place. Rain still runs downhill into the stream.',
  disturbed: 'Exposed soil and rock can send more sediment downhill. The brown channel shows one possible path into the stream.',
  controls: 'A diversion channel and settling pond can slow runoff and trap some sediment. Their effectiveness depends on design, upkeep, and storm size.',
};
const runoffNotes = {
  forested: 'Runoff gathers in the stream. Vegetation helps hold soil on the slope.',
  disturbed: 'Runoff carries loose sediment from exposed ground into the stream.',
  controls: 'The diversion leads to a settling pond, where some sediment can settle.',
};
let scenario = 'forested';
let model;
let elapsed = 0;
let rainState = 'ready';
let startedAt;
let rainFrame;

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
    if (rainState === 'done') rainNote.textContent = runoffNotes[scenario];
  });
}
for (const button of modelView.querySelectorAll('button')) {
  button.addEventListener('click', () => model?.view(button.dataset.view));
}

function motionOn() {
  return document.documentElement.dataset.motion === 'on';
}

function drawRain() {
  const falling = rainState === 'playing' && elapsed < 4150;
  const weatherShown = rainState !== 'ready';
  terrain.classList.toggle('is-raining', falling);
  terrain.classList.toggle('show-runoff', weatherShown);
  terrain.style.setProperty('--storm-opacity', falling ? Math.min(.9, .3 + elapsed / 1350) : 0);
  model?.drawWeather(weatherShown ? elapsed / 1000 : null, falling);
}

function setRainState(next) {
  cancelAnimationFrame(rainFrame);
  rainState = next;
  const labels = motionOn()
    ? { ready: 'Play rain', playing: 'Pause rain', paused: 'Resume rain', done: 'Replay rain' }
    : { ready: 'Show runoff', playing: 'Show runoff', paused: 'Show runoff', done: 'Hide runoff' };
  rainButton.textContent = labels[rainState];
  if (next === 'ready') rainNote.textContent = 'Compare how runoff travels under each scenario.';
  if (next === 'done') rainNote.textContent = runoffNotes[scenario];
  drawRain();
}

function updateRain(now) {
  elapsed = Math.min(now - startedAt, duration);
  if (elapsed === duration) {
    setRainState('done');
    return;
  }
  drawRain();
  rainFrame = requestAnimationFrame(updateRain);
}

function playRain() {
  if (rainState !== 'paused') elapsed = 0;
  startedAt = performance.now() - elapsed;
  setRainState('playing');
  rainFrame = requestAnimationFrame(updateRain);
}

rainButton.hidden = false;
rainButton.addEventListener('click', () => {
  if (!motionOn()) {
    elapsed = duration;
    setRainState(rainState === 'done' ? 'ready' : 'done');
  } else if (rainState === 'playing') {
    setRainState('paused');
  } else {
    playRain();
  }
});
window.addEventListener('bakas:motion', ({ detail }) => {
  if (!detail && (rainState === 'paused' || rainState === 'playing')) {
    elapsed = duration;
    setRainState('done');
  } else if (rainState !== 'playing') {
    setRainState(rainState);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && rainState === 'playing') setRainState('paused');
});

async function loadModel() {
  try {
    const { mountTerrain } = await import('./terrain.js');
    model = mountTerrain(terrain, scenario);
    terrain.classList.add('three-ready');
    drawRain();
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
  let entered = false;
  new IntersectionObserver(([entry]) => {
    const visible = entry.intersectionRatio >= .15;
    if (visible && !entered) {
      entered = true;
      if (motionOn() && rainState === 'ready') playRain();
    }
    if (!visible && rainState === 'playing') setRainState('paused');
  }, { threshold: .15 }).observe(terrain);
} else {
  loadModel();
}
