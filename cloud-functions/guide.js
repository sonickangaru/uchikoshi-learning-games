import { categoryPages } from "../catalog/seo-categories.js";
import { subjectNames } from "../catalog/approved.js";
import { escape, guidePath, origin, playableGames } from "../catalog/public-guide.js";

const siteName = "中学学習ゲーム置き場";
const gradeNames = {"1":"中学1年","2":"中学2年","3":"中学3年","all":"中学全学年","other":"その他・複数学年"};

function cleanText(value){
  return String(value??"").replace(/\s+/gu," ").trim();
}

function shorten(value,limit){
  const chars=Array.from(cleanText(value));
  return chars.length>limit?chars.slice(0,limit-1).join("")+"…":chars.join("");
}

function uniqueText(parts){
  return parts.map(cleanText).filter((p,i,all)=>p && all.indexOf(p)===i);
}

function contextFor(game){
  const grade=gradeNames[game.grade]||"中学";
  const subject=subjectNames[game.subject]||"";
  return uniqueText([grade,subject,game.unit]).join("・");
}

function gameTitle(game){
  const name=cleanText(game.title);
  const grade=gradeNames[game.grade]||"中学";
  const subject=subjectNames[game.subject]||"";
  const context=uniqueText([grade,subject,game.unit]).filter(p=>!name.includes(p)).join("・");
  return context?name+"｜"+context:name;
}

function gameDescription(game){
  return shorten(uniqueText([contextFor(game),game.description,game.learningGoal,game.craftPoint]).join("。"),155);
}

function gameItem(game,includeSummary=false){
  const context=contextFor(game);
  const detail=includeSummary?shorten(game.description||game.learningGoal,95):"";
  return `<li><a href="${escape(guidePath(game.id))}">${escape(game.title)}</a>${context?`<small>${escape(context)}</small>`:""}${detail?`<small>${escape(detail)}</small>`:""}</li>`;
}

function relatedGames(g,games){
  return games.filter(other=>other.id!==g.id && other.subject===g.subject)
    .sort((a,b)=>Number(Boolean(g.unit && b.unit===g.unit))-Number(Boolean(g.unit && a.unit===g.unit))).slice(0,6);
}

function page({heading,description,path,body,status=200,titleText=heading,structured=null}){
  const title=escape(titleText+"｜"+siteName);
  const url=escape(origin+path);
  const indexable=status===200;
  const metadata=indexable?`<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${siteName}"><meta property="og:type" content="website">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${origin}/assets/arcade.webp">
<meta name="twitter:card" content="summary_large_image">`:status===404?'<meta name="robots" content="noindex,follow">':"";
  const headers={"content-type":"text/html; charset=utf-8","cache-control":"no-store"};
  if(status===503) headers["retry-after"]="300";
  return new Response(`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${escape(description)}">
${metadata}
${indexable&&structured?`<script type="application/ld+json">${JSON.stringify(structured).replace(/</g,"\\u003c")}</script>`:""}
<link rel="stylesheet" href="/assets/guide.css"></head>
<body><main><header><a href="/">← ${siteName}</a></header>
<h1>${escape(heading)}</h1>${body}
<footer><a href="/guide">教科別のゲーム目録</a><a href="/#catalog">ゲームを検索</a></footer></main></body></html>`,{status,headers});
}

function categoryNav(categories){
  if(!categories.length)return "";
  return '<nav class="seo-nav" aria-label="教材の分類">'+[["subject","教科から探す"],["grade","学年から探す"],["unit","単元から探す"]].map(([kind,label])=>{
    const rows=categories.filter(c=>c.kind===kind);
    return rows.length?`<h2>${label}</h2><ul>${rows.map(c=>`<li><a href="${escape(c.path)}">${escape(c.label)}（${c.rows.length}）</a></li>`).join("")}</ul>`:"";
  }).join("")+'</nav>';
}
function collectionData(name,path,rows){
  return {"@context":"https://schema.org","@type":"CollectionPage",name,url:origin+path,inLanguage:"ja",mainEntity:{"@type":"ItemList",itemListElement:rows.map((g,i)=>({"@type":"ListItem",position:i+1,url:origin+guidePath(g.id),name:g.title}))}};
}
async function onGuideRequest({request}){
  const id=new URL(request.url).searchParams.get("game");
  try{
    const games=await playableGames();
    const categories=categoryPages(games);
    const params=new URL(request.url).searchParams;
    if(id!==null){
      const g=games.find(game=>game.id===id);
      if(!g) return page({status:404,heading:"ゲームが見つかりません",description:"ゲーム目録から公開中の作品を探せます。",path:"/guide",body:"<p>ゲーム目録から公開中の作品を探せます。</p>"});
      const grade=gradeNames[g.grade]||"";
      const lines=[["単元",g.unit],["学べること",g.learningGoal],["遊び方の工夫",g.craftPoint],["作者",g.creator]].filter(([,v])=>cleanText(v));
      const summary=g.description||g.learningGoal||(subjectNames[g.subject]+"の学習ゲーム。");
      const related=relatedGames(g,games);
      const links=categories.filter(c=>c.rows.some(row=>row.id===g.id));
      const structured={"@context":"https://schema.org","@type":"LearningResource",name:g.title,description:gameDescription(g),url:origin+guidePath(g.id),inLanguage:"ja",learningResourceType:"学習ゲーム",educationalLevel:grade||"中学校",about:uniqueText([subjectNames[g.subject],g.unit]),...(g.learningGoal?{teaches:g.learningGoal}:{}),...(g.creator&&g.creator!=="CREATOR未設定"?{creator:{"@type":"Person",name:g.creator}}:{})};
      const body=`<p class="subject">${escape(subjectNames[g.subject])} ${escape(grade)}</p>
<p class="intro">${escape(summary)}</p>
<a class="play" id="gamePlay" data-id="${escape(g.id)}" href="${escape(g.url)}" target="_blank" rel="noopener noreferrer">ゲームで遊ぶ ↗</a>
<h2>この教材について</h2>
<dl>${lines.map(([label,value])=>`<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>
<section><h2>授業・家庭学習での活用</h2><p>授業の導入や復習、自分の理解を確かめる活動に活用できます。${g.learningGoal?`<strong>学習のめあて：</strong>${escape(g.learningGoal)}`:""}</p><p>先生は授業前に内容と操作を確認し、学習のねらいに合わせてご利用ください。</p></section>
${categoryNav(links)}
<a href="/?game=${encodeURIComponent(g.id)}">一覧で感想・プレイ回数を見る →</a>
${related.length?`<section><h2>${escape(subjectNames[g.subject])}の関連学習ゲーム</h2><ul>${related.map(other=>gameItem(other)).join("")}</ul></section>`:""}
<script>const link=document.getElementById("gamePlay");link.addEventListener("click",()=>fetch("/api/games",{method:"POST",keepalive:true,headers:{"content-type":"application/json"},body:JSON.stringify({action:"analytics_play",gameId:link.dataset.id})}).catch(()=>{}));</script>`;
      return page({heading:g.title,titleText:gameTitle(g),description:gameDescription(g),path:guidePath(id),body,structured});
    }
    if(params.has("subject")||params.has("grade")||params.has("unit")){
      const subject=params.get("subject"), grade=params.get("grade"), unit=params.get("unit");
      const path=subject&&!grade?"/guide?subject="+encodeURIComponent(subject)+(unit!==null?"&unit="+encodeURIComponent(unit):""):grade&&!subject&&unit===null?"/guide?grade="+encodeURIComponent(grade):"";
      const selected=categories.find(c=>c.path===path);
      if(!selected)return page({status:404,heading:"教材分類が見つかりません",description:"教科別目録から教材を探せます。",path:"/guide",body:'<p><a href="/guide">教科別目録へ</a></p>'});
      const description=selected.heading+"を紹介。"+selected.rows.length+"作品から授業や復習に合う教材を探せます。";
      const structured=collectionData(selected.heading,selected.path,selected.rows);
      const related=categories.filter(c=>c.path!==selected.path&&(c.kind!=="unit"||c.subject===subject));
      return page({heading:selected.heading,description,path:selected.path,structured,body:`<p class="intro">${escape(description)}</p><section><h2>教材一覧</h2><ul>${selected.rows.map(g=>gameItem(g,true)).join("")}</ul></section>${categoryNav(related)}`});
    }
    const groups=Object.entries(subjectNames).map(([key,name])=>({key,name,rows:games.filter(game=>game.subject===key)})).filter(g=>g.rows.length);
    const navigation=groups.length?`<nav aria-label="教科一覧"><ul>${groups.map(({key,name,rows})=>`<li><a href="#${key}">${name}（${rows.length}作品）</a></li>`).join("")}</ul></nav>`:"";
    const body=groups.map(({key,name,rows})=>`<section id="${key}"><h2>${name}の学習ゲーム</h2><ul>${rows.map(g=>gameItem(g,true)).join("")}</ul></section>`).join("");
    return page({heading:"教科別のゲーム目録",titleText:"中学生向け学習ゲーム一覧（教科・単元別）",description:"中学校の教科と単元から、公開中の学習ゲームの紹介と遊び方を探せます。授業の復習や家庭学習に合う教材を見つけましょう。",path:"/guide",structured:collectionData("教科別のゲーム目録","/guide",games),body:`<p class="intro">中学生向けの学習ゲームを教科別に紹介しています。教材名を選ぶと、対応する学年・単元や学べることを確認できます。</p>${categoryNav(categories)}${navigation}${body||"<p>現在掲載されているゲームはありません。</p>"}`});
  }catch{
    return page({status:503,heading:"ゲーム目録を読み込めませんでした",description:"少し時間をおいて開いてください。",path:"/guide",body:"<p>少し時間をおいて開いてください。</p>"});
  }
}

export default async function onRequest(context) { return onGuideRequest(context); }
