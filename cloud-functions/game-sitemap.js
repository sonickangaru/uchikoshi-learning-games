import { escape, guidePath, origin, playableGames } from "../catalog/public-guide.js";

export default async function onRequest() {
  try {
    const paths = ["/","/guide",...(await playableGames()).map(g=>guidePath(g.id))];
    const urls = paths.map(path=>`<url><loc>${escape(origin + path)}</loc></url>`).join("\n");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
      {headers:{"content-type":"application/xml; charset=utf-8","cache-control":"no-store"}});
  } catch {
    return new Response("Service unavailable",{status:503,headers:{"cache-control":"no-store"}});
  }
}
