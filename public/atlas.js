import { cases } from './cases.js';

const detail = document.querySelector('#case-detail');
const list = document.querySelector('#case-list');
const markerLayer = document.querySelector('#map-markers');
const mapCount = document.querySelector('#map-count');
const mapStatus = document.querySelector('#map-status');
const regionButtons = [...document.querySelectorAll('[data-region]')];
const markers = new Map();
const listButtons = new Map();
let selected = 'marcopper';
let region = 'all';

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
  pin.setAttribute('aria-label', site.name + ', ' + site.place);
  pin.setAttribute('aria-controls', 'case-detail');
  pin.title = site.name;
  pin.addEventListener('click', () => selectSite(site.id));
  point.append(pin);
  markerLayer.append(point);
  markers.set(site.id, pin);

  const row = element('button', 'case-row');
  row.type = 'button';
  row.setAttribute('aria-controls', 'case-detail');
  row.append(element('span', 'case-number', number.padStart(2, '0')), element('span', 'case-name', site.name), element('span', 'case-place', site.place));
  row.addEventListener('click', () => selectSite(site.id));
  list.append(row);
  listButtons.set(site.id, row);
}

function selectSite(id) {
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
  mapCount.textContent = matches.length + (matches.length === 1 ? ' case' : ' cases');
  if (!matches.some((site) => site.id === selected)) selectSite(matches[0].id);
}

for (const button of regionButtons) {
  button.addEventListener('click', () => filterSites(button.dataset.region));
}
selectSite(selected);

try {
  const response = await fetch(new URL('./assets/philippines.json', import.meta.url));
  if (!response.ok) throw new Error('Coastline request failed.');
  document.querySelector('#coastline').setAttribute('d', await response.json());
} catch {
  mapStatus.hidden = false;
  mapStatus.textContent = 'The coastline could not load. Choose a case from the list to keep exploring.';
}
