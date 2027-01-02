import { home, otherHosts } from './shared/addresses.ts';

type Environment = { readonly ASSETS: Fetcher };

const redirected = new Set<string>(otherHosts);
const securityHeaders = [
  'Content-Security-Policy',
  'Permissions-Policy',
  'Referrer-Policy',
  'Strict-Transport-Security',
  'X-Content-Type-Options',
  'X-Frame-Options',
];

const goHome = (path: string, page: Response): Response => {
  const headers = new Headers({ Location: home + path });
  for (const name of securityHeaders) {
    const value = page.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }
  return new Response(null, { status: 301, headers });
};

export default {
  async fetch(request, { ASSETS }) {
    const { hostname, pathname, search } = new URL(request.url);
    const page = await ASSETS.fetch(request);
    return redirected.has(hostname) ? goHome(pathname + search, page) : page;
  },
} satisfies ExportedHandler<Environment>;
