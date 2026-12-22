/* ==========================================================================
   site-shell.mjs — the frame every generated page sits in

   Generated pages (the lesson pages under /lessons/ and /app/lessons/, and
   the articles under /writing/) used to carry their own copy of the nav and
   footer. It had drifted from the hand-written pages — no mobile menu, no
   premium.js, so the burger did nothing and every `.reveal` element stayed
   invisible. They all take their frame from here now.

   The hand-written pages use the same menu and footer: scripts/sync-shell.mjs
   writes siteNav() and siteFooter() between their <!-- shell:… --> markers.
   So a menu or footer change is one edit here, then
       node scripts/sync-shell.mjs

   `depth` is how many folders below the site root the page lives
   (writing/ and lessons/ are 1, app/lessons/ is 2).
   ========================================================================== */

export const SITE_URL = 'https://www.yasassri.me';

export const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* The pill's own links on inner pages, then the full menu behind the button.
   [href from the site root, label, key]; `key` marks the page you are on. */
const NAV = [
  ['research.html', 'Research', 'research'],
  ['teaching.html', 'Teaching', 'teaching'],
  ['lessons.html', 'Lessons', 'lessons'],
  ['speaking.html', 'Speaking', 'speaking'],
  ['about.html', 'About', 'about'],
];

const MENU = [
  ['index.html', 'Home', 'home'],
  ['teaching.html', 'Teaching', 'teaching'],
  ['lessons.html', 'Free lessons', 'lessons'],
  ['students.html', 'Students', 'students'],
  ['research.html', 'Research', 'research'],
  ['speaking.html', 'Speaking', 'speaking'],
  ['workshops.html', 'Workshops', 'workshops'],
  ['case-studies.html', 'Case studies', 'case-studies'],
  ['products.html', 'Products', 'products'],
  ['news.html', 'News', 'news'],
  ['blogs.html', 'Writing', 'writing'],
  ['about.html', 'About', 'about'],
  ['app/#/', 'Platform <em class="isl-new">New</em>', 'platform'],
  ['cv/', 'CV', 'cv'],
  ['contact.html', 'Contact', 'contact'],
];

/* The platform app has its own places to go. app.js marks the current one by
   data-nav, and swaps "Sign in" for your name once you are signed in. */
const APP_NAV = [
  ['#/', 'Platform', 'hub'],
  ['#/book', 'Book', 'book'],
  ['#/consult', 'Consult', 'consult'],
  ['#/invite', 'Invite me', 'invite'],
  ['#/blog', 'Blog', 'blog'],
  ['#/lessons', 'Lessons', 'lessons'],
  ['#/forum', 'Forum', 'forum'],
  ['#/account', 'Sign In', 'account', 'navAccount'],
];
const APP_MENU = [
  ['../index.html', 'Main site'],
  ['#/', 'Platform home', 'hub'],
  ['#/book', 'The book', 'book'],
  ['#/consult', 'Consultations', 'consult'],
  ['#/invite', 'Invite me to speak', 'invite'],
  ['#/blog', 'Blog', 'blog'],
  ['#/lessons', 'Lessons', 'lessons'],
  ['#/newsletter', 'Newsletter', 'newsletter'],
  ['#/forum', 'Forum', 'forum'],
  ['#/account', 'Sign In', 'account', 'navAccountMobile'],
];

const HOME_NAV = [
  ['#roles', 'Roles'],
  ['#services', 'Services'],
  ['research.html', 'Research'],
  ['lessons.html', 'Lessons'],
  ['speaking.html', 'Speaking'],
];

/* The menu: a dark pill that shrinks to the section you're reading and opens
   into every page. The orange line round it fills as you scroll. Driven by
   assets/js/island.js; without JS it is simply the nav. */
export function siteNav({ depth = 0, active = '', kind = 'page', cta } = {}) {
  const up = '../'.repeat(depth);
  const app = kind === 'app', home = kind === 'home';
  const url = (href) => (/^(#|https?:|\.\.\/)/.test(href) ? href : up + href);
  const cur = (key) => (key && key === active ? ' aria-current="page"' : '');
  const data = (key, id) => (app && key ? ` data-nav="${key}"${id ? ` id="${id}"` : ''}` : '');
  const top = home ? '#top' : `${up}index.html`;
  const [ctaHref, ctaText, arrow = '→'] = cta || (app ? ['#/consult', 'Book a consultation'] : ['work-with-me.html', 'Work with me']);
  const ctaA = `<a class="isl-cta" href="${url(ctaHref)}">${ctaText} <span aria-hidden="true">${arrow}</span></a>`;
  const links = app ? APP_NAV : home ? HOME_NAV : NAV;
  const menu = app ? APP_MENU : MENU;
  return `<div class="isl-dock">
  <div class="isl" data-isl data-isl-round${home ? ' data-isl-intro' : ''} data-state="nav">
    <svg class="isl-ring" data-isl-ring aria-hidden="true" focusable="false" width="0" height="0">
      <path data-isl-ring-track fill="none"/>
      <path data-isl-ring-fill fill="none" stroke-linecap="round"/>
    </svg>
    <a class="isl-me" href="${top}" aria-label="Dr. Yasas Sri Wickramasinghe, ${home ? 'back to top' : 'home page'}">
      <img src="${up}assets/images/home/island-avatar.webp" alt="" width="128" height="128"/>
      <i class="isl-live" aria-hidden="true"></i>
    </a>
    <div class="isl-stage">
${home ? `      <div class="isl-panel isl-p-intro" data-panel="intro" aria-hidden="true">
        <b>Āyubōwan, kia ora.</b><span>Thanks for stopping by.</span>
      </div>
` : ''}      <nav class="isl-panel isl-p-nav is-on" data-panel="nav" aria-label="Main">
        <a class="isl-name" href="${top}">Yasas Sri</a>
        <span class="isl-links${app ? ' isl-links--many' : ''}">
${links.map(([href, label, key, id]) => `          <a href="${url(href)}"${cur(key)}${data(key, id)}>${label}</a>`).join('\n')}
        </span>
        <button class="isl-more" type="button" data-isl-open aria-expanded="false" aria-controls="isl-menu">
          <span class="isl-more-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="isl-more-t">Menu</span>
        </button>
        ${ctaA}
      </nav>
      <button class="isl-panel isl-p-read" data-panel="read" type="button" data-isl-expand aria-hidden="true" tabindex="-1">
        <small>Now reading</small><b data-isl-section>Welcome</b><span class="isl-pct" data-isl-pct>0%</span>
      </button>
      <div class="isl-panel isl-p-menu" data-panel="menu" id="isl-menu" aria-hidden="true">
        <div class="isl-menu-head">
          <span><small>Menu</small><b>Dr. Yasas Sri Wickramasinghe</b></span>
          <button class="isl-close" type="button" data-isl-close aria-label="Close menu">×</button>
        </div>
        <ul class="isl-menu-grid">
${menu.map(([href, label, key, id]) => `          <li><a href="${home && key === 'home' ? '#top' : url(href)}"${cur(key)}${data(key, id)}>${label}</a></li>`).join('\n')}
        </ul>
        <div class="isl-menu-foot">
          ${ctaA}
          <a class="isl-ghost" href="https://ictcampus.lk" target="_blank" rel="noopener">ICT Campus ↗</a>
        </div>
      </div>
    </div>
  </div>
</div>`;
}

const FOOT = [
  ['Work with me', [
    ['work-with-me.html', 'Consulting'],
    ['speaking.html', 'Speaking'],
    ['workshops.html', 'Workshops'],
    ['case-studies.html', 'Case studies'],
    ['media.html', 'Media'],
    ['app/#/consult', 'Book a free consultation'],
  ]],
  ['Explore', [
    ['about.html', 'About'],
    ['research.html', 'Research'],
    ['teaching.html', 'Teaching'],
    ['lessons.html', 'Free lessons'],
    ['students.html', 'Students'],
    ['products.html', 'Products'],
    ['news.html', 'News and events'],
    ['blogs.html', 'Writing'],
    ['contact.html', 'Contact'],
  ]],
  ['Connect', [
    ['https://www.linkedin.com/in/yasassri', 'LinkedIn'],
    ['https://scholar.google.com/citations?user=sIFk7asAAAAJ', 'Google Scholar'],
    ['https://www.instagram.com/yasassri.me', 'Instagram'],
    ['https://twitter.com/sri_yasas', 'Twitter / X'],
    ['https://yasassri.medium.com', 'Medium'],
    ['https://github.com/ureshan2011', 'GitHub'],
    ['app/#/newsletter', 'Newsletter'],
    ['app/#/forum', 'Community forum'],
  ]],
  ['Resources', [
    ['https://ictcampus.lk', 'ICT Campus, founder'],
    ['https://ictcampus.lk/campus-ready', 'Campus Ready'],
    ['playbook.html', 'AR Design Playbook (free)'],
    ['ar.html', 'Try AR on your phone'],
    ['app/#/book', 'The Collaboration Reflex (book)'],
    ['cv/', 'Curriculum Vitae'],
    ['research.html#publications', 'Publications'],
    ['https://readclub.me', 'ReadClub.me'],
  ]],
];

/* `lead` is HTML placed above the link columns (the newsletter form on the
   home page); `connect` adds page-specific links to the Connect column. */
export function siteFooter({ depth = 0, lead = '', connect = [] } = {}) {
  const up = '../'.repeat(depth);
  const link = ([href, label]) =>
    /^https?:/.test(href)
      ? `      <a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`
      : `      <a href="${/^mailto:/.test(href) ? href : up + href}">${label}</a>`;
  return `<footer class="foot">
${lead}  <nav class="foot-cols" aria-label="Footer">
${FOOT.map(([title, links]) => `    <div>
      <h3>${title}</h3>
${(title === 'Connect' ? [...links, ...connect] : links).map(link).join('\n')}
    </div>`).join('\n')}
  </nav>
  <p class="foot-end"><span>© <span class="year">2026</span> Yasas Sri Wickramasinghe. All rights reserved.</span><span>Ōtautahi Christchurch, 43.53° S, 172.63° E</span></p>
</footer>`;
}

/* The stylesheets every page starts and ends with. Page-specific ones go
   between them, so site.css can bring them all into the same design. */
export const headStart = (up) => `<link rel="preload" href="${up}assets/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin=""/>
<link href="${up}assets/css/shell.css" rel="stylesheet"/>`;
export const headEnd = (up) => `<link href="${up}assets/css/site.css" rel="stylesheet"/>`;

export function breadcrumbLd(pairs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: pairs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
}

/* Visible breadcrumb; the last item is the current page. */
export function crumbs(depth, pairs) {
  const up = '../'.repeat(depth);
  return `<nav class="lp-crumbs" aria-label="Breadcrumb">${pairs
    .map(([name, href], i) =>
      i === pairs.length - 1
        ? `<span aria-current="page">${esc(name)}</span>`
        : `<a href="${href.startsWith('http') ? esc(href) : up + esc(href)}">${esc(name)}</a><span aria-hidden="true">/</span>`,
    )
    .join('')}</nav>`;
}

export function pageShell({
  depth,
  title,
  description,
  canonical,
  ogImage = `${SITE_URL}/assets/images/og-card.png`,
  ogType = 'article',
  jsonLd = [],
  active = 'teaching',
  body,
  bodyClass = 'lp-page',
  head = '',
  foot = '',
}) {
  const up = '../'.repeat(depth);
  const ld = jsonLd
    .filter(Boolean)
    .map((o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n</script>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>${esc(title)}</title>
<meta name="author" content="Yasas Sri Wickramasinghe"/>
<meta name="description" content="${esc(description)}"/>
<link rel="icon" href="${up}assets/images/icons/favicon.png"/>
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>
<meta name="theme-color" content="#121110"/>
<link rel="canonical" href="${esc(canonical)}"/>
<link rel="alternate" type="application/rss+xml" href="${SITE_URL}/feed.xml"/>
<meta property="og:type" content="${ogType}"/>
<meta property="og:site_name" content="Dr. Yasas Sri Wickramasinghe"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(description)}"/>
<meta property="og:url" content="${esc(canonical)}"/>
<meta property="og:image" content="${esc(ogImage)}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:site" content="@sri_yasas"/>
${ld}
${headStart(up)}
<link href="${up}assets/css/redesign.css" rel="stylesheet"/>
<link href="${up}assets/css/lesson-page.css" rel="stylesheet"/>
${head}${headEnd(up)}
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-N2BH0F6SNE"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-N2BH0F6SNE');
</script>
</head>
<body class="${bodyClass}">

<!-- shell:nav${active ? ` active=${active}` : ''} -->
${siteNav({ depth, active })}
<!-- /shell:nav -->

<main>
${body}
</main>

<!-- shell:foot -->
${siteFooter({ depth })}
<!-- /shell:foot -->

<script src="${up}assets/js/premium.js"></script>
<script src="${up}assets/js/island.js"></script>
<script src="${up}assets/js/hunt.js" defer></script>
${foot}</body>
</html>
`;
}
