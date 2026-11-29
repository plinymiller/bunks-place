const C = window.BUNKS_CONFIG;
const main = document.getElementById('main');
const PAGE = 50;

const SECTIONS = [
  { slug: 'history', name: 'History', subs: [['cure-era', 'The Cure Era'], ['logging-lakes', 'Logging & the Lakes'], ['mysteries', 'Mysteries & Tragedies'], ['landmarks', 'Landmarks'], ['visitors', 'Famous Visitors'], ['gallery', 'Saranac Lake Gallery']] },
  { slug: 'photos', name: 'Photos', subs: [['the-way-we-were', 'The Way We Were'], ['postcards', 'Postcards'], ['aerials', 'Aerial Photos'], ['candid-camera', 'Candid Camera'], ['mystery', 'Mystery Photos']] },
  { slug: 'stories', name: 'Stories', subs: [['ramblings', "Bunk's Ramblings"], ['tall-tales', 'Tall Tales & Critters'], ['mountain-al', 'Mountain Al Comics'], ['memories', 'Memories of Saranac Lake']] },
  { slug: 'people', name: 'People', subs: [['folks', 'Folks & Friends'], ['hall-of-fame', 'Hall of Fame'], ['rockers', 'Saranac Lake Rockers'], ['reunions', 'Class Reunions']] },
  { slug: 'around-town', name: 'Around Town', subs: [['winter-carnival', 'Winter Carnival'], ['sports', 'Sports'], ['events', 'Festivals & Events'], ['news', 'News & Notes'], ['fun', 'Fun & Games']] },
  { slug: 'community', name: 'Community', subs: [] },
  { slug: 'remembering', name: 'Remembering', subs: [] },
  { slug: 'about', name: 'About the Archive', subs: [] },
];
const RETIRED = ['saranac-lake-gallery'];
const isPublic = (p) => p.status === 'recovered' && p.review_status === 'published' && !RETIRED.includes(p.slug);

// ---------- data ----------
async function api(table, params = {}, { from = 0, to = null, count = false } = {}) {
  const qs = new URLSearchParams(params).toString();
  const headers = { apikey: C.supabaseKey, 'Accept-Profile': C.schema };
  if (to !== null) headers.Range = `${from}-${to}`;
  if (count) headers.Prefer = 'count=exact';
  const res = await fetch(`${C.supabaseUrl}/rest/v1/${table}?${qs}`, { headers });
  if (!res.ok && res.status !== 206) throw new Error(`${table}: ${res.status}`);
  const rows = await res.json();
  let total = null;
  const cr = res.headers.get('content-range');
  if (cr && cr.includes('/')) total = parseInt(cr.split('/')[1], 10);
  return { rows, total };
}
const cache = {};
async function pages() {
  if (!cache.pages) {
    const { rows } = await api('archive_pages', {
      select: 'id,slug,title,display_title,section,subsection,summary,chapter_number,status,review_status,photos,featured,era_start_year,era_end_year',
      order: 'section.asc,chapter_number.asc.nullslast,display_title.asc',
    });
    cache.pages = rows.filter(isPublic);
  }
  return cache.pages;
}

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (q) => q.replace(/[(),*%\\]/g, ' ').trim();
const title = (p) => p.display_title || p.title || 'Untitled';
const firstPhoto = (p) => (p.photos || []).find((x) => x && x.url && !x.decorative);
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : null);
const extLink = (u, label) => (safeUrl(u) ? `<a href="${esc(u)}" rel="noreferrer" target="_blank">${esc(label)}</a>` : '');
const sectionName = (s) => (SECTIONS.find((x) => x.slug === s) || {}).name || s;
const subName = (s, sub) => ((SECTIONS.find((x) => x.slug === s) || { subs: [] }).subs.find((x) => x[0] === sub) || [, sub])[1];
function setTitle(t) { document.title = t ? `${t} | Bunk's Place` : "Bunk's Place: Saranac Lake history, photos and stories"; }
function render(html) { main.innerHTML = html; main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
function markNav(path) {
  document.querySelectorAll('.nav a').forEach((a) => {
    const on = path.startsWith(a.getAttribute('href').slice(1));
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
}
function chapterItem(p) {
  const ph = firstPhoto(p);
  const img = ph ? `<img src="${esc(ph.url)}" alt="" loading="lazy">` : '<div class="noimg"></div>';
  return `<li>${img}<div><h3><a href="#/page/${esc(p.slug)}">${esc(title(p))}</a></h3>
    <p class="muted">${esc(subName(p.section, p.subsection) || sectionName(p.section))}${p.era_start_year ? ` · ${esc(p.era_start_year)}${p.era_end_year ? '–' + esc(p.era_end_year) : ''}` : ''}</p>
    ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}</div></li>`;
}

// ---------- themes ----------
function nthWeekday(y, m, wd, n) {
  if (n < 0) { const d = new Date(y, m, 0); while (d.getDay() !== wd) d.setDate(d.getDate() - 1); return d; }
  const d = new Date(y, m - 1, 1); while (d.getDay() !== wd) d.setDate(d.getDate() + 1);
  d.setDate(d.getDate() + 7 * (n - 1)); return d;
}
function pickTheme(themes, now = new Date()) {
  const y = now.getFullYear(); const today = new Date(y, now.getMonth(), now.getDate());
  const within = (d, t) => { const a = new Date(d); a.setDate(a.getDate() - (t.days_before || 0)); const b = new Date(d); b.setDate(b.getDate() + (t.days_after || 0)); return today >= a && today <= b; };
  const active = themes.filter((t) => t.active !== false && t.hero_image);
  const hol = active.filter((t) => {
    if (t.rule === 'fixed_date' && t.month && t.day) return within(new Date(y, t.month - 1, t.day), t);
    if (t.rule === 'nth_weekday' && t.month && t.nth) return within(nthWeekday(y, t.month, t.weekday, t.nth), t);
    if (t.rule === 'date_range' && t.start_date && t.end_date) return today >= new Date(t.start_date) && today <= new Date(t.end_date);
    return false;
  }).sort((a, b) => (b.priority || 0) - (a.priority || 0));
  if (hol.length) return hol[0];
  const m = now.getMonth() + 1;
  const month = active.find((t) => t.rule === 'whole_month' && t.month === m);
  if (month) return month;
  const season = m === 12 || m <= 2 ? 'season_winter' : m <= 5 ? 'season_spring' : m <= 8 ? 'season_summer' : 'season_fall';
  return active.find((t) => t.rule === season);
}

// ---------- views ----------
async function home() {
  setTitle('');
  const [{ rows: themes }, all, obits, cols, info] = await Promise.all([
    api('themes', { select: '*' }), pages(),
    api('obituaries', { select: 'id' }, { to: 0, count: true }),
    api('column_articles', { select: 'id' }, { to: 0, count: true }),
    api('section_infos', { select: 'key,description' }),
  ]);
  const t = pickTheme(themes);
  const desc = Object.fromEntries(info.rows.map((r) => [r.key, r.description]));
  const photoCount = all.reduce((n, p) => n + (p.photos || []).filter((x) => x && x.url && !x.decorative).length, 0);
  const recent = all.filter((p) => firstPhoto(p)).slice(0, 6);
  render(`
    <section class="hero">
      <div>
        <h1>${esc(t ? t.headline : "Bunk's Place")}</h1>
        <p class="lede">Bunk's original site gathered Saranac Lake's photos, stories and history in one place. This is that archive, restored page by page.</p>
        <form class="searchbar" role="search" data-search>
          <label class="skip" for="q-home">Search the archive</label>
          <input id="q-home" name="q" type="search" placeholder="A name, a street, a year">
          <button type="submit">Search</button>
        </form>
      </div>
      ${t ? `<figure><img src="${esc(t.hero_image)}" alt="${esc(t.name)} artwork for Bunk's Place"><figcaption>${esc(t.name)} in Saranac Lake</figcaption></figure>` : ''}
    </section>
    <div class="stats">
      <div><strong>${all.length}</strong>archive chapters</div>
      <div><strong>${photoCount.toLocaleString()}</strong>photos</div>
      <div><strong>${(obits.total || 0).toLocaleString()}</strong>obituaries</div>
      <div><strong>${(cols.total || 0).toLocaleString()}</strong>newspaper columns</div>
    </div>
    <h2>Browse the archive</h2>
    <div class="sections">
      ${SECTIONS.map((s) => { const n = all.filter((p) => p.section === s.slug).length; return n ? `
        <div class="section-entry"><h3><a href="#/archive/${s.slug}">${esc(s.name)}</a></h3>
        <p>${esc(desc[s.slug] || '')}</p><p class="muted">${n} chapter${n === 1 ? '' : 's'}</p></div>` : ''; }).join('')}
    </div>
    <h2>From the collection</h2>
    <ul class="chapter-list">${recent.map(chapterItem).join('')}</ul>`);
}

async function archive(section) {
  const all = await pages();
  if (!section) {
    setTitle('Archive');
    render(`<p class="kicker">The archive</p><h1>Every restored chapter</h1>
      <p class="lede">${all.length} chapters recovered from Bunk's original site, sorted the way he organized them.</p>
      ${SECTIONS.map((s) => { const list = all.filter((p) => p.section === s.slug); return list.length ? `<h2 id="s-${s.slug}"><a href="#/archive/${s.slug}">${esc(s.name)}</a></h2><ul class="chapter-list">${list.map(chapterItem).join('')}</ul>` : ''; }).join('')}`);
    return;
  }
  const s = SECTIONS.find((x) => x.slug === section);
  if (!s) return notFound();
  setTitle(s.name);
  const list = all.filter((p) => p.section === section);
  const groups = [...s.subs, ['', 'More']].map(([k, label]) => [label, list.filter((p) => (p.subsection || '') === k)]).filter(([, l]) => l.length);
  const { rows: info } = await api('section_infos', { select: 'description', key: `eq.${section}` });
  render(`<p class="crumbs"><a href="#/archive">Archive</a></p><p class="kicker">Section</p><h1>${esc(s.name)}</h1>
    ${info[0] && info[0].description ? `<p class="lede">${esc(info[0].description)}</p>` : ''}
    ${groups.map(([label, l]) => `<h2>${esc(label)}</h2><ul class="chapter-list">${l.map(chapterItem).join('')}</ul>`).join('')}`);
}

async function page(slug) {
  const { rows } = await api('archive_pages', { select: '*', slug: `eq.${slug}` });
  const p = rows[0];
  if (!p || RETIRED.includes(p.slug)) return notFound();
  setTitle(title(p));
  const photos = (p.photos || []).filter((x) => x && x.url);
  const used = new Set();
  const fig = (ph) => `<figure class="plate"><a href="${esc(ph.url)}" target="_blank" rel="noreferrer"><img src="${esc(ph.url)}" alt="${esc(ph.caption || 'Archive photo')}" loading="lazy"></a>${ph.caption ? `<figcaption>${esc(ph.caption)}${ph.year ? ` (${esc(ph.year)})` : ''}</figcaption>` : ''}</figure>`;
  let body = '';
  if (p.status === 'unavailable') body += `<p class="notice">This page from Bunk's original site has not been recovered yet. If you have a copy, we would love to hear from you.</p>`;
  const blocks = p.blocks || [];
  if (blocks.length) {
    for (const b of blocks) {
      if (b.type === 'section' && b.text) body += `<h2>${esc(b.text)}</h2>`;
      else if (b.type === 'heading' && b.text) body += `<h3>${esc(b.text)}</h3>`;
      else if (b.type === 'para' && b.text) body += `<p>${esc(b.text)}</p>`;
      else if (b.type === 'link' && safeUrl(b.href)) body += `<p>${extLink(b.href, b.text || b.href)}</p>`;
      else if (b.type === 'photo' && photos[b.photo] && !photos[b.photo].decorative) { used.add(b.photo); body += fig(photos[b.photo]); }
    }
  } else if (p.text && p.text.trim()) {
    body += p.text.split(/\n{2,}/).map((t) => t.trim()).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
  }
  const rest = photos.filter((ph, i) => !used.has(i) && !ph.decorative);
  render(`<p class="crumbs"><a href="#/archive">Archive</a> / <a href="#/archive/${esc(p.section)}">${esc(sectionName(p.section))}</a>${p.subsection ? ` / ${esc(subName(p.section, p.subsection))}` : ''}</p>
    <article class="article"><p class="kicker">${esc(subName(p.section, p.subsection) || sectionName(p.section) || 'Archive')}</p>
    <h1>${esc(title(p))}</h1>${p.summary ? `<p class="lede">${esc(p.summary)}</p>` : ''}${body}</article>
    ${rest.length ? `<h2>${blocks.length ? 'More photos' : 'Photos'}</h2><div class="plates">${rest.map(fig).join('')}</div>` : ''}
    ${p.original_url ? `<p class="muted">Originally on Bunk's site at ${esc(p.original_url)}${safeUrl(p.source_url) ? ` · ${extLink(p.source_url, 'Saved copy')}` : ''}</p>` : ''}`);
}

function readParams() { return new URLSearchParams(location.hash.split('?')[1] || ''); }
function go(path, params) { const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString(); location.hash = path + (qs ? '?' + qs : ''); }
function pager(total, pg, path, params) {
  const pagesN = Math.max(1, Math.ceil(total / PAGE));
  return `<div class="pager"><button data-go="${pg - 1}" ${pg <= 1 ? 'disabled' : ''}>Previous</button><span>Page ${pg} of ${pagesN} · ${total.toLocaleString()} found</span><button data-go="${pg + 1}" ${pg >= pagesN ? 'disabled' : ''}>Next</button></div>`;
}
function wirePager(path, params) {
  main.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(path, { ...params, page: b.dataset.go })));
}

async function obituaries() {
  setTitle('Obituaries');
  const P = readParams(); const q = clean(P.get('q') || ''); const pg = Math.max(1, +P.get('page') || 1);
  const params = { select: 'id,name,birth_date,death_date,hometown,url', order: 'name.asc' };
  if (q) params.or = `(name.ilike.*${q}*,hometown.ilike.*${q}*)`;
  const { rows, total } = await api('obituaries', params, { from: (pg - 1) * PAGE, to: pg * PAGE - 1, count: true });
  render(`<p class="kicker">Remembering</p><h1>Obituary index</h1>
    <p class="lede">Names, dates and hometowns from local obituaries, most with a link to the funeral home notice.</p>
    <form class="filters" data-filter="/obituaries"><label>Name or hometown<input name="q" type="search" value="${esc(q)}"></label><button type="submit">Search</button></form>
    <table class="listing"><thead><tr><th scope="col">Name</th><th scope="col" class="hide-sm">Born</th><th scope="col">Died</th><th scope="col" class="hide-sm">Hometown</th><th scope="col">Notice</th></tr></thead><tbody>
    ${rows.map((r) => `<tr><td><a href="#/obituary/${esc(r.id)}">${esc(r.name)}</a></td><td class="hide-sm">${esc(r.birth_date)}</td><td>${esc(r.death_date)}</td><td class="hide-sm">${esc(r.hometown)}</td><td>${extLink(r.url, 'Read')}</td></tr>`).join('') || '<tr><td colspan="5">No matches.</td></tr>'}
    </tbody></table>${pager(total || 0, pg)}`);
  wirePager('/obituaries', { q });
}

async function obituary(id) {
  const { rows } = await api('obituaries', { select: '*', id: `eq.${id}` });
  const r = rows[0]; if (!r) return notFound();
  setTitle(r.name);
  render(`<p class="crumbs"><a href="#/obituaries">Obituary index</a></p><article class="article"><p class="kicker">In memory</p><h1>${esc(r.name)}</h1>
    <p class="lede">${r.birth_date ? `Born ${esc(r.birth_date)}` : ''}${r.birth_date && r.death_date ? '. ' : ''}${r.death_date ? `Died ${esc(r.death_date)}` : ''}${r.hometown ? `. ${esc(r.hometown)}` : ''}</p>
    ${safeUrl(r.url) ? `<p><a class="btn" href="${esc(r.url)}" rel="noreferrer" target="_blank">Read the funeral home notice</a></p>` : '<p class="muted">No online notice is linked for this name.</p>'}
    <p><a href="#/search?q=${encodeURIComponent(r.name)}">Look for ${esc(r.name)} elsewhere in the archive</a></p></article>`);
}

async function columns() {
  setTitle('Columns');
  const P = readParams(); const q = clean(P.get('q') || ''); const col = P.get('column') || ''; const year = P.get('year') || ''; const pg = Math.max(1, +P.get('page') || 1);
  const params = { select: 'id,column,author,date,year,title,url', order: 'date.desc.nullslast,title.asc' };
  if (q) params.or = `(title.ilike.*${q}*,keywords.ilike.*${q}*)`;
  if (col) params.column = `eq.${col}`;
  if (year) params.year = `eq.${+year}`;
  const [{ rows, total }, meta] = await Promise.all([
    api('column_articles', params, { from: (pg - 1) * PAGE, to: pg * PAGE - 1, count: true }),
    cache.colmeta || api('column_articles', { select: 'column,year' }).then((r) => (cache.colmeta = r)),
  ]);
  const cols = [...new Set(meta.rows.map((r) => r.column).filter(Boolean))].sort();
  const years = [...new Set(meta.rows.map((r) => r.year).filter(Boolean))].sort((a, b) => b - a);
  render(`<p class="kicker">Stories</p><h1>Newspaper columns</h1>
    <p class="lede">Bob Seidenstein's and Amy Cheney-Seymour's columns from the Daily Gazette, each linked to the original on dailygazette.com.</p>
    <form class="filters" data-filter="/columns">
      <label>Title or keyword<input name="q" type="search" value="${esc(q)}"></label>
      <label>Column<select name="column"><option value="">All columns</option>${cols.map((c) => `<option ${c === col ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label>Year<select name="year"><option value="">Any year</option>${years.map((y) => `<option ${String(y) === year ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
      <button type="submit">Filter</button></form>
    <table class="listing"><thead><tr><th scope="col">Title</th><th scope="col" class="hide-sm">Column</th><th scope="col">Date</th></tr></thead><tbody>
    ${rows.map((r) => `<tr><td><a href="#/column/${esc(r.id)}">${esc(r.title || 'Untitled')}</a></td><td class="hide-sm">${esc(r.column)}<br><span class="muted">${esc(r.author)}</span></td><td>${esc(r.date || r.year)}</td></tr>`).join('') || '<tr><td colspan="3">No matches.</td></tr>'}
    </tbody></table>${pager(total || 0, pg)}`);
  wirePager('/columns', { q, column: col, year });
}

async function column(id) {
  const { rows } = await api('column_articles', { select: '*', id: `eq.${id}` });
  const r = rows[0]; if (!r) return notFound();
  setTitle(r.title);
  render(`<p class="crumbs"><a href="#/columns">Newspaper columns</a></p><article class="article"><p class="kicker">${esc(r.column)}</p><h1>${esc(r.title || 'Untitled')}</h1>
    <p class="lede">By ${esc(r.author || 'unknown')}${r.date ? `, ${esc(r.date)}` : r.year ? `, ${esc(r.year)}` : ''}</p>
    ${r.keywords ? `<p><strong>Keywords:</strong> ${esc(r.keywords)}</p>` : ''}${r.note ? `<p>${esc(r.note)}</p>` : ''}${r.attribution ? `<p class="muted">${esc(r.attribution)}</p>` : ''}
    ${safeUrl(r.url) ? `<p><a class="btn" href="${esc(r.url)}" rel="noreferrer" target="_blank">Read the column</a></p>` : ''}</article>`);
}

async function heroes(slug) {
  const { rows } = await api('hometown_heroes', { select: '*', order: 'rank.asc' });
  const list = rows.filter((h) => h.visible !== false);
  if (slug) {
    const h = list.find((x) => x.slug === slug); if (!h) return notFound();
    setTitle(h.name);
    const all = await pages();
    const where = all.filter((p) => (h.appears_in || []).includes(p.slug));
    render(`<p class="crumbs"><a href="#/heroes">Hometown heroes</a></p><article class="article"><p class="kicker">${esc(h.grp || 'Hometown hero')}</p><h1>${esc(h.name)}</h1>
      ${h.tagline ? `<p class="lede">${esc(h.tagline)}</p>` : ''}${h.years_text ? `<p class="muted">${esc(h.years_text)}</p>` : ''}${h.known_for ? `<p>${esc(h.known_for)}</p>` : ''}</article>
      ${where.length ? `<h2>Where ${esc(h.name)} turns up</h2><ul class="chapter-list">${where.map(chapterItem).join('')}</ul>` : ''}`);
    return;
  }
  setTitle('Hometown heroes');
  const groups = [...new Set(list.map((h) => h.grp || 'Others'))];
  render(`<p class="kicker">People</p><h1>Hometown heroes</h1><p class="lede">The names that come up again and again in Bunk's pages.</p>
    ${groups.map((g) => `<h2>${esc(g)}</h2><ul class="chapter-list">${list.filter((h) => (h.grp || 'Others') === g).map((h) => `<li><div class="noimg"></div><div><h3><a href="#/heroes/${esc(h.slug)}">${esc(h.name)}</a></h3>${h.tagline ? `<p>${esc(h.tagline)}</p>` : ''}<p class="muted">${h.pages_count || 0} pages · ${h.mentions_count || 0} mentions</p></div></li>`).join('')}</ul>`).join('')}`);
}

async function community() {
  setTitle('Community');
  const { rows } = await api('community_orgs', { select: '*', order: 'order.asc' });
  render(`<p class="kicker">Community</p><h1>Good neighbors</h1><p class="lede">Local organizations that keep Saranac Lake going, and how to help them.</p>
    <ul class="chapter-list">${rows.filter((o) => o.visible !== false).map((o) => `<li>${safeUrl(o.logo) ? `<img src="${esc(o.logo)}" alt="" loading="lazy">` : '<div class="noimg"></div>'}<div><h2 class="org">${esc(o.name)}</h2>
      <p>${esc(o.blurb)}</p>${o.how_to_help ? `<p>${esc(o.how_to_help)}</p>` : ''}
      <p>${extLink(o.url, o.button_label || 'Visit')}${safeUrl(o.volunteer_url) ? ' · ' + extLink(o.volunteer_url, 'Volunteer') : ''}</p></div></li>`).join('')}</ul>`);
}

async function search() {
  setTitle('Search');
  const q = clean(readParams().get('q') || '');
  let results = '';
  if (q) {
    const lq = q.toLowerCase();
    const [all, ob, co, full] = await Promise.all([
      pages(),
      api('obituaries', { select: 'id,name,death_date,hometown', or: `(name.ilike.*${q}*,hometown.ilike.*${q}*)`, order: 'name.asc' }, { to: 24, count: true }),
      api('column_articles', { select: 'id,title,column,date', or: `(title.ilike.*${q}*,keywords.ilike.*${q}*)`, order: 'date.desc.nullslast' }, { to: 24, count: true }),
      api('archive_pages', { select: 'slug', or: `(text.ilike.*${q}*,title.ilike.*${q}*,display_title.ilike.*${q}*,summary.ilike.*${q}*)` }),
    ]);
    const slugs = new Set(full.rows.map((r) => r.slug));
    const ap = all.filter((p) => slugs.has(p.slug) || (p.photos || []).some((ph) => (ph.caption || '').toLowerCase().includes(lq)));
    results = `<div class="hits">
      <h2>Archive chapters (${ap.length})</h2>${ap.length ? `<ul class="chapter-list">${ap.map(chapterItem).join('')}</ul>` : '<p class="muted">None.</p>'}
      <h2>Obituaries (${ob.total || 0})</h2>${ob.rows.length ? `<ul>${ob.rows.map((r) => `<li><a href="#/obituary/${esc(r.id)}">${esc(r.name)}</a> <span class="muted">${esc(r.death_date)}${r.hometown ? ', ' + esc(r.hometown) : ''}</span></li>`).join('')}</ul>${ob.total > 25 ? `<p><a href="#/obituaries?q=${encodeURIComponent(q)}">See all ${ob.total} obituaries</a></p>` : ''}` : '<p class="muted">None.</p>'}
      <h2>Columns (${co.total || 0})</h2>${co.rows.length ? `<ul>${co.rows.map((r) => `<li><a href="#/column/${esc(r.id)}">${esc(r.title)}</a> <span class="muted">${esc(r.column)}, ${esc(r.date)}</span></li>`).join('')}</ul>${co.total > 25 ? `<p><a href="#/columns?q=${encodeURIComponent(q)}">See all ${co.total} columns</a></p>` : ''}` : '<p class="muted">None.</p>'}
    </div>`;
  }
  render(`<p class="kicker">Search</p><h1>Search the archive</h1>
    <form class="filters" data-filter="/search"><label>Name, place, street or year<input name="q" type="search" value="${esc(q)}" autofocus></label><button type="submit">Search</button></form>${results}`);
}

function notFound() { setTitle('Not found'); render(`<h1>We could not find that page</h1><p>It may not be restored yet. <a href="#/archive">Browse the archive</a> or <a href="#/search">search</a>.</p>`); }

// ---------- router ----------
async function route() {
  const path = (location.hash.slice(1).split('?')[0] || '/');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  markNav(path);
  try {
    if (!parts.length) await home();
    else if (parts[0] === 'archive') await archive(parts[1]);
    else if (parts[0] === 'page' && parts[1]) await page(parts[1]);
    else if (parts[0] === 'obituaries') await obituaries();
    else if (parts[0] === 'obituary' && parts[1]) await obituary(parts[1]);
    else if (parts[0] === 'columns') await columns();
    else if (parts[0] === 'column' && parts[1]) await column(parts[1]);
    else if (parts[0] === 'heroes') await heroes(parts[1]);
    else if (parts[0] === 'community') await community();
    else if (parts[0] === 'search') await search();
    else notFound();
  } catch (e) {
    console.error(e);
    render(`<h1>The archive did not load</h1><p>Please try again in a minute.</p>`);
  }
}
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-filter],[data-search]'); if (!f) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f).entries());
  go(f.dataset.filter || '/search', data);
});
document.getElementById('support-link').href = C.supportUrl;
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img.tagName !== 'IMG') return;
  const box = document.createElement('div');
  box.className = 'noimg missing';
  if (!img.closest('.chapter-list')) box.textContent = 'Photo not recovered yet';
  img.closest('a') ? img.closest('a').replaceWith(box) : img.replaceWith(box);
}, true);
window.addEventListener('hashchange', route);
route();
