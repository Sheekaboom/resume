// Renders the home, resume, and CV pages from the JSON files in /data.
// Edit the JSON to update content; no build step needed.

const page = document.body.dataset.page || 'home';
const main = document.getElementById('main');

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseDate(s) {
  if (!s || /present/i.test(s)) return null;
  const [y, m = 1, d = 1] = String(s).split('-').map(Number);
  return new Date(y, m - 1, d);
}
function fmtMonth(s) {
  const d = parseDate(s);
  return d ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}` : 'Present';
}
function fmtRange(start, stop) { return `${fmtMonth(start)} – ${fmtMonth(stop)}`; }
const place = (o) => [o.city, o.state].filter((v, i, a) => v && a.indexOf(v) === i).join(', ');

async function load(name) {
  const res = await fetch(`/data/${name}.json`);
  if (!res.ok) throw new Error(`Could not load ${name}.json (${res.status})`);
  return res.json();
}

const icons = {
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.6 4.77 6V21h-4v-5c0-1.2-.02-2.75-1.67-2.75-1.68 0-1.94 1.3-1.94 2.66V21h-4z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7"/></svg>',
  download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

const LINKS = {
  linkedin: 'https://www.linkedin.com/in/alec-weiss-bbb370113/',
  github: 'https://github.com/Sheekaboom',
};

/* ---------- shared pieces ---------- */
function contactList(o) {
  const site = o.website.replace(/^https?:\/\//, '');
  return `
    <ul class="contact">
      <li>${icons.pin}<span>${esc(o.address)}</span></li>
      <li>${icons.mail}<a href="mailto:${esc(o.contact.email)}">${esc(o.contact.email)}</a></li>
      <li>${icons.phone}<a href="tel:${esc(o.contact.phone.replace(/[^\d+]/g, ''))}">${esc(o.contact.phone)}</a></li>
      <li>${icons.globe}<a href="https://${esc(site.toLowerCase())}">${esc(site)}</a></li>
      <li class="screen-only">${icons.linkedin}<a href="${LINKS.linkedin}" rel="me noopener">LinkedIn</a></li>
      <li class="screen-only">${icons.github}<a href="${LINKS.github}" rel="me noopener">GitHub</a></li>
    </ul>`;
}

function headshot(size = 320, cls = '') {
  return `<picture class="${cls}">
      <source type="image/webp" srcset="/data/img/alec_headshot_320.webp 320w, /data/img/alec_headshot_640.webp 640w" sizes="${size}px">
      <img src="/data/img/alec_headshot_640.jpg" srcset="/data/img/alec_headshot_320.jpg 320w, /data/img/alec_headshot_640.jpg 640w" sizes="${size}px" width="${size}" height="${size}" alt="Photo of Alec Weiss">
    </picture>`;
}

/* ---------- home ---------- */
function renderHome({ overview, experience }) {
  const current = experience.find((e) => /present/i.test(e.stop)) || experience[0];
  main.innerHTML = `
    <section class="hero">
      ${headshot(176, 'avatar rise')}
      <div class="hero-text">
        <p class="eyebrow rise">${esc(current.position)} · ${esc(current.employer)}</p>
        <h1 class="rise">${esc(overview.name.first)} ${esc(overview.name.last)}</h1>
        <p class="lede rise-2">Electrical engineer working across embedded software, wireless communications, and high-performance simulation.</p>
        <div class="social rise-2">
          <a class="chip" href="${LINKS.linkedin}" rel="me noopener">${icons.linkedin}LinkedIn</a>
          <a class="chip" href="${LINKS.github}" rel="me noopener">${icons.github}GitHub</a>
          <a class="chip" href="mailto:${esc(overview.contact.email)}">${icons.mail}Email</a>
        </div>
      </div>
    </section>

    <section class="doc-cards rise-3" aria-label="Documents">
      <a class="doc-card" href="/resume">
        <span class="doc-icon">${icons.doc}</span>
        <span class="doc-body"><strong>Resume</strong><span>One-page summary of recent experience, education, and skills.</span></span>
        <span class="doc-arrow">${icons.arrow}</span>
      </a>
      <a class="doc-card" href="/cv">
        <span class="doc-icon">${icons.doc}</span>
        <span class="doc-body"><strong>Curriculum Vitae</strong><span>Full history including research positions and publications.</span></span>
        <span class="doc-arrow">${icons.arrow}</span>
      </a>
    </section>`;
}

/* ---------- resume / cv ---------- */
function section(title, body, cls = '') {
  const id = title.toLowerCase().replace(/\W+/g, '-');
  return `<section class="block ${cls}" aria-labelledby="h-${id}"><h2 id="h-${id}">${esc(title)}</h2>${body}</section>`;
}

function experienceList(items) {
  return `<ol class="timeline">${items.map((e) => `
    <li class="job">
      <div class="job-head">
        <h3>${esc(e.position)}</h3>
        <span class="dates">${fmtRange(e.start, e.stop)}</span>
      </div>
      <p class="org">${esc(e.employer)}${place(e) ? ` <span class="muted">· ${esc(place(e))}</span>` : ''}</p>
      ${e.comments?.length ? `<ul class="bullets">${e.comments.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      ${e.skills?.length ? `<ul class="tags">${e.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    </li>`).join('')}</ol>`;
}

function educationList(items) {
  return `<ul class="edu">${items.map((e) => `
    <li>
      <h3>${esc(e.degree_type)}${e.degree && e.degree !== 'Generic' ? `, ${esc(e.degree)}` : ''}</h3>
      <p>${esc(e.institution)}</p>
      <p class="muted small">${parseDate(e.stop) && parseDate(e.stop) > new Date() ? 'Expected ' : ''}${fmtMonth(e.stop)}${e.gpa ? ` · GPA ${Number(e.gpa).toFixed(2)}` : ''}</p>
    </li>`).join('')}</ul>`;
}

function skillsList(items) {
  return `<ul class="skills">${items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
}

/* Minimal APA-style citation (replaces the old citation-js dependency) */
function cite(p) {
  const authors = (p.author || []).map((a) => {
    const initials = String(a.given || '').split(/[\s.]+/).filter(Boolean).map((n) => n[0] + '.').join(' ');
    return `${a.family}, ${initials}`;
  });
  let authorStr = authors.length > 1 ? authors.slice(0, -1).join(', ') + ', & ' + authors.at(-1) : authors[0] || '';
  const parts = p.issued?.['date-parts']?.[0];
  const year = parts ? parts[0] : 'n.d.';
  const venue = p['container-title'] || p.journalAbbreviation || p.event || (p.type === 'thesis' ? `Master's thesis, ${p.publisher}` : '');
  const url = p.DOI ? `https://doi.org/${p.DOI}` : p.URL;
  const pages = p.page && /-|–/.test(p.page) ? `, pp. ${p.page.replace('-', '–')}` : '';
  const isMe = (s) => s.replace(/^(Weiss, A\.(?: J\.)?)/, '<strong>$1</strong>');
  return `${isMe(esc(authorStr))} (${esc(year)}). <span class="pub-title">${esc(p.title)}</span>.${venue ? ` <em>${esc(venue)}</em>${esc(pages)}.` : ''}${url ? ` <a href="${esc(url)}" rel="noopener">${esc(p.DOI ? 'doi:' + p.DOI : 'link')}</a>` : ''}`;
}

function publicationList(items) {
  const year = (p) => p.issued?.['date-parts']?.[0]?.[0] ?? 0;
  const sorted = [...items].sort((a, b) => year(b) - year(a));
  return `<ol class="pubs">${sorted.map((p) => `<li>${cite(p)}</li>`).join('')}</ol>`;
}

function renderDoc({ overview, education, experience, skills, publications }, isCV) {
  const edu = [...education].reverse().filter((e) => isCV || !/high school/i.test(e.degree_type));
  const exp = isCV ? experience : experience.slice(0, 4);
  const current = experience.find((e) => /present/i.test(e.stop)) || experience[0];

  main.innerHTML = `
    <div class="toolbar">
      <span class="muted small">${isCV ? 'Curriculum Vitae' : 'Resume'}</span>
      <div class="toolbar-actions">
        <button type="button" class="btn ghost" id="save-text">${icons.download}<span>Text</span></button>
        <button type="button" class="btn" id="print">${icons.print}<span>Print / PDF</span></button>
      </div>
    </div>

    <article class="paper">
      <header class="doc-header">
        ${headshot(96, 'avatar small screen-only')}
        <div>
          <h1>${esc(overview.name.first)} ${esc(overview.name.last)}</h1>
          <p class="role">${esc(current.position)}</p>
        </div>
        ${contactList(overview)}
      </header>

      ${section(isCV ? 'Research interests' : 'Summary', `<p class="summary">${esc(overview.objective)}</p>`, 'full')}

      <div class="doc-grid">
        <div class="doc-main">
          ${section('Experience', experienceList(exp))}
        </div>
        <aside class="doc-side">
          ${section('Education', educationList(edu))}
          ${section('Skills', skillsList(skills))}
        </aside>
      </div>

      ${isCV ? section('Publications', publicationList(publications), 'full') : ''}
    </article>`;

  document.getElementById('print').addEventListener('click', () => window.print());
  document.getElementById('save-text').addEventListener('click', () => {
    const text = asText({ overview, edu, exp, skills, publications: isCV ? publications : null, current });
    const a = Object.assign(document.createElement('a'), {
      href: 'data:text/plain;charset=utf-8,' + encodeURIComponent(text),
      download: isCV ? 'weiss_cv.txt' : 'weiss_resume.txt',
    });
    a.click();
  });
}

/* Plain-text version (kept from the original site) */
function asText({ overview, edu, exp, skills, publications, current }) {
  const head = (t) => `\n${t.toUpperCase()}\n${'='.repeat(t.length)}\n`;
  const strip = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
  let out = `${overview.name.first} ${overview.name.last}\n${current.position}\n${overview.address} | ${overview.contact.email} | ${overview.contact.phone} | ${overview.website}\n`;
  out += head('Summary') + overview.objective + '\n';
  out += head('Experience') + exp.map((e) =>
    `${e.position}, ${e.employer} (${fmtRange(e.start, e.stop)})\n` + (e.comments || []).map((c) => `  - ${c}`).join('\n')).join('\n\n') + '\n';
  out += head('Education') + edu.map((e) => `${e.degree_type}${e.degree !== 'Generic' ? ', ' + e.degree : ''} - ${e.institution} (${fmtMonth(e.stop)})`).join('\n') + '\n';
  out += head('Skills') + skills.map((s) => `  - ${s}`).join('\n') + '\n';
  if (publications) out += head('Publications') + publications.map((p, i) => `[${i + 1}] ${strip(cite(p))}`).join('\n') + '\n';
  return out;
}

/* ---------- theme toggle ---------- */
function initTheme() {
  const root = document.documentElement;
  const sysDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.querySelector('.theme-toggle')?.addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : sysDark();
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });
}

function markNav() {
  const path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  document.querySelectorAll('.topbar nav a').forEach((a) => {
    if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page');
  });
}

/* ---------- boot ---------- */
(async function init() {
  initTheme();
  markNav();
  document.getElementById('year').textContent = new Date().getFullYear();
  try {
    const [overview, education, experience, skills, publications] = await Promise.all(
      ['overview', 'education', 'experience', 'skills', 'publications'].map(load));
    const data = { overview, education, experience, skills, publications };
    if (page === 'home') renderHome(data);
    else renderDoc(data, page === 'cv');
  } catch (err) {
    console.error(err);
    main.innerHTML = `<p class="notice">Sorry, the resume couldn't be loaded. Please refresh, or email <a href="mailto:aweiss7791@gmail.com">aweiss7791@gmail.com</a>.</p>`;
  }
})();
