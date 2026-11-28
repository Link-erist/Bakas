import { cases } from './cases.js';

const detail = document.querySelector('#case-detail');
const list = document.querySelector('#case-list');
const markerLayer = document.querySelector('#map-markers');
const mapCount = document.querySelector('#map-count');
const mapStatus = document.querySelector('#map-status');
const mapWorld = document.querySelector('.map-world');
const mapSelection = document.querySelector('#map-selection');
const mapSelectionName = document.querySelector('#map-selection-name');
const mapSelectionPlace = document.querySelector('#map-selection-place');
const regionLabels = [...document.querySelectorAll('[data-map-region]')];
const resetButton = document.querySelector('#reset-map');
const detailJump = document.querySelector('.jump-to-case');
const regionButtons = [...document.querySelectorAll('[data-region]')];
const markers = new Map();
const listButtons = new Map();
const pinPositions = new Map();
const regionViews = {
  Luzon: [0.49, 0.40, 1.49],
  Visayas: [0.64, 0.57, 1.60],
  Mindanao: [0.68, 0.70, 1.51],
};
let selected = 'marcopper';
let region = 'all';
let detailAnimation;
let mapLabelAnimation;
detail.tabIndex = -1;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

for (const [index, site] of cases.entries()) {
  const [lon, lat] = site.location;
  const x = (lon - 122) * 34 + 285;
  const y = (21.55 - lat) * 35 + 25;
  const [dx, dy] = site.markerOffset ?? [0, 0];
  pinPositions.set(site.id, [(x + dx) / 570, (y + dy) / 655]);
  const number = String(index + 1);
  const point = element('div', 'map-point');
  point.style.left = (x + dx) / 570 * 100 + '%';
  point.style.top = (y + dy) / 655 * 100 + '%';

  if (dx || dy) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    for (const [key, value] of Object.entries({ x1: x, y1: y, x2: x + dx, y2: y + dy })) {
      line.setAttribute(key, value);
    }
    line.classList.add('leader');
    document.querySelector('.map-art').append(line);
    point.leader = line;
  }

  const pin = element('button', 'map-pin', number);
  pin.type = 'button';
  pin.setAttribute('aria-label', number + ' ' + site.name + ', ' + site.place);
  pin.setAttribute('aria-controls', 'case-detail');
  pin.title = site.name;
  pin.addEventListener('click', () => selectSite(site.id));
  pin.addEventListener('focus', () => {
    const frame = mapWorld.parentElement.getBoundingClientRect();
    const bounds = pin.getBoundingClientRect();
    if (bounds.top < frame.top || bounds.bottom > frame.bottom || bounds.left < frame.left || bounds.right > frame.right) {
      showMap({ islandGroup: region });
    }
  });
  point.append(pin);
  markerLayer.append(point);
  markers.set(site.id, pin);

  const row = element('button', 'case-row');
  row.type = 'button';
  row.setAttribute('aria-controls', 'case-detail');
  row.append(element('span', 'case-number', number.padStart(2, '0')), element('span', 'case-name', site.name), element('span', 'case-place', site.place));
  row.addEventListener('click', () => {
    selectSite(site.id);
    detail.focus();
  });
  list.append(row);
  listButtons.set(site.id, row);
}

function showMap({ site, islandGroup } = {}) {
  const home = !site && !regionViews[islandGroup];
  let [x, y, scale] = regionViews[islandGroup] ?? [0.5, 0.5, 1];
  if (site) {
    [x, y] = pinPositions.get(site.id);
    scale = region === 'all' ? 1.35 : 1.67;
  }
  const visiblePins = cases.filter((item) => region === 'all' || item.region === region)
    .map((item) => pinPositions.get(item.id));
  const cameraOffset = (axis, position) => {
    const transformed = visiblePins.map((point) => (point[axis] - 0.5) * scale + 0.5);
    const min = Math.max(1 - scale, 0.085 - Math.min(...transformed));
    const max = Math.min(scale - 1, 0.915 - Math.max(...transformed));
    return Math.max(min, Math.min(max, (0.5 - position) * 1.15));
  };
  mapWorld.style.setProperty('--camera-x', (cameraOffset(0, x) * 100) + '%');
  mapWorld.style.setProperty('--camera-y', (cameraOffset(1, y) * 100) + '%');
  mapWorld.style.setProperty('--camera-scale', scale);
  mapWorld.style.setProperty('--pin-scale', 1 / scale);
  resetButton.setAttribute('aria-disabled', String(home));
  mapSelection.hidden = home;
  const activeRegion = site?.region ?? islandGroup;
  for (const label of regionLabels) {
    label.classList.toggle('is-current-region', label.dataset.mapRegion === activeRegion);
  }
  if (!home) {
    mapSelectionName.textContent = site?.name ?? islandGroup;
    mapSelectionPlace.textContent = site
      ? site.place + ' · ' + site.region
      : visiblePins.length + (visiblePins.length === 1 ? ' case' : ' cases');
    mapLabelAnimation?.cancel();
    if (document.documentElement.dataset.motion === 'on') {
      mapLabelAnimation = mapSelection.animate(
        [{ opacity: .78, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 365, easing: 'cubic-bezier(.2,.74,.21,1)' },
      );
    }
  }
}

function selectSite(id, focusMap = true) {
  selected = id;
  const site = cases.find((item) => item.id === id);
  const meta = element('p', 'case-meta', site.place + ' · ' + site.region);
  const heading = element('h3', '', site.name);
  const tags = element('p', 'case-tags');
  tags.append(element('span', '', site.mineral), element('span', '', site.context));
  const facts = element('dl', 'case-facts');
  for (const [label, body] of [['What the record says', site.event], ['Why it matters', site.takeaway]]) {
    facts.append(element('dt', '', label), element('dd', '', body));
  }
  const references = element('ul', 'case-sources');
  for (const [label, url] of site.sources) {
    const item = element('li');
    const link = element('a', '', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    item.append(link);
    references.append(item);
  }
  detail.replaceChildren(meta, heading, tags, facts, references);
  if (document.getElementById(id + '-story')) {
    const story = element('a', 'story-link', 'Explore the case story');
    story.href = '#' + id + '-story';
    references.before(story);
  }
  if (focusMap) showMap({ site });
  detailAnimation?.cancel();
  if (focusMap && document.documentElement.dataset.motion === 'on') {
    detailAnimation = detail.animate(
      [{ opacity: 0.88, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 340, easing: 'cubic-bezier(.2,.74,.21,1)' },
    );
  }

  for (const site of cases) {
    for (const button of [markers.get(site.id), listButtons.get(site.id)]) {
      button.setAttribute('aria-pressed', String(site.id === selected));
    }
  }
}

function filterSites(nextRegion) {
  region = nextRegion;
  const matches = cases.filter((site) => region === 'all' || region === site.region);
  for (const site of cases) {
    const point = markers.get(site.id).parentElement;
    const visible = matches.includes(site);
    point.hidden = !visible;
    if (point.leader) point.leader.classList.toggle('filtered', !visible);
    listButtons.get(site.id).hidden = !visible;
  }
  for (const button of regionButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.region === region));
  }
  const regionName = region === 'all' ? '' : ' ' + region;
  mapCount.textContent = matches.length + regionName + (matches.length === 1 ? ' case' : ' cases');
  if (!matches.some((site) => site.id === selected)) selectSite(matches[0].id, false);
  showMap({ islandGroup: region });
}

for (const button of regionButtons) {
  button.addEventListener('click', () => filterSites(button.dataset.region));
}
resetButton.addEventListener('click', () => showMap());
detailJump.addEventListener('click', () => detail.focus({ preventScroll: true }));
window.addEventListener('bakas:motion', () => {
  detailAnimation?.cancel();
  mapLabelAnimation?.cancel();
});
selectSite(selected, false);
showMap();

try {
  const response = await fetch(new URL('./assets/philippines.json', import.meta.url));
  if (!response.ok) throw new Error('Coastline request failed.');
  document.querySelector('#coastline').setAttribute('d', await response.json());
} catch {
  mapStatus.hidden = false;
  mapStatus.textContent = 'The coastline could not load. Choose a case from the list to keep exploring.';
}
