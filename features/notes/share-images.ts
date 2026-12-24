import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { entries } from './entries.ts';
import { imagesFolder, pictureName, shareImageName } from './picture-files.ts';

const metaTag = /<meta\b[^>]*>/gi;
const imageName = /(?:property|name)\s*=\s*["']?(?:og:image|twitter:image)["'\s>]/i;
const contentValue = /content\s*=\s*(["'])(?<address>.*?)\1/i;
const widest = 1200;

const load = async (address: string | URL): Promise<Response> => {
  const response = await fetch(address, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; LinkPreview/1.0)' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`${address} answered ${response.status}`);
  }
  return response;
};

const findShareImage = async (link: string): Promise<URL> => {
  const page = await load(link);
  const tag = (await page.text()).match(metaTag)?.find((candidate) => imageName.test(candidate));
  const address = contentValue.exec(tag ?? '')?.groups?.address;
  if (!address) {
    throw new Error(`${link} names no share image`);
  }
  return new URL(address.replaceAll('&amp;', '&'), page.url);
};

const saveShareImage = async (id: string, link: string): Promise<void> => {
  const image = await load(await findShareImage(link));
  await sharp(await image.arrayBuffer())
    .trim({ background: 'transparent' })
    .resize({ width: widest, withoutEnlargement: true })
    .webp()
    .toFile(imagesFolder + shareImageName(id));
};

mkdirSync(`${imagesFolder}shared`, { recursive: true });
await Promise.all(
  entries.map(async (entry) => {
    if ('link' in entry && !pictureName(entry.id)) {
      await saveShareImage(entry.id, entry.link).catch((error: unknown) => {
        console.warn(`No picture for the note "${entry.id}": ${error}`);
      });
    }
  }),
);
