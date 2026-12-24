import { servePreview } from './features/map/preview.ts';

type Environment = {
  readonly ASSETS: { readonly fetch: (request: Request) => Promise<Response> };
};

const previewPath = /^\/previews\/(?<id>[^/]+)$/;

export default {
  fetch: (request: Request, { ASSETS }: Environment): Promise<Response> => {
    const { origin, pathname } = new URL(request.url);
    const id = previewPath.exec(pathname)?.groups?.id;
    return id && request.method === 'GET'
      ? servePreview(new Request(origin + pathname), decodeURIComponent(id))
      : ASSETS.fetch(request);
  },
};
