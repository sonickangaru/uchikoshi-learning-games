import { subjectNames } from "../catalog/approved.js";
import { escape, guidePath, origin, playableGames } from "../catalog/public-guide.js";

const siteName = "中学学習ゲーム置き場";
function page({heading, description, path, body, status=200}) {
  const title = escape(heading + "｜" + siteName);
  const url = escape(origin + path);
  return new Response(`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}">
<meta property="og:site_name" content="${siteName}"><meta property="og:type" content="website">
<link rel="stylesheet" href="/assets/guide.css"></head>
<body><main><header><a href="/">← ${siteName}</a></header>
<h1>${escape(heading)}</h1>${body}
<footer><a href="/guide">教科別のゲーム目録</a><a href="/#catalog">ゲームを検索</a></footer></main></body></html>`,
    {status,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
}

export default async function onRequest({request}) {
  const id = new URL(request.url).searchParams.get("game");
  try {
    const games = await playableGames();
    if (id !== null) {
      const g = games.find(game => game.id === id);
      if (!g) return page({status:404, heading:"ゲームが見つかりません", description:"ゲーム目録から公開中の作品を探せます。", path:"/guide", body:"<p>ゲーム目録から公開中の作品を探せます。</p>"});
      const grade = ({"1":"中学1年","2":"中学2年","3":"中学3年",all:"全学年",other:"その他・複数学年"})[g.grade] || "";
      const lines = [["単元",g.unit],["学べること",g.learningGoal],["遊び方の工夫",g.craftPoint],["作者",g.creator]].filter(([,v])=>v);
      const summary = g.description || g.learningGoal || (subjectNames[g.subject]+"の学習ゲーム。");
      const body = `<p class="subject">${escape(subjectNames[g.subject])} ${escape(grade)}</p>
        <p class="intro">${escape(summary)}</p>
        <a class="play" id="gamePlay" data-id="${escape(g.id)}" href="${escape(g.url)}" target="_blank" rel="noopener noreferrer">ゲームで遊ぶ ↗</a>
        <dl>${lines.map(([label,value])=>`<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>
        <a href="/?game=${encodeURIComponent(g.id)}">一覧で感想・プレイ回数を見る →</a>
        <script>const link=document.getElementById("gamePlay");link.addEventListener("click",()=>fetch("/api/games",{method:"POST",keepalive:true,headers:{"content-type":"application/json"},body:JSON.stringify({action:"analytics_play",gameId:link.dataset.id})}).catch(()=>{}));</script>`;
      return page({heading:g.title,description:summary,path:guidePath(id),body});
    }
    const body = Object.entries(subjectNames).map(([key,name])=>{
      const rows = games.filter(game=>game.subject===key);
      if (!rows.length) return "";
      return `<section><h2>${name}</h2><ul>${rows.map(g=>`<li><a href="${escape(guidePath(g.id))}">${escape(g.title)}</a>${g.unit?`<small>${escape(g.unit)}</small>`:""}</li>`).join("")}</ul></section>`;
    }).join("");
    return page({heading:"教科別のゲーム目録",description:"中学校の教科と単元から、公開中の学習ゲームの紹介と遊び方を探せます。",path:"/guide",body:body || "<p>現在掲載されているゲームはありません。</p>"});
  } catch {
    return page({status:503,heading:"ゲーム目録を読み込めませんでした",description:"少し時間をおいて開いてください。",path:"/guide",body:"<p>少し時間をおいて開いてください。</p>"});
  }
}
