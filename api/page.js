import { readConfig, heading } from './_config.js';

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// Serves index.html with the picture and title for this particular link
export async function GET(request) {
  const here = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || here.host;
  const origin = 'https://' + host;
  const c = here.searchParams.get('c') || '';
  const cfg = readConfig(request.url);
  const image = origin + '/api/og?c=' + encodeURIComponent(c);
  let html = await (await fetch(origin + '/index.html')).text();
  html = html
    .replace(/(property="og:image" content=")[^"]*/, (m, a) => a + esc(image))
    .replace(/(property="og:title" content=")[^"]*/, (m, a) => a + esc(heading(cfg) || cfg.title));
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
