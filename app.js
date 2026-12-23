const catalog = window.catalog;
const practice = window.practice.map(item => ({
  ...item, name: catalog.students.find(student => student.id === item.id).name,
  topic: item.project + ' · ' + item.topic
}));
let students = catalog.students;
const icons = {
 document: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7"/></svg>',
 archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4zM10 4v3h3V4m-3 6h3m-3 3h3m-3 3h3"/><path d="M17 16v5m-2-2 2 2 2-2"/></svg>',
 download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>'
};
const size = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' МБ' : Math.ceil(n / 1024) + ' КБ';
const normalized = text => text.toLocaleLowerCase('ru').replace(/ё/g, 'е');
function download(file, title, type, name) {
  const anchor = document.createElement('a');
  anchor.className = 'download ' + type;
  anchor.href = file.url.split('/').map(encodeURIComponent).join('/');
  anchor.download = '';
  if (file.updated) anchor.title = 'Файл обновлён ' + formatUpdated(file.updated);
  anchor.setAttribute('aria-label', 'Скачать ' + title + ' — ' + name);
  anchor.innerHTML = (type === 'bundle' ? icons.archive : icons.document) + '<span>' + title + '<small>' + size(file.bytes) + '</small></span>';
  return anchor;
}
function formatUpdated(value) {
  return new Intl.DateTimeFormat('ru-RU', {dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Moscow'}).format(new Date(value));
}
function render(query='') {
  const terms = normalized(query.trim()).split(/\s+/).filter(Boolean);
  const items = students.filter(s => terms.every(t => normalized(s.name + ' ' + s.topic).includes(t)));
  const list = document.getElementById('catalog');
  list.replaceChildren();
  for (const student of items) {
    const row = document.createElement('article');
    row.className = 'student';
    const identity = document.createElement('div');
    identity.className = 'identity';
    const monogram = document.createElement('span');
    monogram.className = 'monogram';
    monogram.setAttribute('aria-hidden', 'true');
    monogram.textContent = student.name.split(' ').slice(0, 2).map(p => p[0]).join('');
    const content = document.createElement('div');
    const name = document.createElement('h3');
    name.textContent = student.name;
    const topic = document.createElement('p');
    topic.textContent = student.topic;
    const updated = document.createElement('div');
    updated.className = 'updated';
    updated.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Обновлено: </span>';
    const time = document.createElement('time');
    time.dateTime = student.updated;
    time.textContent = formatUpdated(student.updated);
    updated.append(time);
    content.append(name, topic, updated);
    identity.append(monogram, content);
    const actions = document.createElement('div');
    actions.className = 'downloads';
    actions.append(download(student.files.docx, 'Word', 'docx', student.name), download(student.files.pdf, 'PDF', 'pdf', student.name), download(student.files.zip, student.files.pptx ? 'Word + PDF' : 'Скачать оба', 'bundle', student.name));
    if (student.files.pptx) {
      actions.append(download(student.files.pptx, 'Презентация', 'pptx', student.name));
    }
    row.append(identity, actions);
    list.append(row);
  }
  list.hidden = items.length === 0;
  document.getElementById('empty').hidden = items.length !== 0;
  document.getElementById('results').textContent = 'Показано ' + items.length + ' из ' + students.length;
}
const search = document.getElementById('search');
search.addEventListener('input', () => render(search.value));
document.getElementById('reset').addEventListener('click', () => {search.value = '';render();search.focus();});
document.addEventListener('keydown', event => {if (event.key === '/' && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {event.preventDefault();search.focus();}});

for (const material of catalog.materials) {
  const card = document.createElement('article');
  card.className = 'material';
  const heading = document.createElement('div');
  heading.className = 'material-head';
  heading.innerHTML = icons.document;
  const title = document.createElement('h3');
  title.textContent = material.title;
  heading.append(title);
  card.append(heading, download(material, material.format === 'pdf' ? 'PDF' : 'Word', material.format, material.title));
  document.getElementById('materials').append(card);
}

const description = document.querySelector('.description');
const original = description.textContent;
function selectSection() {
  const active = location.hash === '#practice' || (location.hash === '#reports' && students === practice);
  const next = active ? practice : catalog.students;
  if (students !== next) search.value = '';
  students = next;
  const hash = active ? '#practice' : '#diplomas';
  for (const link of document.querySelectorAll('.switch a')) {
    if (link.hash === hash) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('.nav-main').href = hash;
  document.querySelector('.nav-main').textContent = active ? 'Практика' : 'Дипломы';
  document.querySelector('footer a').href = hash;
  document.querySelector('.eyebrow').textContent = active ? '4 КУРС / 21–27 ДЕКАБРЯ 2026' : '4 КУРС';
  document.querySelector('h1').textContent = active ? 'Производственная практика' : 'Дипломы';
  description.textContent = active ? 'ООО «МедСофт» · В каждом комплекте отчёт, дневник, аттестационный лист и отзыв. Презентации для защиты обеих практик доступны отдельно в формате PPTX.' : original;
  document.querySelector('footer span').textContent = active ? 'Производственная практика · 4 курс' : 'Дипломы · 4 курс';
  document.getElementById('total').textContent = students.length;
  document.getElementById('guides').hidden = active;
  document.querySelector('nav a[href="#guides"]').hidden = active;
  render(search.value);
  if (location.hash === '#guides') document.getElementById('guides').scrollIntoView();
  else if (location.hash) window.scrollTo(0,0);
}
window.addEventListener('hashchange', selectSection);
document.querySelector('footer a').addEventListener('click', () => window.scrollTo(0,0));
selectSection();
