import { subjectNames } from "./approved.js";
const gradeNames = {"1":"中学1年","2":"中学2年","3":"中学3年"};
function unitName(g){return String(g.unit??"").trim().replace(/\s+/gu," ");}
export function categoryPages(games){
  const pages=[];
  for(const [key,name] of Object.entries(subjectNames)){
    const rows=games.filter(g=>g.subject===key);
    if(rows.length)pages.push({path:"/guide?subject="+key,heading:"中学"+name+"の学習ゲーム",label:name,rows,kind:"subject"});
    const units=[...new Set(rows.map(unitName).filter(Boolean))];
    for(const unit of units){
      const matches=rows.filter(g=>unitName(g)===unit);
      // Avoid publishing thin, single-game duplicates.
      if(matches.length>=2)pages.push({path:"/guide?subject="+key+"&unit="+encodeURIComponent(unit),heading:"中学"+name+"｜"+unit+"の学習ゲーム",label:unit,rows:matches,kind:"unit",subject:key});
    }
  }
  for(const [key,name] of Object.entries(gradeNames)){
    const rows=games.filter(g=>String(g.grade)===key||g.grade==="all");
    if(rows.length)pages.push({path:"/guide?grade="+key,heading:name+"の学習ゲーム",label:name,rows,kind:"grade"});
  }
  return pages;
}
