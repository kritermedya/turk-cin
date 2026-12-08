import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { config, seed, kinds } from './content.mjs';
import { camptonFiles, e, publicStyles, render } from './views.mjs';

const output = new URL('./dist/', import.meta.url);
const origin = new URL(process.env.SITE_URL || 'https://turk-cin.vercel.app').origin;
const items = seed.map((item, index) => ({ status: 'published', ...item, id: index + 1 }))
  .filter(item => item.status === 'published' && item.kind !== 'kategoriler');
const detailPath = ({ kind, slug }) => kind === 'sayfa' ? '/' + slug : '/' + kind + '/' + slug;
const archives = Object.keys(kinds).filter(kind => !['sayfa', 'kategoriler'].includes(kind));
const paths = new Set(['/', '/iletisim', ...archives.map(kind => '/' + kind), ...items.map(detailPath)]);
const settings = { ...config, sitemap:true, footer: config.footer.filter(([path]) => paths.has(path)) };
const sitemap = [];

function write(name, content) {
  const target = new URL(name, output);
  mkdirSync(new URL('./', target), { recursive: true });
  writeFileSync(target, content);
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const name of ['opening.css', 'site.js', 'dostluk.webp', 'vakif-ornaments.svg', 'vakif-flags.svg', 'vakif-logo.png', 'vakif-galeri.jpg', 'vakif-ziyaret-cin.jpg', 'vakif-ziyaret-pekin.jpg', 'vakif-pekin-temaslari.jpg', ...camptonFiles]) {
  cpSync(new URL(name, import.meta.url), new URL(name, output));
}

write('site.css', publicStyles());

for (const zh of [false, true]) {
  const prefix = zh ? '/zh' : '';
  for (const path of paths) {
    let { html, status } = render({ path, zh, items, settings, origin });
    if (status !== 200) throw new Error('Sayfa oluşturulamadı: ' + path);
    if (path === '/iletisim') {
      html = html.replace(/<h2>(İletişim formu|联系表单)<\/h2><form\b[\s\S]*?<\/form>/, '');
    }
    if (archives.includes(path.slice(1))) {
      html = html.replace(/<form class="filters"[\s\S]*?<\/form>/, '')
        .replace(/<a[^>]*href="[^"]*\?ozel=1"[^>]*>[^<]*<\/a>/, '');
    }
    const route = prefix + (path === '/' && zh ? '' : path);
    const file = route === '/' ? 'index.html' : route.slice(1) + '.html';
    write(file, html);
    if (html.includes('rel="canonical" href="' + e(origin + route) + '"') || route === '/zh') sitemap.push(origin + route);
  }
}
write('404.html', render({ path: '/404', zh: false, items, settings, origin }).html);
write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  sitemap.map(url => '<url><loc>' + e(url) + '</loc></url>').join('') + '</urlset>\n');
