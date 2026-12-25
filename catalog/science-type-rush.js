const releasedAt = Date.parse("2026-12-25T11:00:00+09:00");
const host = "science-type-rush.sonickangaru.chatgpt.site";
const listing = {
  title: "サイエンスタイピング｜SCIENCE TYPE RUSH",
  subject: "science",
  grade: "all",
  unit: "中学理科の総復習",
  description: "理科の答えをローマ字で打つ60秒チャレンジ。新モード「校長の話を終わらせろ！」では、理科の問題に答えて30分の話を短くしよう。",
  learningGoal: "学年や単元を選び、問題文から理科用語を思い出す。",
  craftPoint: "答えを見て打つ「なぞり打ち」と、自分で思い出す「上級」を選べる。",
  url: "https://" + host + "/",
  isNew: true,
  approvedAt: releasedAt
};

function isScienceTyping(game) {
  if (game.id === "science-type-rush") return true;
  try {
    if (new URL(game.url).hostname === host) return true;
  } catch { /* Older cards can have an empty URL. */ }
  const title = String(game.title ?? "").normalize("NFKC").toLowerCase().replace(/[\s・_-]/gu, "");
  return String(game.creator ?? "").trim() === "打越T" &&
    (/sciencetyperush|サイエンスタイピング/.test(title) || title === "中学理科タイピング");
}

export function renewScienceTyping(games) {
  const current = games.find(isScienceTyping);
  if (current) return games.map(game => game === current ? {...game, ...listing} : game);
  return [...games, {...listing, id: "science-type-rush", icon: "⌨️", creator: "打越T", submittedAt: releasedAt}];
}
