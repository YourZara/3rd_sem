'use strict';
const main = document.querySelector('main');
const $ = selector => main.querySelector(selector);
const marks = ['∫','Aa','◩','Σ','δ','µP','Ω'];
const allUnits = courses.flatMap(c => c.units);
const id = c => c.code.replace(' ', '');
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = path => {
  const [base, fragment] = path.split('#');
  return base.split('/').map(encodeURIComponent).join('/') + (fragment ? '#' + fragment : '');
};
const link = (path, label, cls = 'action') =>
  `<a class="${cls}" target="_blank" rel="noopener" href="${href(path)}">${esc(label)}</a>`;
const key = u => 'bct:unit:' + u.topic;
const completed = new Set();
function warn() {
  document.querySelector('#storage').textContent = 'Storage unavailable. Progress lasts until you reload.';
}
try {
  for (const u of allUnits) if (localStorage.getItem(key(u)) === '1') completed.add(u);
} catch { warn(); }

function meter(units) {
  const n = units.filter(u => completed.has(u)).length;
  return `<small>${n} of ${units.length} units reviewed</small>
    <progress aria-label="Units reviewed" value="${n}" max="${units.length}"></progress>`;
}

function card(c) {
  return `<a class="card" href="#${id(c)}">
    <div class="cardtop"><b class="mark" aria-hidden="true">${marks[courses.indexOf(c)]}</b>${c.code}<span aria-hidden="true">→</span></div>
    <h2>${esc(c.name)}</h2><div>${meter(c.units)}</div></a>`;
}

function home() {
  main.innerHTML = `<div class="intro row"><div><div class="kicker">Computer Engineering · Pokhara</div>
    <h1>Study desk</h1><p>Pick a course to practise, review a unit or open a past paper.</p></div>
    <div class="meter">${meter(allUnits)}</div></div>
    <section><div class="row"><h2>Semester 3</h2><a class="action" href="#library">Browse all files →</a></div>
    <div class="grid">${courses.slice(0,6).map(card).join('')}</div></section>
    <section><h2>Semester 2 &amp; practical tools</h2>
    <div class="extra">${card(courses[6])}
    <div class="box"><h2>Lab shortcuts</h2><p>Trace an 8085 program, draw a raster line or work through a data analysis lab.</p>
    <div class="actions">${['dyna85.html','Study-site/index.html','Presentation/index.html','Data Science lab manual.pdf'].map((suffix,i) =>
      link(files.find(f => f.path.endsWith('/'+suffix)).path,['DYNA-85 trainer','Graphics units 1–2','Ellipse presentation','Data Science labs'][i])).join('')}</div></div></div></section>`;
}

function unitRow(u, i) {
  return `<article class="unit">
    <div class="unithead"><label class="tick"><input type="checkbox" aria-label="Reviewed ${esc(u.topic)}" ${completed.has(u) ? 'checked' : ''}></label>
    <button aria-controls="u${i}" aria-expanded="false"><small>Unit ${i+1} · ${u.marks} marks</small>${esc(u.topic)}</button></div>
    <div class="body" id="u${i}" hidden><p>${esc(u.question)}</p>
    <details><summary>Check answer</summary><p>${esc(u.answer)}</p></details>${link(u.path, u.label+' →')}</div>
    </article>`;
}

function course(c) {
  main.innerHTML = `<a class="back" href="#home">← Study desk</a>
    <div class="row"><div><div class="kicker">Semester ${c.folder === 'ECM' ? 2 : 3} · ${c.code}</div>
    <h1>${esc(c.name)}</h1></div><div class="meter" aria-live="polite">${meter(c.units)}</div></div>
    <div class="actions">${link(c.syllabus,'Syllabus')}${link(c.scans,'Exam scans')}
    <a class="action primary" href="#library/${id(c)}">All ${Object.keys(c.files).length} files →</a></div>
    <div class="columns"><div><h2>Unit practice</h2>
    <p>Open a question. Tick the unit once you can explain your answer. Marks are approximate.</p>
    ${c.units.map(unitRow).join('')}</div>
    <aside class="side"><div class="box"><h2>Past papers</h2>
    <p>Open a sitting or use its PDF page number.</p>
    ${Object.entries(c.sessions).map(([term,page]) => `<a class="term" target="_blank" rel="noopener" href="${href(c.scans)}#page=${page}">${term} <small>p. ${page} →</small></a>`).join('')}
    ${c.transcript ? link(c.transcript,'Selected transcripts') : ''}</div>
    <div class="box"><h2>Study plan</h2><p>${esc(c.plan)}</p><h3>Try this</h3><p>${esc(c.practice)}</p></div></aside></div>`;
  main.querySelectorAll('.unit').forEach((row, i) => {
    const u = c.units[i], button = row.querySelector('button'), panel = row.querySelector('.body');
    button.onclick = () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    };
    row.querySelector('input').onchange = e => {
      const checked = e.target.checked;
      if (checked) completed.add(u);
      else completed.delete(u);
      $('.meter').innerHTML = meter(c.units);
      try {
        if (checked) localStorage.setItem(key(u),'1');
        else localStorage.removeItem(key(u));
      } catch { warn(); }
    };
  });
}

const normal = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'');
const files = courses.flatMap(c => Object.entries(c.files).map(([path,bytes]) => {
  const ext = path.split('.').pop().toUpperCase();
  const labels = [];
  if (path === c.scans) labels.push('past questions pyq pqy exams papers', ...Object.keys(c.sessions));
  if (path === c.transcript) labels.push('past questions pyq pqy exams papers text');
  if (path === c.syllabus) labels.push('official syllabus curriculum');
  if (path.endsWith('dyna85.html')) labels.push('8085 trainer');
  if (path.includes('/Study-site/')) labels.push('graphics notes interactive');
  for (const u of c.units) if (u.path.split('#')[0] === path && path !== c.syllabus) labels.push(u.topic);
  const search = normal([path,c.name,c.short,c.code,c.aliases,...labels].join(' '));
  const rank = [c.syllabus,c.scans,c.transcript].indexOf(path);
  return {path,bytes,c,ext,search,rank:rank < 0 ? 3 : rank};
})).sort((a,b) => a.rank - b.rank);

function library(selected) {
  main.innerHTML = `<div class="intro"><div class="kicker">IOE WRC · BCT</div>
    <h1>Library</h1><p>Search by course, code, filename or exam session.</p></div>
    <div class="filters"><input type="search" aria-label="Search files" placeholder="Try ENEE 154, 2083 Kartik or 8085">
    <select id="subject" aria-label="Subject"><option value="">All subjects</option>
    ${courses.map(c => `<option value="${id(c)}">${c.short}</option>`).join('')}</select>
    <select id="format" aria-label="Format"><option value="">All formats</option>
    ${[...new Set(files.map(f => f.ext))].sort().map(x => `<option>${esc(x)}</option>`).join('')}</select>
    <button id="clear">Clear</button></div>
    <div class="row"><p role="status" id="status"></p><div id="jump"></div></div><div id="results"></div>`;
  const q = $('input'), subject = $('#subject'), format = $('#format');
  subject.value = selected ? id(selected) : '';
  function show() {
    const c = courses.find(x => id(x) === subject.value);
    const words = q.value.split(/\s+/).map(normal).filter(Boolean);
    const matches = files.filter(f => (!c || f.c === c) && (!format.value || f.ext === format.value)
      && words.every(word => f.search.includes(word)));
    $('#status').textContent = matches.length ? `${matches.length} of ${files.length} files` : 'No files found. Try fewer words or clear filters.';
    $('#jump').innerHTML = c ? `<a class="back" href="#${id(c)}">← ${c.short} study guide</a>` : '';
    $('#results').innerHTML = matches.map(({path,c,bytes,ext}) => {
      const size = bytes >= 1048576 ? (bytes/1048576).toFixed(1)+' MiB' : Math.ceil(bytes/1024)+' KiB';
      const title = path === c.syllabus ? c.name+' syllabus' : path.split('/').pop().replace(/\.[^.]+$/,'').replaceAll('_',' ');
      const context = path.split('/').slice(0,-1).join(' / ');
      return `<a class="item" target="_blank" rel="noopener" href="${href(path)}"><b>${esc(ext)}</b><span>${esc(title)}
        <small>${c.code} · ${esc(context)} · ${size}</small></span></a>`;
    }).join('');
  }
  q.oninput = format.onchange = show;
  subject.onchange = () => {
    history.replaceState(null,'', '#library' + (subject.value ? '/' + subject.value : ''));
    show();
  };
  $('#clear').onclick = () => {
    q.value = subject.value = format.value = '';
    subject.onchange();
    q.focus();
  };
  show();
}

function render() {
  const [route, filter] = location.hash.slice(1).split('/');
  const c = courses.find(x => id(x) === (route === 'library' ? filter : route));
  if (route === 'library') library(c);
  else if (c) course(c);
  else home();
  for (const a of document.querySelectorAll('nav a')) {
    if ((a.hash === '#library') === (route === 'library')) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const title = $('h1');
  document.title = title.textContent+' · IOE WRC BCT';
  title.tabIndex = -1;
  if (location.hash) title.focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();
