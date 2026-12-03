import { getStore } from "@edgeone/pages-blob";
import { readApproved } from "./approved.js";

export const origin = "https://uchikoshi-learning-games.edgeone.dev";
const entities = {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"};
export const escape = value => String(value ?? "").replace(/[&<>"']/g, char => entities[char]);
export const guidePath = id => "/guide?game=" + encodeURIComponent(id);

export async function playableGames() {
  const store = getStore({name:"uchikoshi-learning-games", consistency:"strong"});
  const games = await readApproved(store);
  return games.filter(game => {
    try { return game.id && ["https:", "http:"].includes(new URL(game.url).protocol); }
    catch { return false; }
  });
}
