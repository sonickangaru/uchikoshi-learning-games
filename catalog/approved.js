import { addNovemberGames } from "./november-2026.js";

export const APPROVED_KEY = "games-2026-11.json";
export const subjectNames = Object.freeze({
  japanese:"国語", social:"社会", math:"数学", science:"理科", music:"音楽",
  art:"美術", pe:"保健体育", tech_home:"技術・家庭", english:"英語"
});

const SEED = [
  {id:"ion-battle",title:"イオンカードゲーム",icon:"🧪",subject:"science",creator:"打越T",description:"イオンを組み合わせ、完成物をつくって戦うカードゲーム。",url:"",isNew:false,approvedAt:1},
  {id:"busshitsu-lab",title:"物質追究ラボ",icon:"🔬",subject:"science",creator:"打越T",description:"実験・推理・研究をくり返して、謎の物質を追究する。",url:"",isNew:false,approvedAt:2},
  {id:"science-breakers",title:"サイエンスブレーカー",icon:"💥",subject:"science",creator:"打越T",description:"問題を解いて報酬を獲得し、科学の世界を攻略する。",url:"",isNew:false,approvedAt:3},
  {id:"force-lab",title:"力の矢印ゲーム",icon:"🏹",subject:"science",creator:"打越T",description:"作用点・向き・大きさを見抜いて、力を矢印で表そう。",url:"",isNew:false,approvedAt:4}
];

export function isPrivateTest(g){
  const title=String(g?.title??"").normalize("NFKC").replace(/\s+/gu,"");
  const id=String(g?.id??"").toLowerCase();
  const url=String(g?.url??"").toLowerCase();
  return id==="science-test3-review" || title.includes("理科リトライ") || /(?:^|[/:.])science-test3-review(?:[./:?#]|$)/.test(url);
}

export async function readApproved(store){
  const options = {type:"json", consistency:"strong"};
  let data = await store.get(APPROVED_KEY, options);
  if (data === null) {
    // Until the next admin save, merge against the live legacy list without writing on a public GET.
    const previous = await store.get("games.json", options);
    data = addNovemberGames(Array.isArray(previous) ? previous : SEED);
  }
  return data.filter(g=>!isPrivateTest(g)).map(g=>({...g,creator:String(g?.creator??"").trim().slice(0,50)||"CREATOR未設定",subject:Object.hasOwn(subjectNames,g?.subject)?g.subject:"science"}));
}
