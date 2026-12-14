import { categoryPages } from "../catalog/seo-categories.js";
import { escape, guidePath, origin, playableGames } from "../catalog/public-guide.js";

async function onSitemapRequest(){
  try{
    const games=await playableGames();
    // The independent static sitemap covers the home and directory even if storage is unavailable.
    const paths=games.length?[...games.map(g=>guidePath(g.id)),...categoryPages(games).map(c=>c.path)]:["/guide"];
    const urls=paths.map(path=>`  <url><loc>${escape(origin+path)}</loc></url>`).join("\n");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,{headers:{"content-type":"application/xml; charset=utf-8","cache-control":"no-store"}});
  }catch{
    return new Response("Service unavailable",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store","retry-after":"300"}});
  }
}

export default async function onRequest() { return onSitemapRequest(); }
