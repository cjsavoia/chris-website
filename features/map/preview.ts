import { idOf } from './places/place.ts';
import { places } from './places.ts';

const hour = 3600;
const metaTag = /<meta\b[^>]*>/gi;
const shareName =
  /(?:property|name)\s*=\s*["']?(?:og:image(?::(?:secure_)?url)?|twitter:image(?::src)?)["'\s>]/i;
const contentValue = /content\s*=\s*(["'])(?<address>.+?)\1/i;
const listedPicture = /"image"\s*:\s*\[?\s*"(?<address>[^"]+)"/i;
const firstPhoto = /<img\b[^>]*?\ssrc\s*=\s*["'](?<address>[^"']+\.(?:jpe?g|webp)[^"']*)/i;
const pictureType = /^image\/(?:avif|jpe?g|png|webp)\b/;

const sites = new Map(places.map((place) => [idOf(place), place.site]));

export const sharePicture = (page: string, site: string): URL | undefined => {
  const tag = page.match(metaTag)?.find((candidate) => shareName.test(candidate)) ?? '';
  const found = contentValue.exec(tag) ?? listedPicture.exec(page) ?? firstPhoto.exec(page);
  const address = found?.groups?.address?.replaceAll('&amp;', '&').replaceAll('\\/', '/');
  if (!address || !URL.canParse(address, site)) {
    return;
  }
  const picture = new URL(address, site);
  picture.protocol = 'https:';
  return picture;
};

const load = (address: string | URL): Promise<Response> =>
  fetch(address, {
    headers: {
      accept: 'text/html,image/*',
      'user-agent': 'Mozilla/5.0 (compatible; LinkPreview/1.0)',
    },
    signal: AbortSignal.timeout(8000),
  });

const findPreview = async (site: string): Promise<Response | undefined> => {
  const page = await load(site);
  const address = page.ok ? sharePicture(await page.text(), page.url || site) : undefined;
  const picture = address ? await load(address) : undefined;
  const type = picture?.headers.get('content-type') ?? '';
  if (!picture?.ok || !pictureType.test(type)) {
    return;
  }
  return new Response(picture.body, {
    headers: {
      'cache-control': `public, max-age=${7 * 24 * hour}`,
      'content-type': type,
      'x-content-type-options': 'nosniff',
    },
  });
};

const noPreview = (): Response =>
  new Response('This place has no preview picture.', {
    status: 404,
    headers: { 'cache-control': `public, max-age=${hour}` },
  });

export const servePreview = async (request: Request, id: string): Promise<Response> => {
  const site = sites.get(id);
  if (!site) {
    return noPreview();
  }
  const cache = await caches.open('previews');
  const saved = await cache.match(request);
  if (saved) {
    return saved;
  }
  const preview = (await findPreview(site).catch(() => undefined)) ?? noPreview();
  await cache.put(request, preview.clone());
  return preview;
};
