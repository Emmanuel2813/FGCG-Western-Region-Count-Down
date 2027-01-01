// Reads the settings carried in ?c=
export function readConfig(url) {
  const year = new Date().getFullYear() + 1;
  const cfg = { title: 'New Year ' + year, at: Date.parse(year + '-01-01T00:00:00+01:00'), done: 'Happy New Year ' + year + '!' };
  try {
    const c = new URL(url).searchParams.get('c');
    if (c) Object.assign(cfg, JSON.parse(Buffer.from(c, 'base64url').toString('utf8')));
  } catch (e) {}
  return cfg;
}
export const heading = cfg => String(cfg.head ?? 'Counting down to ' + cfg.title);
