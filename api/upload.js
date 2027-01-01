import { put } from '@vercel/blob';

const MAX = 3 * 1024 * 1024;
const fail = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  // only accept uploads sent by this site's own page
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || new URL(origin).host !== host) return fail('Not allowed', 403);
  const data = Buffer.from(await request.arrayBuffer());
  if (!data.length || data.length > MAX) return fail('Picture is too large', 413);
  // check the file really is a JPEG or PNG
  const jpg = data[0] === 0xff && data[1] === 0xd8;
  const png = data.subarray(0, 4).toString('hex') === '89504e47';
  if (!jpg && !png) return fail('Only JPG or PNG pictures', 415);
  try {
    const blob = await put('countdown/picture.' + (jpg ? 'jpg' : 'png'), data, {
      access: 'public', addRandomSuffix: true, contentType: jpg ? 'image/jpeg' : 'image/png',
    });
    return Response.json({ url: blob.url });
  } catch (e) {
    console.error(e);
    return fail('Storage is not set up: ' + e.message, 500);
  }
}
