'use strict';
const main = document.querySelector('main');
const $ = selector => document.querySelector(selector);
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = path => path.split('/').map(encodeURIComponent).join('/');
const id = c => c.code.replace(' ', '');
const byId = code => courses.find(c => id(c) === code);
const subjectStyle = {
  ENSH201: 'maths', ENSH204: 'english', ENCT201: 'graphics',
  ENCT202: 'data', ENCT203: 'toc', ENEX201: 'micro'
};
const styleOf = c => subjectStyle[id(c)];
const subjects = () => courses.map(c => '<option value="' + id(c) + '">' + esc(c.short) + '</option>').join('');
const allUnits = courses.flatMap(c => c.units);
const reviewed = units => units.filter(u => completed.has(u)).length;
const topicKey = u => 'bct:unit:' + u.topic;
const fileKey = f => 'bct:saved:' + f.path;
const normal = s => s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'');
const link = (path, label, cls='btn') =>
  '<a class="' + cls + '" target="_blank" rel="noopener" href="' + href(path) + '">' + esc(label) + icon('go',16) + '</a>';

function storage(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    $('#storage').textContent = 'Storage unavailable. Changes last until you reload.';
  }
}
const completed = new Set(allUnits.filter(u => storage(topicKey(u)) === '1'));
function setReviewed(u, state) {
  if (state) completed.add(u);
  else completed.delete(u);
  storage(topicKey(u), state ? '1' : null);
}

const titles = {
  'Study-site/index.html': 'Graphics companion · Units 1–2',
  'Study-site/unit1.html': 'Graphics systems and applications',
  'Study-site/unit2.html': 'Raster graphics and algorithms',
  'Presentation/index.html': 'Midpoint ellipse · All versions',
  'Presentation/README.md': 'Ellipse presentation · Speaker notes and viva',
  'Presentation/Ellipse.html': 'Midpoint ellipse · Interactive presentation',
  'Presentation/Ellipse.pdf': 'Midpoint ellipse · Radii 8 and 6',
  'Presentation/Ellipse.pptx': 'Midpoint ellipse · Radii 8 and 6',
  'Presentation/Ellipse-v2.pdf': 'Midpoint ellipse · Radii 10 and 6',
  'Presentation/Ellipse-v2.pptx': 'Midpoint ellipse · Radii 10 and 6',
  'dyna85.html': 'DYNA-85 · Interactive 8085 trainer'
};
const categories = ['Syllabus','Past papers','Notes','Slides','Books','Examples','Labs','Presentation'];
function describe(c, path, bytes) {
  const rel = path.slice(c.folder.length + 1);
  const ext = path.split('.').pop().toUpperCase();
  let title = titles[rel] || rel.split('/').pop().replace(/\.[^.]+$/,'');
  let kind = rel.split('/')[0];
  let tags = '';
  if (path === c.syllabus) {
    kind = 'Syllabus';
    title = c.name + ' syllabus';
    tags = 'curriculum TU IOE';
  } else if (path === c.scans || path === c.transcript) {
    kind = 'Past papers';
    title = c.name + (path === c.scans ? ' · Exam scans' : ' · Selected transcripts');
    tags = 'past questions pyq pqy exams ' + (path === c.scans ? Object.keys(c.sessions).join(' ') : 'text');
  } else if (kind === 'Study-site') {
    kind = 'Notes';
    tags = 'interactive companion graphics';
  } else if (!rel.includes('/')) kind = 'Labs';
  if (rel.includes('/Dipesh Gautam/')) title += ' - Dipesh Gautam';
  const topics = c.units.filter(u => u.path === path).map(u => u.topic);
  const search = normal([c.name,c.short,c.code,c.aliases,kind,title,path,tags,...topics].join(' '));
  return {path, bytes, c, ext, kind, title, search};
}
const files = courses.flatMap(c => Object.entries(c.files).map(([path,bytes]) => describe(c,path,bytes)))
  .sort((a,b) => categories.indexOf(a.kind) - categories.indexOf(b.kind));
const saved = new Set(files.filter(f => storage(fileKey(f)) === '1'));
const size = f => f.bytes >= 1048576 ? (f.bytes/1048576).toFixed(1)+' MiB' : Math.ceil(f.bytes/1024)+' KiB';
const findFile = suffix => files.find(f => f.path.endsWith('/' + suffix));
const labs = [
  ['dyna85.html', 'micro', 'DYNA-85 trainer', '8085 simulator'],
  ['Study-site/index.html', 'graphics', 'Graphics companion', 'Units 1 and 2'],
  ['Data Science lab manual.pdf', 'lab', 'Data Science labs', 'Lab manual'],
  ['Presentation/index.html', 'ellipse', 'Midpoint ellipse', 'Presentation']
];
function labLinks(c) {
  return labs.map(([suffix,glyph,title,subtitle]) => {
    const f = findFile(suffix);
    if (c && f.c !== c) return '';
    return '<a class="lab-link ' + styleOf(f.c) + '" href="' + href(f.path) + '" target="_blank" rel="noopener">' +
      '<span class="badge">' + icon(glyph,21) + '</span><span><strong>' + title + '</strong><small>' + subtitle +
      '</small></span>' + icon('go',17) + '</a>';
  }).join('');
}
function meter(units) {
  return '<span>' + reviewed(units) + ' of ' + units.length + ' units reviewed</span>' +
    '<progress aria-label="Units reviewed" max="' + units.length + '" value="' + reviewed(units) + '"></progress>';
}
function card(c) {
  const subject = styleOf(c);
  return '<a class="card ' + subject + '" href="#' + id(c) + '">' + drawing(subject) +
    '<div class="card-top"><span class="badge">' + icon(subject,23) + '</span>' + c.code + icon('right',19) + '</div>' +
    '<h3>' + esc(c.name) + '</h3><div class="meter">' + meter(c.units) + '</div></a>';
}
function wordsMatch(query) {
  const words = query.trim().split(/\s+/).map(normal).filter(Boolean);
  return search => words.every(word => search.includes(word));
}
function unitHits(query, subject) {
  if (!normal(query)) return [];
  const matches = wordsMatch(query);
  return courses.filter(c => !subject || c === subject).flatMap(c =>
    c.units.flatMap((u,i) => matches(normal([c.code,c.aliases,c.name,'unit '+(i+1),u.topic,u.question].join(' '))) ?
      ['<a class="hit" href="#' + id(c) + '/' + (i+1) + '">' + icon('book',18) +
        '<span>' + esc(u.topic) + '<small>' + esc(c.short) + ' · Unit ' + (i+1) + '</small></span>' + icon('right',16) + '</a>'] : []));
}
function home() {
  main.innerHTML =  `
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow">${icon('cap',20)} BCT &nbsp;·&nbsp; IOE WRC, POKHARA</div>
        <h1>Semester 3</h1>
        <p>Computer Engineering <span>·</span> ${courses.length} subjects <span>·</span> 18 credits</p>
        <form class="search" id="quick" role="search">
          ${icon('search',21)}<input type="search" placeholder="Search notes, subjects, papers…" aria-label="Search the study desk" autocomplete="off" maxlength="120">
          <kbd>/</kbd><div id="suggestions" hidden></div>
        </form>
      </div>
    </section>
    <section class="subjects">
      <div class="heading"><h2>My subjects</h2>
        <div class="overview"><div class="overall"><span>${reviewed(allUnits)} of ${allUnits.length} units reviewed</span>
          <progress max="${allUnits.length}" value="${reviewed(allUnits)}" aria-label="Semester progress"></progress></div>
          <div class="views" role="group" aria-label="Subject layout">
            <button data-view="grid" aria-label="Grid view" title="Grid view">${icon('grid',17)}</button>
            <button data-view="list" aria-label="List view" title="List view">${icon('list',19)}</button>
          </div>
        </div>
      </div>
      <div id="subjects">${courses.map(card).join('')}</div>
    </section>
    <section class="labs"><div class="heading"><h2>Lab tools</h2></div><div class="lab-grid">${labLinks()}</div></section>`;
  const views = [...main.querySelectorAll('[data-view]')];
  function layout(view) {
    $('#subjects').className = view;
    views.forEach(button => button.setAttribute('aria-pressed', button.dataset.view === view));
  }
  layout(storage('bct:layout') === 'list' ? 'list' : 'grid');
  views.forEach(button => button.onclick = () => {
    storage('bct:layout',button.dataset.view);
    layout(button.dataset.view);
  });

  const form = $('#quick'), q = $('#quick input'), panel = $('#suggestions');
  const route = () => '#library?q=' + encodeURIComponent(q.value.trim());
  function suggest() {
    panel.hidden = !q.value.trim();
    if (panel.hidden) return;
    const hits = unitHits(q.value).slice(0,2);
    const matches = wordsMatch(q.value);
    files.filter(f => matches(f.search)).slice(0,4-hits.length).forEach(f => {
      hits.push(`<a class="hit" href="${href(f.path)}" target="_blank" rel="noopener">${icon('paper',18)}
        <span>${esc(f.title)}<small>${f.c.code} · ${f.ext} · ${size(f)}</small></span>${icon('go',16)}</a>`);
    });
    panel.innerHTML = hits.join('') + `<a class="hit more" href="${route()}">${hits.length ? 'See all results' : 'No matches · Try library filters'} ${icon('right',17)}</a>`;
  }
  q.oninput = q.onfocus = suggest;
  form.onsubmit = e => { e.preventDefault(); location.hash = q.value.trim() ? route() : '#library'; };
  form.onfocusout = e => { if (!form.contains(e.relatedTarget)) panel.hidden = true; };
  form.onkeydown = e => {
    if (e.key === 'Escape') { e.preventDefault(); q.focus(); panel.hidden = true; }
    if (['ArrowDown','ArrowUp'].includes(e.key) && !panel.hidden) {
      e.preventDefault();
      const items = [q,...panel.querySelectorAll('a')];
      const n = items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
      items[(n+items.length)%items.length].focus();
    }
  };
}

const back = '<a class="back" href="#home">' + icon('back',17) + ' Home</a>';
function termLinks(c, filter='') {
  return Object.entries(c.sessions).filter(([term]) => !filter || term === filter)
    .map(([term,page]) => `<a class="term" target="_blank" rel="noopener" href="${href(c.scans)}#page=${page}">${term}
      <small>${term.endsWith('Kartik') ? 'Back' : 'Regular'} · p. ${page} ${icon('go',15)}</small></a>`).join('');
}
function unitRow(u, i) {
  const f = files.find(file => file.path === u.path);
  return `<article class="unit">
    <div class="unithead"><label class="tick"><input type="checkbox" aria-label="Reviewed ${esc(u.topic)}" ${completed.has(u) ? 'checked' : ''}></label>
    <button aria-controls="u${i}" aria-expanded="false"><span><small>Unit ${i+1} · ${u.marks} marks</small>${esc(u.topic)}</span>${icon('down',18)}</button></div>
    <div class="body" id="u${i}" hidden><p>${esc(u.question)}</p>
      <details><summary>Check answer</summary><p>${esc(u.answer)}</p></details>
      <div class="actions">${link(u.path,f.title+' · '+size(f))}${saveButton(f)}</div>
    </div></article>`;
}
function course(c, unit) {
  const labsForCourse = labLinks(c);
  main.innerHTML = `${back}
    <div class="course-head ${styleOf(c)}">
      <div class="eyebrow">${icon(styleOf(c),21)} ${c.code} · 3 credits</div>
      <h1>${esc(c.name)}</h1>
      <div class="actions">
        <a class="btn primary" href="#library/${id(c)}">${icon('library',17)} All ${Object.keys(c.files).length} resources</a>
        ${link(c.syllabus,'Syllabus')}<a class="btn" href="#practice/${id(c)}">${icon('cards',17)} Practice</a>
      </div>
    </div>
    <div class="columns">
      <section><div class="heading"><h2>Study units</h2><div class="meter" aria-live="polite">${meter(c.units)}</div></div>
      <p>Open a unit to practise. Tick it after review. Marks are approximate.</p>
      ${c.units.map(unitRow).join('')}</section>
      <aside><section class="box"><h2>Past papers</h2>${termLinks(c)}
        ${link(c.transcript,'Selected transcripts','text-link')}</section>
        ${labsForCourse ? '<section class="box"><h2>Lab tools</h2>'+labsForCourse+'</section>' : ''}
        <section class="box"><h2>Study plan</h2>
        ${c.code === 'ENCT 201' ? `<p><a class="text-link" href="https://temp.myzara.us.ci/files/CGV-Study-Atlas.html#study-plan" target="_blank" rel="noopener">CGV Study Atlas · all 8 units ${icon('go',15)}</a><br><small>Start with the study plan, or save the HTML for offline use.</small></p>` : ''}
        <p>${esc(c.plan)}</p><h3>Try this</h3><p>${esc(c.practice)}</p>
        <a class="text-link" href="${c.source}" target="_blank" rel="noopener">TU syllabus ${icon('go',15)}</a></section></aside>
    </div>`;
  main.querySelectorAll('.unit').forEach((row,i) => {
    const button = row.querySelector('button'), panel = row.querySelector('.body');
    button.onclick = () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    };
    row.querySelector('input').onchange = e => {
      setReviewed(c.units[i], e.target.checked);
      $('.meter').innerHTML = meter(c.units);
    };
    if (i+1 === unit) button.click();
  });
}

function saveButton(f) {
  const name = saved.has(f) ? 'Remove bookmark' : 'Bookmark';
  return `<button class="icon-btn save" data-file="${files.indexOf(f)}" aria-label="${name} · ${esc(f.title)}" title="${name}" aria-pressed="${saved.has(f)}">${icon('bookmark',19)}</button>`;
}
function item(f) {
  return `<div class="item ${styleOf(f.c)}"><a href="${href(f.path)}" target="_blank" rel="noopener">
    <span class="badge">${icon(styleOf(f.c))}</span>
    <span class="description">${esc(f.title)}<small>${f.c.code} · ${f.title.startsWith(f.c.name) ? '' : f.c.short+' · '}${f.kind}</small></span>
    <small class="format">${f.ext}<span>${size(f)}</span></small>${icon('go',16)}</a>${saveButton(f)}</div>`;
}
main.addEventListener('click', e => {
  const button = e.target.closest('.save');
  if (!button) return;
  const f = files[button.dataset.file];
  if (saved.has(f)) saved.delete(f);
  else saved.add(f);
  storage(fileKey(f), saved.has(f) ? '1' : null);
  if (location.hash.startsWith('#saved')) {
    const index = [...main.querySelectorAll('.save')].indexOf(button);
    $('#subject').dispatchEvent(new Event('change'));
    const remaining = main.querySelectorAll('.save');
    (remaining[index] || remaining[index-1] || $('#query')).focus();
  } else {
    const parent = button.parentElement;
    button.outerHTML = saveButton(f);
    parent.querySelector('.save').focus({preventScroll:true});
  }
});
function intro(title, message) {
  return `<div class="intro"><div class="eyebrow">BCT · Semester 3</div><h1>${title}</h1><p>${message}</p></div>`;
}
function library(c, params, savedOnly) {
  const formats = [...new Set(files.map(f => f.ext))].sort();
  const options = items => items.map(t => '<option>'+esc(t)+'</option>').join('');
  main.innerHTML = intro(savedOnly ? 'Saved resources' : 'Library', savedOnly ?
    'Your bookmarked files on this device. Open the <a href="#library">library</a> to save more.' :
    'Find notes, slides, books and exam papers by subject, topic or course code.') +
    `<div class="filters">
      <label class="search">${icon('search')}<input type="search" id="query" aria-label="Search files" placeholder="Search by topic, code or session" maxlength="120"></label>
      <select id="subject" aria-label="Subject"><option value="">All subjects</option>${subjects()}</select>
      <select id="kind" aria-label="Resource type"><option value="">All types</option>${options(categories)}</select>
      <select id="format" aria-label="Format"><option value="">All formats</option>${options(formats)}</select>
      <button class="text-link" id="clear">Clear filters</button>
    </div><div class="heading"><p role="status" id="status"></p><div id="jump"></div></div>
    <div id="hits"></div><div id="results"></div>`;
  const q = $('#query'), subject = $('#subject'), kind = $('#kind'), format = $('#format');
  subject.value = c ? id(c) : '';
  q.value = (params.get('q') || '').slice(0,120);
  if (categories.includes(params.get('type'))) kind.value = params.get('type');
  if (formats.includes(params.get('format'))) format.value = params.get('format');
  function show() {
    const selected = byId(subject.value);
    const match = wordsMatch(q.value);
    const results = files.filter(f => (!savedOnly || saved.has(f)) && (!selected || f.c === selected)
      && (!kind.value || f.kind === kind.value) && (!format.value || f.ext === format.value) && match(f.search));
    const units = savedOnly || format.value || kind.value ? [] : unitHits(q.value,selected);
    $('#status').textContent = (units.length ? units.length + ' matching units · ' : '') +
      results.length + ' of ' + (savedOnly ? saved.size : files.length) + ' resources';
    $('#jump').innerHTML = selected ? `<a class="text-link" href="#${id(selected)}">${selected.short} guide ${icon('right',16)}</a>` : '';
    $('#hits').innerHTML = units.length ? '<details class="matches" '+ (units.length <= 3 ? 'open' : '') +
      '><summary>Study units (' + units.length + ')</summary>' + units.join('') + '</details>' : '';
    const empty = savedOnly && !saved.size ?
      'No bookmarks yet. Use the bookmark icon beside a resource to save it here.' :
      'No files found. Try a shorter search or clear the filters.';
    $('#results').innerHTML = results.length ? results.map(item).join('') :
      (units.length ? '' : '<div class="empty">'+empty+'</div>');
  }
  function update() {
    const search = new URLSearchParams();
    if (q.value) search.set('q',q.value);
    if (kind.value) search.set('type',kind.value);
    if (format.value) search.set('format',format.value);
    const hash = (savedOnly ? '#saved' : '#library') + (subject.value ? '/' + subject.value : '');
    history.replaceState(null,'',hash + (search.toString() ? '?' + search : ''));
    show();
  }
  $('#clear').onclick = () => {
    q.value = subject.value = format.value = kind.value = '';
    update();
    q.focus();
  };
  q.oninput = kind.onchange = format.onchange = subject.onchange = update;
  show();
}
function papers(c) {
  const terms = [...new Set(courses.flatMap(x => Object.keys(x.sessions)))];
  const revisionFiles = x => [[x.syllabus,'Syllabus'],[x.scans,'Exam scans'],[x.transcript,'Selected transcripts']]
    .map(([path,label]) => ({path,label,bytes:x.files[path]}));
  const totalBytes = selected => selected.flatMap(revisionFiles).reduce((n,f) => n+f.bytes,0);
  const download = f => `<a class="btn" download href="${href(f.path)}">${esc(f.label)} · ${size(f)}</a>`;
  main.innerHTML = intro('Past papers','Choose an exam session to open its scan. If your PDF viewer starts at the beginning, use the page number shown.') +
    `<section class="box"><h2>Download for offline revision</h2>
      <p>Save just the syllabus, original scan packet and selected transcript for your subjects. All six subjects use ${(totalBytes(courses)/1048576).toFixed(2)} MiB of PDF files. These are individual downloads, not a ZIP or browser bookmarks. Transcripts are partial; use the scans for complete papers.</p>
      <p>For a same-sitting mock, choose 2082 Chaitra (Regular) below and follow each paper’s printed instructions.</p>
    </section>
    <div class="filters">
      <select id="subject" aria-label="Subject"><option value="">All subjects</option>${subjects()}</select>
      <select id="session" aria-label="Session"><option value="">All sessions</option>${terms.map(t => '<option>'+esc(t)+'</option>').join('')}</select>
    </div><p id="status" role="status"></p><div class="paper-grid"></div>`;
  const subject = $('#subject'), session = $('#session');
  subject.value = c ? id(c) : '';
  function show() {
    const selected = courses.filter(x => !subject.value || subject.value === id(x));
    $('.paper-grid').innerHTML = selected.map(x => `<section class="box ${styleOf(x)}">
      <a class="paper-subject" href="#${id(x)}"><span class="badge">${icon(styleOf(x))}</span>
       <span><small>${x.code}</small>${esc(x.name)}</span></a>
      ${termLinks(x,session.value)}
      <div class="actions">${link(x.scans,'Full PDF')}${link(x.transcript,'Transcripts','text-link')}</div>
      <h3>Offline files · ${(totalBytes([x])/1048576).toFixed(2)} MiB</h3>
      <div class="actions">${revisionFiles(x).map(download).join('')}</div>
    </section>`).join('');
    $('#status').textContent = main.querySelectorAll('.term').length + ' papers · ' +
      selected.length*3 + ' PDF downloads · ' + (totalBytes(selected)/1048576).toFixed(2) + ' MiB';
  }
  session.onchange = subject.onchange = show;
  show();
}

function practice(c) {
  main.innerHTML = intro('Practice','Try each question before revealing the answer. Reviewed units count towards your semester progress.') +
    `<div class="practice">
      <div class="heading"><select id="subject" aria-label="Subject"><option value="">All subjects</option>${subjects()}</select>
      <button class="btn" id="shuffle">${icon('shuffle',17)} Shuffle</button></div>
      <section id="question" class="box" aria-live="polite"></section>
      <div class="heading"><button class="btn" id="prev">${icon('back',16)} Previous</button><span id="position"></span>
      <button class="btn primary" id="next">Next ${icon('right',16)}</button></div></div>`;
  const subject = $('#subject');
  subject.value = c ? id(c) : '';
  let deck, index;
  function show() {
    const {course:x,u,i} = deck[index];
    $('#position').textContent = (index+1)+' / '+deck.length;
    $('#prev').disabled = index === 0;
    $('#next').innerHTML = index === deck.length-1 ? 'Restart' : 'Next '+icon('right',16);
    $('#question').className = 'box ' + styleOf(x);
    $('#question').innerHTML = `<div class="eyebrow">${icon(styleOf(x))} ${x.short} · Unit ${i+1}</div>
      <a href="#${id(x)}/${i+1}" class="text-link">${esc(u.topic)} ${icon('right',16)}</a>
      <h2>${esc(u.question)}</h2>
      <details><summary>Show answer</summary><p>${esc(u.answer)}</p></details>
      <div class="actions"><label class="tick"><input type="checkbox" ${completed.has(u) ? 'checked' : ''}>Unit reviewed</label>
      ${link(u.path,'Study material','text-link')}</div>`;
    $('.tick input').onchange = e => setReviewed(u,e.target.checked);
  }
  subject.onchange = () => {
    const selected = byId(subject.value);
    deck = (selected ? [selected] : courses).flatMap(course => course.units.map((u,i) => ({course,u,i})));
    index = 0;
    history.replaceState(null,'','#practice' + (selected ? '/' + id(selected) : ''));
    show();
  };
  $('#shuffle').onclick = () => {
    for (let i=deck.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }
    index = 0;
    show();
  };
  $('#prev').onclick = () => { if (index > 0) index--; show(); };
  $('#next').onclick = () => { index = (index+1)%deck.length; show(); };
  subject.onchange();
}

function render() {
  const [path,query] = location.hash.slice(1).split('?');
  const [route,filter] = path.split('/');
  const c = byId(filter);
  if (route === 'library' || route === 'saved') library(c,new URLSearchParams(query),route === 'saved');
  else if (route === 'papers') papers(c);
  else if (route === 'practice') practice(c);
  else if (byId(route)) course(byId(route),Number(filter));
  else home();
  const active = ['library','papers','practice','saved'].includes(route) ? route : 'home';
  for (const a of document.querySelectorAll('nav a, .utilities a')) {
    if (a.hash === '#'+active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const title = $('h1');
  document.title = title.textContent+' · WRC Study Desk';
  title.tabIndex = -1;
  if (location.hash) title.focus({preventScroll:true});
  const expanded = $('.unit button[aria-expanded=true]');
  if (expanded) {
    expanded.focus({preventScroll:true});
    expanded.scrollIntoView({block:'center'});
  } else window.scrollTo(0,0);
}
function themeIcon() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme').title = 'Switch to '+(dark ? 'light' : 'dark')+' mode';
  $('#theme').setAttribute('aria-label',$('#theme').title);
}
$('#theme').onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  storage('bct:theme',root.dataset.theme);
  themeIcon();
};
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon,el.closest('nav') ? 18 : 20));
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('select,input,textarea')) return;
  e.preventDefault();
  if ($('input[type=search]')) $('input[type=search]').focus();
  else {
    window.addEventListener('hashchange', () => $('#query')?.focus(), {once:true});
    location.hash = '#library';
  }
});
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
window.addEventListener('hashchange',render);
themeIcon();
render();
