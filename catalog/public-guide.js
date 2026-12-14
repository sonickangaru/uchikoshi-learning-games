import { getStore } from "@edgeone/pages-blob";
import { readApproved } from "./approved.js";

export const origin = "https://uchikoshi-learning-games.edgeone.dev";
const entities = {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"};
export const escape = value=>String(value??"").replace(/[&<>"']/g,char=>entities[char]);
export const guidePath = id=>"/guide?game="+encodeURIComponent(id);

export function normalizePlayableGames(rows){
  if(!Array.isArray(rows)) throw new TypeError("Invalid approved catalog");
  const seen=new Set(), result=[];
  for(const game of rows){
    if(!game || (typeof game.id!=="string" && typeof game.id!=="number")) continue;
    const id=String(game.id);
    if(!id.trim() || seen.has(id) || typeof game.title!=="string" || !game.title.trim()) continue;
    try{
      // Validate the exact identifier before using it in links and XML.
      guidePath(id);
      const url=new URL(game.url);
      if(!["http:","https:"].includes(url.protocol)) continue;
      seen.add(id);
      result.push({...game,id});
    }catch{continue;}
  }
  return result;
}

export async function playableGames() {
  const store = getStore({name:"uchikoshi-learning-games", consistency:"strong"});
  return normalizePlayableGames(await readApproved(store));
}
