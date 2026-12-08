/* ================================================================
   bios.js: the ArchiveBIOS setup utility.
   ────────────────────────────────────────────────────────────────
   Content comes from data.js, blogs.js and worldmap.js; the lo-fi
   engine is radio.js. This file renders the six tabs, handles the
   keyboard (BIOS keys) and touch, the POST boot screen, dialogs,
   the GitHub project list, the travel map and the visualiser.

   URLs: #projects, #logs, #logs/<post-id>, #travel, #audio, #exit
================================================================ */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC_MAP[c]);

  const TABS = ['main', 'projects', 'logs', 'travel', 'audio', 'exit'];
  const screen = $('#screen'), pane = $('#pane'), help = $('#help'), statusText = $('#status-text');
  const postEl = $('#post'), haltEl = $('#halt'), layer = $('#dlg-layer');

  const coarse = () => matchMedia('(pointer: coarse)').matches;
  const PHONE_MQ = '(max-width: 760px), (max-height: 520px)';   // same as the phone block in bios.css
  const narrow = () => matchMedia(PHONE_MQ).matches;
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch { /* storage blocked */ }
    return null;
  }
  function readJSON(key) { try { return JSON.parse(store(key) || 'null'); } catch { return null; } }

  /* ── setup (display settings) ─────────────────────────────────── */
  const PALETTES = [
    { id: 'award',   name: 'Award Blue' },
    { id: 'phoenix', name: 'Phoenix Grey' },
    { id: 'amber',   name: 'Amber Mono' },
    { id: 'green',   name: 'Green Phosphor' },
  ];
  const BOOT_MODES = [
    { id: 'once',   name: 'Once per visit' },
    { id: 'always', name: 'Every load' },
    { id: 'off',    name: 'Disabled' },
  ];
  const DEFAULTS = { palette: 'phoenix', scanlines: true, post: 'once' };   // keep in step with the inline script in index.html
  const setup = Object.assign({}, DEFAULTS, readJSON('bios-setup') || {});
  if (!PALETTES.some(p => p.id === setup.palette)) setup.palette = DEFAULTS.palette;
  if (!BOOT_MODES.some(m => m.id === setup.post)) setup.post = 'once';

  function applySetup() {
    const root = document.documentElement;
    root.dataset.palette = setup.palette;
    if (setup.scanlines) root.dataset.scanlines = 'on'; else delete root.dataset.scanlines;
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = cssVar('--bg') || '#0000aa';
    drawMap();
    drawViz(true);
  }
  function saveSetup() { store('bios-setup', JSON.stringify(setup)); applySetup(); }
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ── small helpers ────────────────────────────────────────────── */
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function logDate(s) {                       // 'April 2025' -> 'APR 2025'
    const m = String(s || '').match(/([A-Za-z]+)\s+(\d{4})/);
    if (!m) return String(s || '').toUpperCase();
    const i = MONTHS.findIndex(x => m[1].toUpperCase().startsWith(x));
    return `${i >= 0 ? MONTHS[i] : m[1].toUpperCase()} ${m[2]}`;
  }
  function relTime(iso) {
    const days = Math.floor((Date.now() - new Date(iso)) / 86400000);
    if (!isFinite(days)) return '';
    if (days < 1) return 'today';
    if (days === 1) return 'yesterday';
    if (days < 30) return `${days} days ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
    const y = Math.floor(months / 12);
    return `${y} year${y > 1 ? 's' : ''} ago`;
  }
  const LANG_TAG = { Assembly: 'ASM', JavaScript: 'JS', TypeScript: 'TS', Python: 'PY', Dart: 'DART', HTML: 'HTML',
                     CSS: 'CSS', GDScript: 'GD', Ruby: 'RB', Rust: 'RS', Go: 'GO', C: 'C', 'C++': 'C++', Swift: 'SWIFT',
                     Kotlin: 'KT', Java: 'JAVA', Shell: 'SH', Lua: 'LUA' };
  const keyHint = text => coarse() ? `Tap ${text}.` : `&lt;Enter&gt; ${text}.`;
  function haversine(a, b) {
    const R = 6371, rad = d => d * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtCoord = (v, pos, neg) => `${Math.abs(v).toFixed(2)}°${v >= 0 ? pos : neg}`;

  /* ── status line ──────────────────────────────────────────────── */
  let booted = false, statusTimer = 0;
  function baseStatus() {
    if (!booted) return coarse() ? 'Tap anywhere to boot briyan.xyz' : 'Press any key to boot briyan.xyz';
    if (Radio.playing && Radio.track) return `♪ ${Radio.track.title} · ${Radio.track.bpm} BPM · key of ${Radio.track.keyName}`;
    return `briyan.xyz booted · ${coarse() ? 'tap Radio below' : 'F9'} plays the lo-fi radio`;
  }
  function setStatus(text, ms = 4200) {
    clearTimeout(statusTimer);
    statusText.textContent = text;
    statusTimer = ms ? setTimeout(() => { statusTimer = 0; statusText.textContent = baseStatus(); }, ms) : 0;
  }
  const refreshStatus = () => { if (!statusTimer) statusText.textContent = baseStatus(); };

  /* The first key press or tap "boots" the site, which also unlocks audio for the radio.
     Touch only counts as a user gesture on pointerup / touchend, so listen to all of them
     until the radio is actually playing (or the visitor paused it on an earlier visit). */
  const GESTURES = ['keydown', 'pointerdown', 'pointerup', 'touchend', 'click'];
  function onGesture(e) {
    if (e.type === 'keydown' && (e.ctrlKey || e.metaKey || e.altKey)) return;
    if (!booted) {
      booted = true;
      const willPlay = Radio.supported && !Radio.paused;
      setStatus(willPlay ? `briyan.xyz booted · lo-fi radio on · ${coarse() ? 'tap Radio' : 'F9'} turns it off` : baseStatus(), 5200);
    }
    if (Radio.playing || Radio.paused || !Radio.supported) { GESTURES.forEach(t => document.removeEventListener(t, onGesture, true)); return; }
    Radio.autostart();
  }
  GESTURES.forEach(t => document.addEventListener(t, onGesture, true));

  /* ── clock + weather ──────────────────────────────────────────── */
  const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  function tickClock() {
    $('#clock').textContent = clockFmt.format(new Date());
    setTimeout(tickClock, 1000 - (Date.now() % 1000) + 5);
  }
  tickClock();

  const WEATHER = [[0, 'clear sky'], [1, 'mainly clear'], [2, 'partly cloudy'], [3, 'overcast'], [48, 'fog'], [55, 'drizzle'],
                   [67, 'rain'], [77, 'snow'], [82, 'rain showers'], [86, 'snow showers'], [99, 'thunderstorm']];
  let weather = null;
  async function fetchWeather() {
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=25.2048&longitude=55.2708'
        + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kmh&timezone=Asia%2FDubai');
      if (!r.ok) throw new Error(r.status);
      const c = (await r.json()).current;
      weather = {
        temp: Math.round(c.temperature_2m),
        desc: (WEATHER.find(([max]) => c.weather_code <= max) || [0, 'unknown'])[1],
        hum: c.relative_humidity_2m, wind: Math.round(c.wind_speed_10m),
      };
      const t = $('#temp');
      t.textContent = `${weather.temp}°C`;
      t.title = `${weather.desc}, humidity ${weather.hum}%, wind ${weather.wind} km/h`;
    } catch { /* keep the placeholder */ }
  }
  fetchWeather();
  setInterval(fetchWeather, 10 * 60 * 1000);

  /* ── projects (live from GitHub, cached) ──────────────────────── */
  const EXCLUDE = new Set(PROJECTS_EXCLUDE.map(s => s.toLowerCase()));
  const normRepo = r => ({
    name: r.name, desc: r.description || '', lang: r.language || null,
    stars: r.stargazers_count ?? r.stars ?? 0,
    url: r.html_url || `https://github.com/${GITHUB_USERNAME}/${r.name}`,
    home: r.homepage || '', pushed: r.pushed_at || null, fork: !!r.fork,
  });
  const keep = r => !r.fork && !EXCLUDE.has(r.name.toLowerCase());

  const cached = readJSON('bios-repos');
  let repos = cached && Array.isArray(cached.data) ? cached.data : PROJECTS_FALLBACK.map(normRepo);
  let repoSource = cached ? 'cache' : 'offline';
  let repoTime = cached ? cached.t : 0;

  async function loadRepos() {
    if (cached && Date.now() - cached.t < 20 * 60 * 1000) return;
    try {
      const r = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&direction=desc&per_page=100`);
      if (!r.ok) throw new Error(r.status);
      const list = (await r.json()).map(normRepo).filter(keep);
      if (!list.length) return;
      const changed = JSON.stringify(list) !== JSON.stringify(repos);
      repos = list; repoSource = 'live'; repoTime = Date.now();
      store('bios-repos', JSON.stringify({ t: repoTime, data: list }));
      if (changed && (current.tab === 'main' || current.tab === 'projects') && !current.sub) render(true);
      else if (current.tab === 'projects') refreshHelp();
    } catch { /* stay on cache or the offline copy */ }
  }

  const note = r => PROJECT_NOTES[r.name] || {};
  const repoTag = r => note(r).tag || LANG_TAG[r.lang] || (r.lang ? r.lang.toUpperCase().slice(0, 5) : '--');
  const repoShort = r => note(r).short || r.desc || 'No description yet';
  const repoName = r => note(r).name || r.name;
  function repoHelp(r) {
    const bits = [r.lang, r.stars ? `★ ${r.stars}` : null, r.pushed ? `updated ${relTime(r.pushed)}` : null].filter(Boolean);
    const home = r.home && !/github\.com/.test(r.home)
      ? `<p>Live at <a href="${esc(r.home)}" target="_blank" rel="noopener">${esc(r.home.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a></p>` : '';
    return `<p>${esc(r.desc || repoShort(r))}</p>${bits.length ? `<p class="meta">${esc(bits.join(' · '))}</p>` : ''}${home}`;
  }

  /* ── items: every selectable row in the pane ──────────────────── */
  let ITEMS = [];
  /* opts: n (name), d (description), t (tag), cls, help (html), hint, href, act(el, e), adjust(dir), label */
  function item(o) {
    const i = ITEMS.push(o) - 1;
    const inner = `${o.n != null ? `<span class="n">${o.n}</span>` : ''}${o.d != null ? `<span class="d">${o.d}</span>` : ''}${o.t != null ? `<span class="t">${o.t}</span>` : ''}`;
    const aria = o.label ? ` aria-label="${esc(o.label)}"` : '';
    if (o.href) return `<a class="item ${o.cls || ''}" data-i="${i}" href="${esc(o.href)}" target="_blank" rel="noopener"${aria}>${inner}</a>`;
    return `<button type="button" class="item ${o.cls || ''}" data-i="${i}"${aria}>${inner}</button>`;
  }
  const field = (k, v, id) => `<div class="field"><span class="k">${k}</span><span class="v"${id ? ` id="${id}"` : ''}>[${v}]</span></div>`;
  const sec = (t, extra = '') => `<h3 class="sec">${t}${extra}</h3>`;

  const TAB_BLURB = {
    main:     () => `<p>${esc(PROFILE.bio)}</p>`,
    projects: () => `<p>Pulled live from github.com/${esc(GITHUB_USERNAME)}, newest push first, so it stays current as I ship things.</p>`,
    logs:     () => `<p>Writing: trips, events and whatever else needed more than a tweet.</p>`,
    travel:   () => `<p>Places I’ve been. Distances are measured from home, in Dubai.</p>`,
    audio:    () => `<p>The radio invents its own lo-fi in your browser: a random key, chords, drums and vinyl crackle. Nothing is downloaded.</p>`,
    exit:     () => `<p>Setup options are saved in this browser.</p>`,
  };

  /* ── selection + help ─────────────────────────────────────────── */
  let selEl = null;
  const selMemory = {};
  const itemOf = el => (el && el.dataset.i != null ? ITEMS[+el.dataset.i] : null);
  const itemEls = () => $$('.item', pane);

  function select(el, { scroll = false, focus = true } = {}) {
    if (!el || !pane.contains(el)) return;
    if (selEl && selEl !== el) selEl.classList.remove('sel');
    selEl = el;
    el.classList.add('sel');
    if (focus && document.activeElement !== el) el.focus({ preventScroll: true });
    if (scroll) el.scrollIntoView({ block: 'nearest' });
    selMemory[memKey()] = itemEls().indexOf(el);
    refreshHelp();
  }
  function refreshHelp() {
    const it = itemOf(selEl);
    const blurb = TAB_BLURB[current.tab] ? TAB_BLURB[current.tab]() : '';
    if (current.reader) { help.innerHTML = readerHelp(); return; }
    if (!it) { help.innerHTML = blurb + defaultHint(); return; }
    const h = typeof it.help === 'function' ? it.help() : (it.help || '');
    const hint = typeof it.hint === 'function' ? it.hint() : it.hint;
    help.innerHTML = h + (it.noBlurb ? '' : blurb) + (hint ? `<p class="hint">${hint}</p>` : '');
  }
  function defaultHint() {
    if (coarse()) return '<p class="hint">Tap an item to open it. Prev / Next switch tabs.</p>';
    return '<p class="hint">↑↓ select an item, &lt;Enter&gt; opens it, ←→ switch tabs.</p>';
  }
  function move(delta) {
    const list = itemEls();
    if (!list.length) return;
    let i = list.indexOf(selEl);
    i = i < 0 ? (delta > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, i + delta));
    select(list[i], { scroll: true });
  }

  pane.addEventListener('focusin', e => {
    const el = e.target.closest('.item');
    if (el && el !== selEl) select(el, { focus: false });
  });
  pane.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('.item');
    if (el && el !== selEl) select(el);
  });
  let pointerSel = null;
  pane.addEventListener('pointerdown', () => { pointerSel = selEl; }, true);
  pane.addEventListener('click', e => {
    const el = e.target.closest('.item');
    if (!el) return;
    const it = itemOf(el);
    if (!it) return;
    const wasSel = e.detail === 0 || pointerSel === el || !coarse();   // keyboard, second tap, or a mouse
    pointerSel = null;
    if (el !== selEl) select(el, { focus: false });
    if (it.act) { if (!it.href) e.preventDefault(); it.act(el, e, wasSel); }
  });

  /* ── routing ──────────────────────────────────────────────────── */
  const current = { tab: 'main', sub: null, reader: false };
  let pushedPost = false;
  const memKey = () => current.tab + (current.sub ? '/' + current.sub : '');

  function parseHash() {
    const [tab, sub] = decodeURIComponent(location.hash.slice(1)).split('/');
    return { tab: TABS.includes(tab) ? tab : 'main', sub: sub || null };
  }
  function go(tab, sub = null, { push = false } = {}) {
    const hash = tab === 'main' && !sub ? '' : `#${tab}${sub ? '/' + sub : ''}`;
    const url = location.pathname + location.search + hash;
    if (url !== location.pathname + location.search + location.hash) history[push ? 'pushState' : 'replaceState'](null, '', url);
    current.tab = tab; current.sub = sub;
    render();
  }
  window.addEventListener('popstate', () => {
    const r = parseHash();
    pushedPost = false;
    current.tab = r.tab; current.sub = r.sub;
    render();
  });
  function stepTab(d) {
    const i = TABS.indexOf(current.tab);
    go(TABS[(i + d + TABS.length) % TABS.length]);
  }

  $('#tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (b) go(b.dataset.tab);
  });

  /* ── render ───────────────────────────────────────────────────── */
  function render(keepScroll = false) {
    const prevScroll = pane.scrollTop;
    const ae = document.activeElement;
    const focusPane = !coarse() && (!keepScroll || !ae || ae === document.body || pane.contains(ae));
    ITEMS = []; selEl = null;
    current.reader = false;
    stopMapBlink(); stopViz();

    $$('#tabs [data-tab]').forEach(b => {
      const on = b.dataset.tab === current.tab;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      if (on && narrow()) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    pane.setAttribute('aria-labelledby', `tab-${current.tab}`);

    const builder = { main: renderMain, projects: renderProjects, logs: renderLogs, travel: renderTravel, audio: renderAudio, exit: renderExit }[current.tab];
    pane.innerHTML = builder();
    afterRender[current.tab] && afterRender[current.tab]();

    pane.scrollTop = keepScroll ? prevScroll : 0;
    if (!keepScroll && narrow()) {
      const top = $('.frame').getBoundingClientRect().top + scrollY - $('#tabs').offsetHeight - 4;
      if (scrollY > top) scrollTo({ top, behavior: 'instant' });
    }

    const list = itemEls();
    const remembered = selMemory[memKey()];
    if (current.reader) { refreshHelp(); }
    else if (remembered != null && list[remembered]) select(list[remembered], { scroll: keepScroll, focus: focusPane });
    else if (!coarse() && list.length) select(list[0], { focus: focusPane });
    else refreshHelp();
    document.title = current.reader ? `${current.readerTitle} · ArchiveBIOS` : 'ArchiveBIOS · Briyan Dyju';
  }
  const afterRender = {};

  /* ── Main ─────────────────────────────────────────────────────── */
  function currentlyText() {
    if (Radio.playing && Radio.track) return `Listening to “${esc(Radio.track.title)}” on the lo-fi radio`;
    return esc(PROFILE.currently);
  }
  function renderMain() {
    const featured = FEATURED_REPOS
      .map(n => repos.find(r => r.name.toLowerCase() === n.toLowerCase()))
      .filter(Boolean);
    return `
      ${field('System Name', esc(PROFILE.name))}
      ${field('Occupation', esc(PROFILE.occupation))}
      ${field('Location', esc(PROFILE.location))}
      ${field('Motto', esc(PROFILE.motto))}
      ${field('Currently', currentlyText(), 'f-currently')}

      ${sec('Boot Priority')}
      <ol class="boot">${BOOT_PRIORITY.map((b, i) => `<li>${i + 1}. ${esc(b)}</li>`).join('')}</ol>

      ${sec('Recently Flashed')}
      <div class="list">${featured.map(repoItem).join('') || '<p class="empty">Nothing flashed yet.</p>'}</div>

      ${sec('System Logs')}
      <div class="list">${BLOG_POSTS.map(p => postItem(p, true)).join('')}</div>`;
  }
  function repoItem(r) {
    return item({
      n: esc(repoName(r)), d: esc(repoShort(r)), t: `[${esc(repoTag(r))}]`,
      href: r.url, label: `${repoName(r)}: ${repoShort(r)}`,
      help: () => repoHelp(r), hint: () => keyHint('opens the repo'), act: () => {},
    });
  }
  function postItem(p, compact) {
    const photos = (p.days || [p]).reduce((n, d) => n + ((d.photos || []).length), 0);
    return item({
      n: `[${esc(logDate(p.date))}]`, d: esc(p.title), t: compact ? undefined : (photos ? `[${photos} IMG]` : '[TXT]'),
      cls: compact ? 'dim-d' : '', label: `${p.title}, ${p.date}`,
      help: () => `<p class="meta">${esc(p.title)}</p><p>${esc(p.excerpt || '')}</p>${photos ? `<p>${photos} photo${photos > 1 ? 's' : ''} attached.</p>` : ''}`,
      hint: () => keyHint('reads the log'), noBlurb: true,
      act: () => { pushedPost = true; go('logs', p.id, { push: true }); },
    });
  }

  /* ── Projects ─────────────────────────────────────────────────── */
  function renderProjects() {
    const src = repoSource === 'live' ? 'live' : repoSource === 'cache' ? `cached ${relTime(repoTime)}` : 'offline copy';
    return `
      ${sec('Flash Inventory', ` <small>(${repos.length} repos · ${esc(src)})</small>`)}
      <div class="list">${repos.map(repoItem).join('')}</div>
      ${sec('More')}
      <div class="list">${item({
        n: 'All repositories', d: `github.com/${esc(GITHUB_USERNAME)}`, t: '[WEB]',
        href: `https://github.com/${GITHUB_USERNAME}?tab=repositories`,
        help: '<p>Everything on GitHub, including forks and experiments that don’t make this list.</p>',
        hint: () => keyHint('opens GitHub'), act: () => {},
      })}</div>`;
  }

  /* ── Logs + reader ────────────────────────────────────────────── */
  function renderLogs() {
    const post = current.sub && BLOG_POSTS.find(p => p.id === current.sub);
    if (current.sub && post) return renderReader(post);
    return `
      ${sec('System Logs', ` <small>(${BLOG_POSTS.length} entries)</small>`)}
      <div class="list">${BLOG_POSTS.map(p => postItem(p, false)).join('') || '<p class="empty">No logs yet.</p>'}</div>`;
  }

  let galleries = [];
  function renderReader(post) {
    current.reader = true;
    current.readerTitle = post.title;
    galleries = [];
    const days = post.days && post.days.length ? post.days
      : [{ label: null, date: null, photos: post.photos || [], content: post.content || '' }];
    const multi = days.length > 1;
    const back = () => item({ n: '◄ Back to Logs', cls: 'back', label: 'Back to logs', act: closeReader });
    const body = days.map((d, di) => {
      const paras = String(d.content || '').split(/\n\s*\n/).filter(s => s.trim())
        .map(s => `<p>${esc(s.trim()).replace(/\n/g, '<br>')}</p>`).join('');
      return `
        ${multi ? `<h3 class="sec reader-day">${esc(d.label || `Day ${di + 1}`)}${d.date ? ` <small>${esc(d.date)}</small>` : ''}</h3>` : ''}
        ${d.photos && d.photos.length ? galleryHTML(d.photos) : ''}
        <div class="reader-body">${paras}</div>`;
    }).join('');
    return `
      <article class="reader">
        ${back()}
        <p class="reader-date">[${esc(logDate(post.date))}]</p>
        <h2 class="reader-title">${esc(post.title)}</h2>
        <hr class="reader-rule">
        ${body}
        <div class="reader-end">${back()}</div>
      </article>`;
  }
  function galleryHTML(photos) {
    const g = galleries.push({ photos, i: 0 }) - 1;
    const nav = photos.length > 1 ? `
      <div class="gallery-nav">
        ${item({ n: '[◄]', label: 'Previous photo', act: () => flip(g, -1) })}
        <span class="gallery-count" data-g-count="${g}">1 / ${photos.length}</span>
        ${item({ n: '[►]', label: 'Next photo', act: () => flip(g, 1) })}
      </div>` : '';
    return `
      <figure class="gallery" data-g="${g}">
        <div class="gallery-stage"><img src="${esc(photos[0].src)}" alt="${esc(photos[0].caption || '')}" loading="lazy" decoding="async"></div>
        <figcaption class="gallery-cap">${esc(photos[0].caption || '')}</figcaption>
        ${nav}
      </figure>`;
  }
  function flip(g, d) {
    const G = galleries[g];
    if (!G || G.photos.length < 2) return;
    G.i = (G.i + d + G.photos.length) % G.photos.length;
    const fig = $(`[data-g="${g}"]`, pane), ph = G.photos[G.i];
    const img = $('img', fig);
    img.src = ph.src; img.alt = ph.caption || '';
    $('.gallery-cap', fig).textContent = ph.caption || '';
    $(`[data-g-count="${g}"]`, fig).textContent = `${G.i + 1} / ${G.photos.length}`;
    // preload the next one
    const nx = G.photos[(G.i + 1) % G.photos.length]; if (nx) new Image().src = nx.src;
  }
  afterRender.logs = () => {
    if (!current.reader) return;
    $$('.gallery-stage', pane).forEach(stage => {      // swipe between photos on touch screens
      const g = +stage.closest('[data-g]').dataset.g;
      let x0 = null, y0 = 0;
      stage.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
      stage.addEventListener('pointerup', e => {
        if (x0 == null) return;
        const dx = e.clientX - x0, dy = e.clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) flip(g, dx < 0 ? 1 : -1);
      });
      stage.addEventListener('pointercancel', () => { x0 = null; });
    });
  };
  function readerHelp() {
    const keys = coarse()
      ? '<p class="hint">Swipe a photo, or use [◄] [►], to flip through. Back to Logs returns to the list.</p>'
      : '<p class="hint">↑↓ scroll · [ ] flip photos · &lt;Esc&gt; back to the list.</p>';
    const post = BLOG_POSTS.find(p => p.id === current.sub);
    return `<p class="meta">${esc(post ? post.title : '')}</p><p>${esc(post ? post.excerpt || '' : '')}</p>${keys}`;
  }
  function closeReader() {
    if (pushedPost) { pushedPost = false; history.back(); }
    else go('logs');
  }

  /* ── Travel ───────────────────────────────────────────────────── */
  const HOME = PLACES.find(p => p.home) || PLACES[0];
  let mapSel = -1;
  function renderTravel() {
    return `
      ${sec('Travel Map', ` <small>(${PLACES.length} places)</small>`)}
      <div class="map"><canvas id="map" role="img" aria-label="Dot-matrix world map with ${PLACES.length} places marked"></canvas>
        <div class="map-legend"><span><i class="home-mark">□</i> home</span><span><i>■</i> visited</span><span><i style="color:var(--link)">■</i> selected</span></div>
      </div>
      ${sec('Places I’ve Been')}
      <div class="list">${PLACES.map((p, i) => item({
        n: esc(p.name), d: esc(p.note || ''), t: p.home ? '[HOME]' : `[${Math.round(haversine(HOME, p)).toLocaleString('en-US')} KM]`,
        cls: 'dim-d place', label: `${p.name}: ${p.note || ''}`,
        help: () => placeHelp(p), noBlurb: true, place: i,
        hint: () => coarse() ? 'Tap again to open it on OpenStreetMap.' : '&lt;Enter&gt; opens it on OpenStreetMap.',
        act: (el, e, wasSel) => {
          if (!wasSel) return;
          window.open(`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=6/${p.lat}/${p.lng}`, '_blank', 'noopener');
        },
      })).join('')}</div>`;
  }
  function placeHelp(p) {
    const km = Math.round(haversine(HOME, p));
    return `<p class="meta">${esc(p.name)}</p>
      <p>${esc(p.note || '')}</p>
      <p>${fmtCoord(p.lat, 'N', 'S')} ${fmtCoord(p.lng, 'E', 'W')}<br>${p.home ? 'Home base.' : `${km.toLocaleString('en-US')} km from home.`}</p>`;
  }
  afterRender.travel = () => {
    const canvas = $('#map');
    if (!canvas) return;
    canvas.addEventListener('click', e => {         // click a marker to select its row
      const rect = canvas.getBoundingClientRect();
      let best = -1, bestD = 18;
      PLACES.forEach((p, i) => {
        const [x, y] = project(p, rect.width, rect.height);
        const d = Math.hypot(x - (e.clientX - rect.left), y - (e.clientY - rect.top));
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0) select($$('.item.place', pane)[best], { scroll: true });
    });
    canvasRO.disconnect(); canvasRO.observe(canvas);
    drawMap();
    startMapBlink();
  };
  const project = (p, w, h) => [((p.lng + 180) / 360) * w, ((WORLD_MAP.top - p.lat) / (WORLD_MAP.top - WORLD_MAP.bot)) * h];

  const landBits = WORLD_MAP.rows.map(row => {
    const bits = [];
    for (const ch of row) { const v = parseInt(ch, 16); bits.push(v >> 3 & 1, v >> 2 & 1, v >> 1 & 1, v & 1); }
    return bits;
  });
  let blinkOn = true, blinkTimer = 0;
  const canvasRO = new ResizeObserver(() => { drawMap(); drawViz(true); });
  function startMapBlink() {
    stopMapBlink();
    if (reduceMotion()) return;
    blinkTimer = setInterval(() => { blinkOn = !blinkOn; drawMap(); }, 530);
  }
  function stopMapBlink() { clearInterval(blinkTimer); blinkOn = true; }

  function drawMap() {
    const canvas = $('#map');
    if (!canvas || !canvas.isConnected) return;
    const sel = itemOf(selEl);
    mapSel = sel && sel.place != null ? sel.place : -1;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cw = w / WORLD_MAP.w, ch = h / WORLD_MAP.h;
    const dot = Math.max(1, Math.min(cw, ch) * (w < 500 ? 0.78 : 0.55));
    ctx.fillStyle = cssVar('--land');
    for (let r = 0; r < WORLD_MAP.h; r++) {
      const row = landBits[r];
      for (let c = 0; c < WORLD_MAP.w; c++) {
        if (row[c]) ctx.fillRect(c * cw + (cw - dot) / 2, r * ch + (ch - dot) / 2, dot, dot);
      }
    }

    const head = cssVar('--head'), link = cssVar('--link'), fg = cssVar('--fg'), frame = cssVar('--frame');
    const m = Math.max(5, Math.round(dot * 3));
    const [hx, hy] = project(HOME, w, h);

    if (mapSel >= 0 && !PLACES[mapSel].home) {     // flight path from home
      const [sx, sy] = project(PLACES[mapSel], w, h);
      const lift = Math.min(h * 0.35, Math.hypot(sx - hx, sy - hy) * 0.3);
      ctx.strokeStyle = link; ctx.lineWidth = 1.5; ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo((hx + sx) / 2, Math.min(hy, sy) - lift, sx, sy); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (mapSel >= 0) {                              // crosshair
      const [sx, sy] = project(PLACES[mapSel], w, h);
      ctx.strokeStyle = frame; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; ctx.setLineDash([1, 3]);
      ctx.beginPath(); ctx.moveTo(0, Math.round(sy) + 0.5); ctx.lineTo(w, Math.round(sy) + 0.5);
      ctx.moveTo(Math.round(sx) + 0.5, 0); ctx.lineTo(Math.round(sx) + 0.5, h); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    PLACES.forEach((p, i) => {
      const [x, y] = project(p, w, h);
      const isSel = i === mapSel;
      if (isSel && !blinkOn) return;
      ctx.fillStyle = isSel ? link : p.home ? fg : head;
      if (p.home && !isSel) {
        ctx.strokeStyle = fg; ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(x - m / 2) + 0.5, Math.round(y - m / 2) + 0.5, m, m);
      } else {
        const s = isSel ? m + 2 : m;
        ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
      }
    });
    if (mapSel >= 0) {                              // label next to the selected marker
      const p = PLACES[mapSel];
      const [x, y] = project(p, w, h);
      const fs = w < 500 ? 12 : 16;
      ctx.font = `${fs}px VGA, monospace`;
      const label = p.name.split(',')[0];
      const tw = ctx.measureText(label).width;
      const lx = x + m + 6 + tw > w ? x - m - 6 - tw : x + m + 6;
      const ly = Math.max(fs, Math.min(h - 4, y + fs / 3));
      ctx.fillStyle = cssVar('--bg'); ctx.fillRect(lx - 3, ly - fs + 2, tw + 6, fs + 2);
      ctx.fillStyle = link; ctx.fillText(label, lx, ly);
    }
  }
  // the map follows the selected row
  pane.addEventListener('focusin', () => { if (current.tab === 'travel') { blinkOn = true; drawMap(); } });

  /* ── Audio ────────────────────────────────────────────────────── */
  const volBar = v => { const len = narrow() ? 10 : 16, n = Math.round(v / 100 * len); return '█'.repeat(n) + '░'.repeat(len - n); };
  function renderAudio() {
    const T = Radio.track;
    if (!Radio.supported) {
      return `${sec('Lo-fi Radio')}<p class="prose">This browser can’t make audio with the Web Audio API, so the radio is off.</p>${spotifySection()}`;
    }
    return `
      ${sec('Lo-fi Radio')}
      <div class="list">
        ${item({ n: 'Radio Power', d: `<span id="a-power">[${Radio.playing ? 'Enabled' : 'Disabled'}]</span>`, cls: 'opt',
                 help: '<p>Turns the lo-fi radio on or off. F9 does the same from any tab.</p>', hint: () => keyHint('toggles it'),
                 act: () => Radio.toggle(), adjust: () => Radio.toggle() })}
        ${item({ n: 'Volume', d: `<span class="vol"><span class="step" data-step="-1" aria-hidden="true">[-]</span><span class="vol-bar" id="a-vol">${volBar(Radio.volume)}</span><span class="step" data-step="1" aria-hidden="true">[+]</span><span id="a-volnum">${Radio.volume}%</span></span>`,
                 cls: 'opt', label: `Volume ${Radio.volume}%`, vol: true,
                 help: '<p>Quiet by design. It’s meant to sit in the background.</p>',
                 hint: () => coarse() ? 'Tap [-] / [+], or tap along the bar.' : '&lt;+&gt; / &lt;-&gt; adjust, or click along the bar.',
                 act: (el, e) => volClick(e), adjust: d => Radio.setVolume(Radio.volume + d * 5) })}
        ${item({ n: 'Skip Track', d: '[Next ►]', cls: 'opt',
                 help: '<p>Fades out and invents a brand new track: new key, new chords, new title.</p>', hint: () => keyHint('skips'),
                 act: () => Radio.next() })}
      </div>
      <div class="field ind"><span class="k">Now Playing</span><span class="v" id="a-title">[${T ? esc(T.title) : 'Nothing yet'}]</span></div>
      <div class="field ind"><span class="k">Tempo · Key</span><span class="v" id="a-meta">[${T ? `${T.bpm} BPM · ${esc(T.keyName)}` : '-- BPM · --'}]</span></div>
      <div class="viz" aria-hidden="true"><canvas id="viz"></canvas></div>
      ${spotifySection()}`;
  }
  function spotifySection() {
    const url = `https://open.spotify.com/playlist/${SPOTIFY_PLAYLIST}`;
    return `
      ${sec('Spotify')}
      <div class="list">
        ${item({ n: 'Current Rotation', d: '[Open ►]', cls: 'opt', help: '<p>My top go-to tracks, as a Spotify playlist.</p>',
                 hint: () => keyHint('plays it here'), act: openSpotify })}
        ${item({ n: 'Open in Spotify', d: '[open.spotify.com]', cls: 'opt', href: url, act: () => {},
                 help: '<p>The same playlist, in the Spotify app or web player.</p>', hint: () => keyHint('opens Spotify') })}
      </div>`;
  }
  function volClick(e) {
    if (!e) return;
    const step = e.target.closest('[data-step]');
    if (step) { Radio.setVolume(Radio.volume + (+step.dataset.step) * 5); return; }
    const bar = e.target.closest('.vol-bar');
    if (bar) {
      const r = bar.getBoundingClientRect();
      Radio.setVolume(Math.round(((e.clientX - r.left) / r.width) * 20) * 5);
    }
  }
  afterRender.audio = () => {
    const bar = $('#a-vol');
    if (bar) {                                     // drag along the bar
      bar.addEventListener('pointerdown', e => {
        bar.setPointerCapture(e.pointerId);
        const set = ev => { const r = bar.getBoundingClientRect(); Radio.setVolume(Math.round(((ev.clientX - r.left) / r.width) * 20) * 5); };
        const up = () => { bar.removeEventListener('pointermove', set); bar.removeEventListener('pointerup', up); };
        bar.addEventListener('pointermove', set); bar.addEventListener('pointerup', up);
      });
    }
    const viz = $('#viz');
    if (viz) { canvasRO.disconnect(); canvasRO.observe(viz); }
    startViz();
  };
  function openSpotify() {
    dialog({
      title: 'Current Rotation', wide: true,
      body: `<iframe src="https://open.spotify.com/embed/playlist/${esc(SPOTIFY_PLAYLIST)}?utm_source=generator" title="Spotify playlist"
               allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`,
      buttons: [{ label: 'Close', key: 'Escape' }],
    });
  }

  /* visualiser: block bars, like a hardware spectrum meter */
  let vizRaf = 0, vizData = null;
  function startViz() {
    stopViz();
    drawViz(true);
    if (reduceMotion()) return;
    const loop = () => { drawViz(); vizRaf = requestAnimationFrame(loop); };
    vizRaf = requestAnimationFrame(loop);
  }
  function stopViz() { cancelAnimationFrame(vizRaf); vizRaf = 0; }
  function drawViz(force) {
    const canvas = $('#viz');
    if (!canvas || !canvas.isConnected) return;
    if (!force && (document.hidden || !Radio.playing)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const bars = w < 500 ? 20 : 40, rows = 10;
    const gap = 3, bw = (w - gap * (bars - 1)) / bars, rh = (h - gap * (rows - 1)) / rows;
    const an = Radio.analyser;
    if (an && Radio.playing) {
      if (!vizData || vizData.length !== an.frequencyBinCount) vizData = new Uint8Array(an.frequencyBinCount);
      an.getByteFrequencyData(vizData);
    }
    const fg = cssVar('--fg'), head = cssVar('--head'), land = cssVar('--land');
    for (let b = 0; b < bars; b++) {
      let v = 0;
      if (vizData && Radio.playing) {                // log-spaced bins, 40 Hz to ~10 kHz
        const lo = Math.floor(2 * Math.pow(115, b / bars)), hi = Math.max(lo + 1, Math.floor(2 * Math.pow(115, (b + 1) / bars)));
        for (let k = lo; k < hi && k < vizData.length; k++) v = Math.max(v, vizData[k]);
        v = Math.min(1, (v / 255) * 1.35);
      }
      const lit = Math.max(1, Math.round(v * rows));
      for (let r = 0; r < rows; r++) {
        const on = r < lit;
        ctx.fillStyle = on ? (r >= rows - 2 ? head : fg) : land;
        ctx.globalAlpha = on ? 1 : 0.35;
        ctx.fillRect(b * (bw + gap), h - (r + 1) * rh - r * gap, bw, rh);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* keep the Audio tab, Main's "Currently" and the key bar in step with the radio */
  Radio.onChange(() => {
    const T = Radio.track;
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('a-power', `[${Radio.playing ? 'Enabled' : 'Disabled'}]`);
    set('a-vol', volBar(Radio.volume));
    set('a-volnum', `${Radio.volume}%`);
    const vr = document.getElementById('a-vol'); if (vr) vr.closest('.item').setAttribute('aria-label', `Volume ${Radio.volume}%`);
    set('a-title', `[${T ? esc(T.title) : 'Nothing yet'}]`);
    set('a-meta', `[${T ? `${T.bpm} BPM · ${esc(T.keyName)}` : '-- BPM · --'}]`);
    set('f-currently', `[${currentlyText()}]`);
    $('#key-radio').classList.toggle('key-radio-on', Radio.playing);
    if (current.tab === 'audio') { if (Radio.playing && !vizRaf) startViz(); drawViz(true); }
    refreshStatus();
  });

  /* ── Exit ─────────────────────────────────────────────────────── */
  const cycle = (list, id, d) => list[(list.findIndex(x => x.id === id) + d + list.length) % list.length].id;
  function renderExit() {
    const pal = PALETTES.find(p => p.id === setup.palette).name;
    const bootMode = BOOT_MODES.find(m => m.id === setup.post).name;
    return `
      ${sec('Exit Options')}
      <div class="list">
        ${item({ n: 'Save Changes &amp; Exit', d: '', cls: 'opt nodesc', help: '<p>Saves the setup and shuts the system down.</p>', hint: () => keyHint('exits'), act: saveExit })}
        ${item({ n: 'Discard Changes &amp; Exit', d: '', cls: 'opt nodesc', help: '<p>Exits without saving. Not that there’s anything to lose.</p>', hint: () => keyHint('exits'), act: discardExit })}
        ${item({ n: 'Load Setup Defaults', d: '', cls: 'opt nodesc', help: '<p>Puts the palette, scanlines, boot screen and radio volume back to factory settings.</p>', hint: () => keyHint('loads them'), act: loadDefaults })}
        ${item({ n: 'Reboot System', d: '', cls: 'opt nodesc', help: '<p>Runs the power-on self test again.</p>', hint: () => keyHint('reboots'), act: () => runPost(true) })}
      </div>

      ${sec('Setup Options')}
      <div class="list">
        ${item({ n: 'Color Palette', d: `[${esc(pal)}]`, cls: 'opt', label: `Color palette: ${pal}`,
                 help: '<p>Phoenix Grey is the default. Award Blue is the other classic. Amber and green are for monochrome monitor people.</p>',
                 hint: () => coarse() ? 'Tap to cycle.' : '&lt;Enter&gt; or &lt;+&gt; / &lt;-&gt; cycle.',
                 act: () => setOpt('palette', cycle(PALETTES, setup.palette, 1)), adjust: d => setOpt('palette', cycle(PALETTES, setup.palette, d)) })}
        ${item({ n: 'CRT Scanlines', d: `[${setup.scanlines ? 'Enabled' : 'Disabled'}]`, cls: 'opt',
                 help: '<p>Adds faint scanlines and a vignette, like an old monitor.</p>', hint: () => keyHint('toggles them'),
                 act: () => setOpt('scanlines', !setup.scanlines), adjust: () => setOpt('scanlines', !setup.scanlines) })}
        ${item({ n: 'Boot Screen', d: `[${esc(bootMode)}]`, cls: 'opt',
                 help: '<p>When to show the power-on self test before setup.</p>', hint: () => coarse() ? 'Tap to cycle.' : '&lt;Enter&gt; or &lt;+&gt; / &lt;-&gt; cycle.',
                 act: () => setOpt('post', cycle(BOOT_MODES, setup.post, 1)), adjust: d => setOpt('post', cycle(BOOT_MODES, setup.post, d)) })}
      </div>

      ${sec('I/O Ports')}
      <div class="list">
        ${LINKS.map(l => item({ n: esc(l.label), d: `[${esc(l.value)}]`, cls: 'opt', href: l.url, act: () => {},
                                 help: `<p>${esc(l.help || '')}</p>`, hint: () => keyHint('opens it') })).join('')}
        ${item({ n: 'Font', d: '[IBM VGA 9x16 · int10h.org]', cls: 'opt', href: 'https://int10h.org/oldschool-pc-fonts/', act: () => {},
                 help: '<p>The type is the IBM VGA 9x16 font from VileR’s Ultimate Oldschool PC Font Pack, used under CC BY-SA 4.0.</p>', hint: () => keyHint('opens the font pack') })}
      </div>`;
  }
  function setOpt(k, v) {
    setup[k] = v;
    saveSetup();
    render(true);
    const label = { palette: `Palette: ${PALETTES.find(p => p.id === setup.palette).name}`,
                    scanlines: `CRT scanlines ${setup.scanlines ? 'enabled' : 'disabled'}`,
                    post: `Boot screen: ${BOOT_MODES.find(m => m.id === setup.post).name}` }[k];
    setStatus(label);
  }
  function saveExit() {
    dialog({
      title: 'Save &amp; Exit Setup',
      body: '<p>Save configuration changes and exit now?</p>',
      buttons: [{ label: '[ Yes ]', key: 'y', act: halt, primary: true }, { label: '[ No ]', key: 'n' }],
    });
  }
  function discardExit() {
    dialog({
      title: 'Discard Changes',
      body: '<p>There’s nothing to discard. Your setup saves itself as you go.</p><p>Exit anyway?</p>',
      buttons: [{ label: '[ Yes ]', key: 'y', act: halt }, { label: '[ No ]', key: 'n', primary: true }],
    });
  }
  function loadDefaults() {
    dialog({
      title: 'Load Setup Defaults',
      body: '<p>Load optimal defaults? The palette, scanlines, boot screen and radio volume go back to factory settings.</p>',
      buttons: [{ label: '[ Yes ]', key: 'y', primary: true, act: () => {
        Object.assign(setup, DEFAULTS);
        Radio.reset();
        saveSetup(); render(true);
        setStatus('Setup defaults loaded');
      } }, { label: '[ No ]', key: 'n' }],
    });
  }

  /* ── dialogs ──────────────────────────────────────────────────── */
  let dlg = null;
  function dialog({ title, body, buttons = [{ label: '[ OK ]', key: 'Enter', primary: true }], wide = false }) {
    closeDialog(true);
    const ret = document.activeElement;
    layer.innerHTML = `
      <div class="dlg${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
        <p class="dlg-title" id="dlg-t">${title}</p>
        <div class="dlg-body">${body}</div>
        <div class="dlg-btns">${buttons.map((b, i) => `<button type="button" data-b="${i}">${b.label}</button>`).join('')}</div>
      </div>`;
    layer.hidden = false;
    screen.inert = true;
    dlg = { buttons, ret };
    const btns = $$('.dlg-btns button', layer);
    const first = btns[Math.max(0, buttons.findIndex(b => b.primary))];
    if (first) first.focus();
  }
  function closeDialog(silent) {
    if (!dlg) return;
    const { ret } = dlg;
    dlg = null;
    layer.hidden = true;
    layer.innerHTML = '';
    screen.inert = false;
    if (!silent && ret && ret.isConnected) ret.focus({ preventScroll: true });
  }
  function pressDialog(i) {
    const b = dlg && dlg.buttons[i];
    closeDialog();
    if (b && b.act) b.act();
  }
  layer.addEventListener('click', e => {
    const b = e.target.closest('[data-b]');
    if (b) pressDialog(+b.dataset.b);
    else if (!e.target.closest('.dlg')) closeDialog();
  });
  function dialogKey(e) {
    const k = e.key.toLowerCase();
    if (k === 'escape') { e.preventDefault(); closeDialog(); return; }
    const hit = dlg.buttons.findIndex(b => b.key && b.key.toLowerCase() === k && k.length === 1);
    if (hit >= 0) { e.preventDefault(); pressDialog(hit); return; }
    if (k === 'arrowleft' || k === 'arrowright') {
      const btns = $$('.dlg-btns button', layer);
      const i = btns.indexOf(document.activeElement);
      btns[(i + (k === 'arrowright' ? 1 : -1) + btns.length) % btns.length].focus();
      e.preventDefault();
    }
    if (k === 'tab') {                              // keep focus inside the dialog
      const f = $$('button, a, iframe', layer);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }
  function keysDialog() {
    const rows = [
      ['↑ ↓', 'Select item (scroll in a log)'], ['Enter', 'Open the selected item'], ['← →', 'Switch tab'],
      ['1 – 6', 'Jump to a tab'], ['+ / -', 'Change a setting or the volume'], ['[ ]', 'Flip photos in a log'],
      ['Esc', 'Back / close'], ['F1', 'This help'], ['F9', 'Lo-fi radio on / off'], ['F10', 'Save & exit'],
    ];
    dialog({
      title: 'General Help',
      body: `<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
             <p>On a phone, tap items to open them; Prev and Next switch tabs.</p>`,
      buttons: [{ label: '[ Continue ]', key: 'Enter', primary: true }],
    });
  }

  /* ── keyboard ─────────────────────────────────────────────────── */
  function radioKey() {
    if (!Radio.supported) { setStatus('This browser can’t play the radio'); return; }
    Radio.toggle();
    setStatus(Radio.playing ? `Lo-fi radio on${Radio.track ? ` · ♪ ${Radio.track.title}` : ''}` : 'Lo-fi radio off');
  }
  function handleKey(key, e) {
    const prevent = () => e && e.preventDefault();
    const it = itemOf(selEl);
    switch (key) {
      case 'ArrowLeft': prevent(); stepTab(-1); return true;
      case 'ArrowRight': prevent(); stepTab(1); return true;
      case 'ArrowUp': case 'ArrowDown': {
        prevent();
        const d = key === 'ArrowUp' ? -1 : 1;
        if (current.reader) {
          const by = d * 64;
          if (narrow()) scrollBy({ top: by }); else pane.scrollBy({ top: by });
        } else move(d);
        return true;
      }
      case 'PageUp': case 'PageDown':
        if (current.reader) return false;
        prevent(); move(key === 'PageUp' ? -5 : 5); return true;
      case 'Home': case 'End':
        if (current.reader) return false;
        prevent(); { const l = itemEls(); if (l.length) select(l[key === 'Home' ? 0 : l.length - 1], { scroll: true }); }
        return true;
      case 'Enter':
        if (selEl && it) { prevent(); selEl.click(); return true; }
        return false;
      case '+': case '=': case '-': case '_':
        if (it && it.adjust) { prevent(); it.adjust(key === '+' || key === '=' ? 1 : -1); return true; }
        return false;
      case '[': case ',': if (current.reader) { prevent(); flip(0, -1); return true; } return false;
      case ']': case '.': if (current.reader) { prevent(); flip(0, 1); return true; } return false;
      case 'Escape':
        if (current.reader) { prevent(); closeReader(); return true; }
        return false;
      case 'F1': case '?': prevent(); keysDialog(); return true;
      case 'F9': prevent(); radioKey(); return true;
      case 'F10': prevent(); saveExit(); return true;
      default:
        if (/^[1-6]$/.test(key)) { prevent(); go(TABS[+key - 1]); return true; }
        return false;
    }
  }

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!haltEl.hidden) { e.preventDefault(); reboot(); return; }
    if (!postEl.hidden) { e.preventDefault(); endPost(); return; }
    if (dlg) { dialogKey(e); return; }
    // let buttons outside the pane (tabs, key bar) keep their own Enter / Space
    const a = document.activeElement;
    if (e.key === 'Enter' && a && a !== document.body && !pane.contains(a) && a.matches('button, a')) return;
    handleKey(e.key, e);
  });

  $('#keys').addEventListener('click', e => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    const k = b.dataset.key;
    if (k === 'ArrowDown' && current.reader) { handleKey('ArrowDown'); return; }
    handleKey(k);
    // after a mouse click on the bar, put focus back on the selection so the keys keep working
    if (selEl && (k === 'ArrowDown' || k === 'Enter') && !coarse()) selEl.focus({ preventScroll: true });
  });

  /* ── POST ─────────────────────────────────────────────────────── */
  let postTimers = [];
  function runPost(force) {
    if (!force) {
      if (setup.post === 'off' || reduceMotion()) return;
      try { if (setup.post === 'once' && sessionStorage.getItem('bios-posted')) return; } catch { /* ok */ }
    }
    try { sessionStorage.setItem('bios-posted', '1'); } catch { /* ok */ }
    closeDialog(true);
    const log = $('#post-log');
    log.innerHTML = '';
    postEl.hidden = false;
    screen.inert = true;
    $('#post-foot').innerHTML = coarse() ? 'Tap to enter <b>SETUP</b>' : 'Press <b>DEL</b> to enter SETUP';

    const photoCount = BLOG_POSTS.reduce((n, p) => n + (p.days || [p]).reduce((m, d) => m + (d.photos || []).length, 0), 0);
    const lines = [
      [0,    '<span class="w">ArchiveBIOS v2026.12</span>, the Briyan Dyju Setup Utility'],
      [60,   'Copyright (C) 2026 briyan.xyz'],
      [120,  ''],
      [200,  'Main Processor   : <span class="w">Curiosity @ 4.20 GHz</span>'],
      [260,  'Memory Testing   : <span class="w" id="post-mem">0K</span>'],
      [900,  ''],
      [960,  `Detecting Flash Inventory ...... <span class="w">${repos.length} repos</span>`],
      [1140, `Detecting System Logs .......... <span class="w">${BLOG_POSTS.length} entries, ${photoCount} photos</span>`],
      [1300, `Detecting Travel Map ........... <span class="w">${PLACES.length} places</span>`],
      [1460, `Detecting Lo-fi Radio .......... <span class="${Radio.supported ? 'g' : 'y'}">${Radio.supported ? (Radio.paused ? 'Web Audio OK, muted' : 'Web Audio OK') : 'Not available'}</span>`],
      [1620, `Detecting Weather Probe ........ <span class="w">Dubai, AE</span>`],
    ];
    lines.forEach(([t, html]) => postTimers.push(setTimeout(() => { log.insertAdjacentHTML('beforeend', html + '\n'); }, t)));
    const memStart = 300, memDur = 560, total = 65536;
    const memTick = () => {
      const el = $('#post-mem');
      const now = performance.now() - t0;
      if (el) {
        const p = Math.min(1, (now - memStart) / memDur);
        el.textContent = p >= 1 ? `${total}K OK` : `${Math.round(p * total / 1024) * 1024}K`;
        if (p >= 1) return;
      }
      postTimers.push(setTimeout(memTick, 30));
    };
    const t0 = performance.now();
    postTimers.push(setTimeout(memTick, memStart));
    postTimers.push(setTimeout(endPost, 2700));
  }
  function endPost() {
    postTimers.forEach(clearTimeout); postTimers = [];
    if (postEl.hidden) return;
    postEl.hidden = true;
    screen.inert = false;
    if (selEl && !coarse()) selEl.focus({ preventScroll: true });
  }
  postEl.addEventListener('pointerdown', e => { e.preventDefault(); endPost(); });

  /* ── shutdown ─────────────────────────────────────────────────── */
  let haltWasPlaying = false;
  function halt() {
    haltWasPlaying = Radio.playing;
    if (haltWasPlaying) Radio.pause();
    haltEl.hidden = false;
    screen.inert = true;
    setTimeout(() => $('#halt-reboot').focus(), 50);
  }
  function reboot() {
    haltEl.hidden = true;
    screen.inert = false;
    if (haltWasPlaying) Radio.play();
    runPost(true);
  }
  haltEl.addEventListener('pointerdown', e => { e.preventDefault(); reboot(); });

  /* ── start ────────────────────────────────────────────────────── */
  applySetup();
  const start = parseHash();
  current.tab = start.tab; current.sub = start.sub;
  render();
  statusText.textContent = baseStatus();
  runPost(false);
  loadRepos();
  document.fonts && document.fonts.ready.then(() => { drawMap(); drawViz(true); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && current.tab === 'audio') drawViz(true); });
  matchMedia(PHONE_MQ).addEventListener('change', () => render(true));
})();
