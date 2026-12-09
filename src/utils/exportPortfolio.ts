import JSZip from 'jszip';
import { PortfolioRecord } from '../types/portfolio';

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'portiva-portfolio';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function resolveImageToDataUrlOrKeep(src: string): Promise<string> {
  if (!src) return '';
  if (src.startsWith('data:')) return src;
  try {
    const res = await fetch(src);
    if (!res.ok) return src;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : src);
      reader.onerror = () => resolve(src);
      reader.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

function buildPortfolioStyles(portfolio: PortfolioRecord): string {
  const { customization, template, language } = portfolio;
  const isDark = customization.themeMode === 'dark';
  const bg = isDark ? '#111214' : '#FAF8F4';
  const surface = isDark ? '#191B1F' : '#FFFFFF';
  const border = isDark ? '#2C3037' : '#E2DFD7';
  const text = isDark ? '#F5F3EE' : '#141518';
  const muted = isDark ? '#A3A6AE' : '#4B5058';

  const fontStack =
    language === 'ar' || customization.fontPreset === 'arabic-modern'
      ? "'IBM Plex Sans Arabic', 'Plus Jakarta Sans', sans-serif"
      : customization.fontPreset === 'editorial'
      ? "'Playfair Display', Georgia, serif"
      : "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif";

  const bodyFont =
    language === 'ar'
      ? "'IBM Plex Sans Arabic', 'Plus Jakarta Sans', sans-serif"
      : "'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif";

  const padY =
    customization.density === 'compact'
      ? '40px'
      : customization.density === 'spacious'
      ? '88px'
      : '64px';

  const gridCols = customization.projectColumns;

  return `
:root {
  --accent: ${customization.accentColor};
  --secondary: ${customization.secondaryColor};
  --bg: ${bg};
  --surface: ${surface};
  --border: ${border};
  --text: ${text};
  --muted: ${muted};
  --font-display: ${fontStack};
  --font-body: ${bodyFont};
  --font-mono: 'JetBrains Mono', monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
.container {
  max-width: ${template === 'minimal' ? '920px' : '1120px'};
  margin: 0 auto;
  padding: 0 24px;
}
.topbar {
  border-bottom: 1px solid var(--border);
  padding: 20px 0;
}
.topbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.brand {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text);
  text-decoration: none;
}
.nav {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}
.nav a {
  color: var(--muted);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}
.nav a:hover { color: var(--text); }
.hero {
  padding: ${padY} 0;
  border-bottom: 1px solid var(--border);
}
.hero-grid {
  display: grid;
  grid-template-columns: ${
    customization.heroAlignment === 'split' && customization.showAvatar
      ? 'minmax(0, 1.4fr) minmax(0, 0.8fr)'
      : '1fr'
  };
  gap: 40px;
  align-items: center;
  text-align: ${customization.heroAlignment === 'centered' ? 'center' : 'start'};
}
.kicker {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--accent);
  margin-bottom: 12px;
}
.hero h1 {
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 4vw, 3.35rem);
  line-height: 1.12;
  margin: 0 0 16px;
  letter-spacing: -0.02em;
}
.hero p.tagline {
  font-size: 1.125rem;
  color: var(--muted);
  max-width: 62ch;
  margin: ${customization.heroAlignment === 'centered' ? '0 auto 24px' : '0 0 24px'};
}
.meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 0.875rem;
  color: var(--muted);
  justify-content: ${customization.heroAlignment === 'centered' ? 'center' : 'flex-start'};
  margin-bottom: 24px;
}
.cta-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: ${customization.heroAlignment === 'centered' ? 'center' : 'flex-start'};
}
.btn-primary {
  display: inline-block;
  background: var(--accent);
  color: #ffffff;
  text-decoration: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
}
.btn-secondary {
  display: inline-block;
  border: 1px solid var(--border);
  color: var(--text);
  text-decoration: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
}
.avatar {
  width: 100%;
  max-width: 300px;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: ${template === 'developer' ? '12px' : '16px'};
  border: 1px solid var(--border);
  margin: ${customization.heroAlignment === 'centered' ? '0 auto' : '0'};
}
.section {
  padding: ${padY} 0;
  border-bottom: 1px solid var(--border);
}
.section-title {
  font-family: var(--font-display);
  font-size: 1.5rem;
  margin: 0 0 24px;
  letter-spacing: -0.015em;
}
.projects-grid {
  display: grid;
  grid-template-columns: repeat(${gridCols}, minmax(0, 1fr));
  gap: 24px;
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.card-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-bottom: 1px solid var(--border);
}
.card-body { padding: 20px; }
.card-meta { font-size: 0.8rem; color: var(--muted); margin-bottom: 8px; }
.card h3 { margin: 0 0 8px; font-size: 1.15rem; font-family: var(--font-display); }
.card p { margin: 0 0 12px; color: var(--muted); font-size: 0.95rem; }
.card-impact { font-size: 0.88rem; font-weight: 600; color: var(--accent); margin-bottom: 12px; }
.card-links { display: flex; gap: 16px; font-size: 0.85rem; }
.card-links a { color: var(--accent); text-decoration: none; font-weight: 600; }
.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
.skill-box {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px;
}
.skill-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.92rem;
  font-weight: 600;
  margin-bottom: 8px;
}
.skill-bar {
  height: 6px;
  background: var(--border);
  border-radius: 999px;
  overflow: hidden;
}
.skill-fill {
  height: 100%;
  background: var(--accent);
}
.list-stack { display: flex; flex-direction: column; gap: 20px; }
.row-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px;
}
.row-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
.row-title { font-weight: 700; font-size: 1.05rem; }
.row-period { font-family: var(--font-mono); font-size: 0.85rem; color: var(--muted); }
.row-sub { color: var(--accent); font-size: 0.92rem; font-weight: 600; margin-bottom: 8px; }
.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.contact-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px;
  text-decoration: none;
  color: var(--text);
}
.contact-label { font-size: 0.78rem; color: var(--muted); display: block; margin-bottom: 4px; }
.contact-val { font-weight: 600; font-size: 0.95rem; word-break: break-word; }
.footer {
  padding: 32px 0;
  font-size: 0.85rem;
  color: var(--muted);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
@media (max-width: 820px) {
  .hero-grid, .projects-grid { grid-template-columns: 1fr; }
}
@media print {
  @page { size: A4; margin: 12mm; }
  body { background: #ffffff; color: #141518; }
  .card, .row-item, .skill-box, .contact-item { break-inside: avoid; }
}
`.trim();
}

function buildSectionLabels(lang: 'en' | 'ar') {
  return lang === 'ar'
    ? {
        about: 'نبذة عني',
        projects: 'أبرز المشاريع',
        skills: 'المهارات والتقنيات',
        experience: 'الخبرة العملية',
        education: 'التعليم والمؤهلات',
        contact: 'معلومات التواصل',
        live: 'معاينة حية',
        code: 'الشيفرة المصدرية',
        resume: 'السيرة الذاتية',
        email: 'البريد الإلكتروني',
        phone: 'الهاتف',
        website: 'الموقع',
      }
    : {
        about: 'About',
        projects: 'Selected Projects',
        skills: 'Capabilities & Skills',
        experience: 'Experience',
        education: 'Education',
        contact: 'Contact',
        live: 'Live Site',
        code: 'Source Code',
        resume: 'Resume / CV',
        email: 'Email',
        phone: 'Phone',
        website: 'Website',
      };
}

function renderHtmlBody(
  portfolio: PortfolioRecord,
  imageResolver: (src: string) => string
): string {
  const { personal, projects, skills, experience, education, contact, customization, language } =
    portfolio;
  const labels = buildSectionLabels(language);

  const visibleSections = customization.sectionOrder.filter(
    (sec) => customization.visibleSections[sec]
  );

  const navLinks = visibleSections
    .map((sec) => `<a href="#sec-${sec}">${escapeHtml(labels[sec])}</a>`)
    .join('');

  const avatarSrc = customization.showAvatar ? imageResolver(personal.avatarUrl) : '';

  const sectionHtmlMap: Record<string, string> = {
    about: `
      <section id="sec-about" class="section">
        <h2 class="section-title">${escapeHtml(labels.about)}</h2>
        <p style="max-width: 72ch; font-size: 1.05rem; color: var(--muted);">${escapeHtml(personal.bio)}</p>
      </section>
    `,
    projects: `
      <section id="sec-projects" class="section">
        <h2 class="section-title">${escapeHtml(labels.projects)}</h2>
        <div class="projects-grid">
          ${projects
            .map((pr) => {
              const img = imageResolver(pr.imageUrl);
              return `
                <article class="card">
                  ${img ? `<img class="card-img" src="${escapeHtml(img)}" alt="${escapeHtml(pr.title)}" />` : ''}
                  <div class="card-body">
                    <div class="card-meta">${escapeHtml(pr.category)} · ${escapeHtml(pr.year)}${
                pr.tags.length ? ` · ${escapeHtml(pr.tags.join(' / '))}` : ''
              }</div>
                    <h3>${escapeHtml(pr.title)}</h3>
                    <p>${escapeHtml(pr.summary)}</p>
                    ${pr.impact ? `<div class="card-impact">${escapeHtml(pr.impact)}</div>` : ''}
                    <div class="card-links">
                      ${pr.liveUrl ? `<a href="${escapeHtml(pr.liveUrl)}" target="_blank" rel="noreferrer">${escapeHtml(labels.live)}</a>` : ''}
                      ${pr.repoUrl ? `<a href="${escapeHtml(pr.repoUrl)}" target="_blank" rel="noreferrer">${escapeHtml(labels.code)}</a>` : ''}
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `,
    skills: `
      <section id="sec-skills" class="section">
        <h2 class="section-title">${escapeHtml(labels.skills)}</h2>
        <div class="skills-grid">
          ${skills
            .map(
              (sk) => `
                <div class="skill-box">
                  <div class="skill-head">
                    <span>${escapeHtml(sk.name)}</span>
                    <span style="font-family: var(--font-mono); color: var(--muted);">${sk.level}%</span>
                  </div>
                  <div style="font-size: 0.78rem; color: var(--muted); margin-bottom: 8px;">${escapeHtml(sk.category)}</div>
                  <div class="skill-bar"><div class="skill-fill" style="width: ${Math.max(0, Math.min(100, sk.level))}%"></div></div>
                </div>
              `
            )
            .join('')}
        </div>
      </section>
    `,
    experience: `
      <section id="sec-experience" class="section">
        <h2 class="section-title">${escapeHtml(labels.experience)}</h2>
        <div class="list-stack">
          ${experience
            .map(
              (ex) => `
                <div class="row-item">
                  <div class="row-top">
                    <div class="row-title">${escapeHtml(ex.role)}</div>
                    <div class="row-period">${escapeHtml(ex.period)}</div>
                  </div>
                  <div class="row-sub">${escapeHtml(ex.company)}${ex.location ? ` · ${escapeHtml(ex.location)}` : ''}</div>
                  <p style="margin:0; color: var(--muted); font-size: 0.95rem;">${escapeHtml(ex.description)}</p>
                </div>
              `
            )
            .join('')}
        </div>
      </section>
    `,
    education: `
      <section id="sec-education" class="section">
        <h2 class="section-title">${escapeHtml(labels.education)}</h2>
        <div class="list-stack">
          ${education
            .map(
              (ed) => `
                <div class="row-item">
                  <div class="row-top">
                    <div class="row-title">${escapeHtml(ed.degree)}</div>
                    <div class="row-period">${escapeHtml(ed.period)}</div>
                  </div>
                  <div class="row-sub">${escapeHtml(ed.institution)}</div>
                  <p style="margin:0; color: var(--muted); font-size: 0.95rem;">${escapeHtml(ed.details)}</p>
                </div>
              `
            )
            .join('')}
        </div>
      </section>
    `,
    contact: `
      <section id="sec-contact" class="section" style="border-bottom: none;">
        <h2 class="section-title">${escapeHtml(labels.contact)}</h2>
        <div class="contact-grid">
          ${
            contact.email
              ? `<a class="contact-item" href="mailto:${escapeHtml(contact.email)}"><span class="contact-label">${escapeHtml(labels.email)}</span><span class="contact-val">${escapeHtml(contact.email)}</span></a>`
              : ''
          }
          ${
            contact.phone
              ? `<a class="contact-item" href="tel:${escapeHtml(contact.phone)}"><span class="contact-label">${escapeHtml(labels.phone)}</span><span class="contact-val">${escapeHtml(contact.phone)}</span></a>`
              : ''
          }
          ${
            contact.website
              ? `<a class="contact-item" href="${escapeHtml(contact.website)}" target="_blank" rel="noreferrer"><span class="contact-label">${escapeHtml(labels.website)}</span><span class="contact-val">${escapeHtml(contact.website)}</span></a>`
              : ''
          }
          ${
            contact.github
              ? `<a class="contact-item" href="${escapeHtml(contact.github)}" target="_blank" rel="noreferrer"><span class="contact-label">GitHub</span><span class="contact-val">${escapeHtml(contact.github)}</span></a>`
              : ''
          }
          ${
            contact.linkedin
              ? `<a class="contact-item" href="${escapeHtml(contact.linkedin)}" target="_blank" rel="noreferrer"><span class="contact-label">LinkedIn</span><span class="contact-val">${escapeHtml(contact.linkedin)}</span></a>`
              : ''
          }
        </div>
      </section>
    `,
  };

  return `
    <header class="topbar">
      <div class="container topbar-inner">
        <a class="brand" href="#">${escapeHtml(personal.fullName)}</a>
        <nav class="nav">${navLinks}</nav>
      </div>
    </header>
    <main class="container">
      <section class="hero">
        <div class="hero-grid">
          <div>
            <div class="kicker">${escapeHtml(personal.role)}</div>
            <h1>${escapeHtml(personal.fullName)}</h1>
            <p class="tagline">${escapeHtml(personal.tagline)}</p>
            <div class="meta-line">
              ${personal.location ? `<span>${escapeHtml(personal.location)}</span>` : ''}
              ${personal.location && personal.availability ? '<span>·</span>' : ''}
              ${personal.availability ? `<span>${escapeHtml(personal.availability)}</span>` : ''}
            </div>
            <div class="cta-row">
              ${contact.email ? `<a class="btn-primary" href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.ctaLabel || labels.contact)}</a>` : ''}
              ${personal.resumeUrl ? `<a class="btn-secondary" href="${escapeHtml(personal.resumeUrl)}" target="_blank" rel="noreferrer">${escapeHtml(labels.resume)}</a>` : ''}
            </div>
          </div>
          ${avatarSrc ? `<div><img class="avatar" src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(personal.fullName)}" /></div>` : ''}
        </div>
      </section>
      ${visibleSections.map((sec) => sectionHtmlMap[sec] || '').join('')}
      <footer class="footer">
        <span>${escapeHtml(personal.fullName)} · ${new Date().getFullYear()}</span>
        <span>${escapeHtml(personal.location)}</span>
      </footer>
    </main>
  `;
}

export async function exportPortfolioAsHtml(portfolio: PortfolioRecord): Promise<void> {
  const embeddedAvatar = await resolveImageToDataUrlOrKeep(portfolio.personal.avatarUrl);
  const embeddedProjects = await Promise.all(
    portfolio.projects.map(async (p) => ({
      ...p,
      imageUrl: await resolveImageToDataUrlOrKeep(p.imageUrl),
    }))
  );

  const hydrated: PortfolioRecord = {
    ...portfolio,
    personal: { ...portfolio.personal, avatarUrl: embeddedAvatar },
    projects: embeddedProjects,
  };

  const css = buildPortfolioStyles(hydrated);
  const body = renderHtmlBody(hydrated, (src) => src);
  const doc = `<!doctype html>
<html lang="${hydrated.language}" dir="${hydrated.language === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(hydrated.personal.fullName)} — ${escapeHtml(hydrated.personal.role)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>${css}</style>
</head>
<body>
${body}
</body>
</html>`;

  triggerDownload(
    new Blob([doc], { type: 'text/html;charset=utf-8' }),
    `${slugify(portfolio.title)}.html`
  );
}

export async function exportPortfolioAsZip(portfolio: PortfolioRecord): Promise<void> {
  const zip = new JSZip();
  const assetsFolder = zip.folder('assets');
  const assetMap = new Map<string, string>();
  let assetIndex = 1;

  const extractAsset = async (src: string, prefix: string): Promise<string> => {
    if (!src) return '';
    if (assetMap.has(src)) return assetMap.get(src)!;
    const dataUrl = await resolveImageToDataUrlOrKeep(src);
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
    if (match && assetsFolder) {
      const ext = match[1].split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
      const fileName = `${prefix}-${assetIndex++}.${ext}`;
      assetsFolder.file(fileName, match[2], { base64: true });
      const rel = `./assets/${fileName}`;
      assetMap.set(src, rel);
      return rel;
    }
    return src;
  };

  const avatarRel = await extractAsset(portfolio.personal.avatarUrl, 'avatar');
  const projectsRel = await Promise.all(
    portfolio.projects.map(async (p, idx) => ({
      ...p,
      imageUrl: await extractAsset(p.imageUrl, `project-${idx + 1}`),
    }))
  );

  const hydrated: PortfolioRecord = {
    ...portfolio,
    personal: { ...portfolio.personal, avatarUrl: avatarRel },
    projects: projectsRel,
  };

  const css = buildPortfolioStyles(hydrated);
  const body = renderHtmlBody(hydrated, (src) => src);
  const indexHtml = `<!doctype html>
<html lang="${hydrated.language}" dir="${hydrated.language === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(hydrated.personal.fullName)} — ${escapeHtml(hydrated.personal.role)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
${body}
</body>
</html>`;

  const readme = `# ${portfolio.personal.fullName} — Portfolio

Generated with Portiva Editorial Studio.

## Included Files
- \`index.html\` — Semantic responsive HTML5 entry point (${portfolio.language.toUpperCase()} / ${
    portfolio.language === 'ar' ? 'RTL' : 'LTR'
  })
- \`styles.css\` — Standalone CSS design system
- \`assets/\` — Extracted media files
- \`portfolio.json\` — Portable Portiva data archive

## Deploy
Upload this folder to GitHub Pages, Netlify Drop, Vercel, or any static web host.
`;

  zip.file('index.html', indexHtml);
  zip.file('styles.css', css);
  zip.file('portfolio.json', JSON.stringify(portfolio, null, 2));
  zip.file('README.md', readme);

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${slugify(portfolio.title)}-site.zip`);
}

export function exportPortfolioAsJson(portfolio: PortfolioRecord): void {
  const payload = JSON.stringify(portfolio, null, 2);
  triggerDownload(
    new Blob([payload], { type: 'application/json;charset=utf-8' }),
    `${slugify(portfolio.title)}.json`
  );
}

export function exportPortfolioAsPdf(): void {
  window.print();
}
