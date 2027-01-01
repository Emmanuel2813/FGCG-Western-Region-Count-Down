import { ImageResponse } from '@vercel/og';
import { readConfig, heading } from './_config.js';

const el = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export function GET(request) {
  const cfg = readConfig(request.url);
  const t = Math.ceil(Math.max(0, cfg.at - Date.now()) / 1000);
  const units = [[Math.floor(t / 86400), 'days'], [Math.floor(t / 3600) % 24, 'hours'], [Math.floor(t / 60) % 60, 'mins'], [t % 60, 'secs']];
  const title = (t ? heading(cfg) : String(cfg.done)).slice(0, 120);
  const clock = el({ marginTop: 50 }, units.map(([n, label]) =>
    el({ flexDirection: 'column', alignItems: 'center', width: 230, margin: '0 12px', padding: '24px 0', borderRadius: 28, background: '#ffffff1f' }, [
      el({ fontSize: 120, color: '#ffc94d' }, String(n).padStart(2, '0')),
      el({ fontSize: 36, color: '#b9b6dd' }, label),
    ])));
  const pic = t ? cfg.before : cfg.after || cfg.before;
  const ok = typeof pic === 'string' && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(pic);
  const back = ok ? [
    { type: 'img', props: { src: pic, width: 1200, height: 630, style: { position: 'absolute', top: 0, left: 0, objectFit: 'cover' } } },
    el({ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, background: 'rgba(8,8,30,0.6)' }, []),
  ] : [];
  const root = el({ width: '100%', height: '100%', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, background: 'linear-gradient(180deg,#0b0f2e,#2a1656)', color: '#fff6e3' }, [
    ...back,
    el({ fontSize: 68, textAlign: 'center', justifyContent: 'center' }, title),
    ...(t ? [clock, el({ fontSize: 32, marginTop: 36, color: '#b9b6dd' }, 'Tap to watch it live')] : []),
  ]);
  const image = new ImageResponse(root, { width: 1200, height: 630 });
  return new Response(image.body, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=60, s-maxage=60' } });
}
