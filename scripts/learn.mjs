// The learning system. Run after `youtube.mjs stats`, once a day:
//   node scripts/learn.mjs             update stories/learn/data.json, write stories/PLAYBOOK.md
//   node scripts/learn.mjs --backfill  also read old view counts out of git history (once, by hand)
//
// What it does, with no guessing by a language model:
//  1. Remembers: every Short's views by age, stayed % (did not swipe) and its second-by-second
//     retention curve from YouTube Analytics (2-3 days late), how much of it people watched, and how
//     the same video did as a Reel (stories/IG_STATS.md, matched by the links in INSTAGRAM.md).
//  2. Finds the mistake in each Short: the swipe, the slow start, the exact line people left on, too
//     little of it watched, skipped on Instagram.
//  3. Compares choices (hook type, kind, stakes...) with Shorts posted around the same dates, so a
//     good or bad week for the whole channel isn't mistaken for a good or bad idea.
//  4. Tests itself: it predicts stayed % before the data exists and later scores that prediction.
//  5. Writes one page of orders for the next script, with ONE thing to try.
// It never changes length, style, posting caps or anything the owner decided, and never its own code.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { accessToken } from "./youtube.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(root, "stories/learn/data.json");
const read = (p) => readFileSync(join(root, p), "utf8");
const DAY = 86400e3;
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const now = Date.now();
const med = (a) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
const mean = (a) => a.reduce((n, x) => n + x, 0) / (a.length || 1);
const quant = (a, q) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const count = (t) => String(t ?? "").split(/\s+/).filter(Boolean).length;

// ---------- 1. Remember ----------
const parseStats = (text) => {
  const at = /Updated (\d{4}-\d\d-\d\d \d\d:\d\d) UTC/.exec(text)?.[1];
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!/^\| \d/.test(line)) continue;
    const video = /shorts\/([\w-]{11})\)/.exec(line)?.[1];
    const published = /\| (\d{4}-\d\d-\d\d \d\d:\d\d) \|/.exec(line)?.[1];
    if (!video || !published) continue;
    const c = line.split("|").map((x) => x.trim());
    rows.push({ video, published, views: Number(c[1]), stayed: /%/.test(c[2]) ? parseFloat(c[2]) : null, likes: Number(c[3]) || 0, pct: /%/.test(c[5]) ? parseFloat(c[5]) : null, sec: /\ds$/.test(c[6]) ? parseFloat(c[6]) : null, story: /\| (\d{4}-\d\d-\d\d-[\w-]+) \|/.exec(line)?.[1] ?? null, title: /\[(.*)\]\(/.exec(line)?.[1] ?? "" });
  }
  return { at: at ? Date.parse(at.replace(" ", "T") + "Z") : NaN, rows };
};
const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : { videos: {} };
const remember = ({ at, rows }) => {
  if (!Number.isFinite(at)) return;
  for (const r of rows) {
    const v = (data.videos[r.video] ??= { published: r.published, seen: {} });
    if (r.story) v.story = r.story;
    v.title = r.title;
    const age = Math.round((at - Date.parse(r.published.replace(" ", "T") + "Z")) / 3600e3);
    if (age < 0) continue;
    if (age <= 24 * 10) v.seen[age] = r.views; // the early curve is what we compare
    if (at >= (v.at ?? 0)) Object.assign(v, { at, views: r.views, likes: r.likes, ...(r.stayed > 0 ? { stayed: r.stayed } : {}), ...(r.pct > 0 ? { pct: r.pct, sec: r.sec } : {}) });
  }
};
// Instagram: the table the daily run writes from vidIQ. A Reel belongs to the story its link is listed under.
const reelStory = Object.fromEntries([...read("stories/INSTAGRAM.md").matchAll(/— (\d{4}-\d\d-\d\d-[\w-]+) — \S*\/reel\/([\w-]+)/g)].map((m) => [m[2], m[1]]));
const parseReels = (text) => {
  const lines = text.split(/\r?\n/).filter((l) => l.startsWith("|")).map((l) => l.split("|").map((x) => x.trim()));
  const head = lines.find((l) => l.some((x) => /^skip/i.test(x)) && l.some((x) => /^views$/i.test(x)));
  if (!head) return {};
  const col = (re) => head.findIndex((x) => re.test(x));
  const [views, likes, shares, pct, skip] = [/^views$/i, /^likes$/i, /^shares$/i, /watched/i, /^skip/i].map(col);
  const out = {};
  for (const l of lines) {
    const story = reelStory[/\/reel\/([\w-]+)/.exec(l.join(" "))?.[1]];
    const ig = { views: parseFloat(l[views]?.replace(/,/g, "")), likes: parseFloat(l[likes]), shares: parseFloat(l[shares]), pct: parseFloat(l[pct]), skip: parseFloat(l[skip]) };
    if (story && ig.views > 0 && ig.skip > 0) out[story] = Object.fromEntries(Object.entries(ig).filter(([, x]) => Number.isFinite(x)));
  }
  return out;
};
const rememberReels = (reels) => { for (const v of Object.values(data.videos)) if (reels[v.story]) v.ig = reels[v.story]; };
if (process.argv.includes("--backfill")) {
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  for (const sha of git("log", "--format=%h", "--", "stories/STATS.md").trim().split("\n")) remember(parseStats(git("show", `${sha}:stories/STATS.md`)));
}
remember(parseStats(read("stories/STATS.md")));
if (process.argv.includes("--backfill")) {
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  for (const sha of git("log", "--reverse", "--format=%h", "--", "stories/IG_STATS.md").trim().split("\n")) rememberReels(parseReels(git("show", `${sha}:stories/IG_STATS.md`)));
}
if (existsSync(join(root, "stories/IG_STATS.md"))) {
  const newest = parseReels(read("stories/IG_STATS.md"));
  if (!Object.keys(newest).length) console.warn("⚠ No Reels found in stories/IG_STATS.md: keep its columns (views, avg watched %, skip rate %, permalink)");
  rememberReels(newest);
}
// Views at an age, read between the two nearest snapshots; null when nothing is close enough.
const viewsAt = (v, h) => {
  const p = Object.entries(v.seen).map(([a, n]) => [Number(a), n]).sort((a, b) => a[0] - b[0]);
  const lo = p.filter((x) => x[0] <= h).at(-1), hi = p.find((x) => x[0] >= h);
  if (lo && hi) return hi[0] === lo[0] ? lo[1] : hi[0] - lo[0] > 40 ? null : Math.round(lo[1] + ((hi[1] - lo[1]) * (h - lo[0])) / (hi[0] - lo[0]));
  return null;
};

// ---------- 2. YouTube Analytics ----------
const token = await accessToken();
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const report = async (query, tries = 3) => {
  const res = await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&endDate=${iso(now)}&${query}`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status >= 500 && tries > 1) { await new Promise((r) => setTimeout(r, 1500)); return report(query, tries - 1); }
  if (!res.ok) { console.warn(`⚠ YouTube Analytics said ${res.status}: that part is skipped today`); return null; }
  return (await res.json()).rows ?? [];
};
const days = await report(`startDate=${iso(now - 90 * DAY)}&metrics=views,engagedViews,shares,subscribersGained,subscribersLost&dimensions=day&sort=day`);
// One curve per Short, once it is old enough for the data to be complete, then kept for good.
const need = Object.entries(data.videos).filter(([, v]) => v.views >= 200 && !v.curve && now - Date.parse(v.published.replace(" ", "T") + "Z") > 4 * DAY);
for (let i = 0; i < need.length; i += 5)
  await Promise.all(need.slice(i, i + 5).map(async ([id, v]) => {
    const rows = await report(`startDate=${v.published.slice(0, 10)}&metrics=audienceWatchRatio,relativeRetentionPerformance&dimensions=elapsedVideoTimeRatio&filters=video==${id}`);
    // 50 points of "still watching", and the average rank (0-1) against YouTube videos of the same length.
    if (rows?.length >= 90) { v.curve = Array.from({ length: 50 }, (_, k) => +mean(rows.slice(k * 2, k * 2 + 2).map((r) => r[1])).toFixed(2)); v.rank = +mean(rows.map((r) => r[2])).toFixed(2); }
  }));

// ---------- 3. What each Short chose ----------
const stories = Object.fromEntries(readdirSync(join(root, "stories")).filter((f) => /^\d{4}-.*\.json$/.test(f)).flatMap((f) => { try { const s = JSON.parse(read(`stories/${f}`)); return [[s.id, s]]; } catch { return []; } }));
const STAKES = /\b(money|coins?|dollars?|pay|paid|rent|bank|broke|job|fired|boss|jail|house|sold|bill|thief|stole|stolen|caught|debt|salary)\b/i;
const lineTexts = (s) => (s?.scenes ?? []).map((x) => x.text ?? "");
const choices = (s, v) => {
  const l = lineTexts(s);
  if (!l.length) return null;
  const first = l[0].split(/(?<=[.?!])\s/)[0];
  const hook = s.plan?.hook
    ?? (/^what if/i.test(first) ? "what-if" : /^in (my|our) town|^nobody|^every lone/i.test(first) ? "town-rule" : /\b(ben|mia)\b/i.test(l.slice(0, 2).join(" ")) ? "sibling-prank" : /\byou(r|'re)?\b/i.test(first) ? "you" : null);
  return {
    "hook type": hook,
    "story kind": s.plan?.kind ?? null,
    "money, job, home or shame in the first 2 lines": STAKES.test(l.slice(0, 2).join(" ")) ? "yes" : "no",
    "who the first line is about": /\b(I|I'm|my|me)\b/i.test(first) ? "me" : /\byou(r|'re)?\b/i.test(first) ? "you" : "someone else",
    "someone speaks in the first 3 lines": /["“]/.test(l.slice(0, 3).join(" ")) ? "yes" : "no",
    "first sentence": count(first) <= 7 ? "7 words or fewer" : count(first) <= 10 ? "8-10 words" : "11+ words",
    "last line is someone speaking": /["”]\s*$/.test(l.at(-1)) ? "yes" : "no",
    "title": /\?/.test(v.title) ? "question" : "statement",
    "posted (UTC)": Number(v.published.slice(11, 13)) < 9 ? "before 09:00" : Number(v.published.slice(11, 13)) < 14 ? "09:00-14:00" : "after 14:00",
  };
};
const all = Object.entries(data.videos).map(([id, v]) => ({ id, ...v, time: Date.parse(v.published.replace(" ", "T") + "Z"), s: stories[v.story], v48: viewsAt(v, 48) })).sort((a, b) => a.time - b.time);
for (const v of all) v.c = choices(v.s, v);
// Analytics fills in over days: on day 3 a Short read 12 s watched, a day later 20 s. So wait 4 days.
const judged = all.filter((v) => v.stayed && v.views >= 200 && now - v.time > 4 * DAY);
// Better or worse than the Shorts posted within 10 days of it.
const near = (v, key, list) => med(list.filter((o) => o !== v && Math.abs(o.time - v.time) <= 10 * DAY).map((o) => o[key]));
for (const v of judged) v.edge = v.stayed - near(v, "stayed", judged);
const aged = all.filter((v) => v.v48 !== null && v.v48 > 0);
for (const v of aged) v.gain = Math.log(v.v48 / near(v, "v48", aged));
// Words per second of finished video: 88 words in 34 s, 221 in 81 s; the silent gaps are cut from 2026-12-26.
const seconds = (v) => lineTexts(v.s).reduce((n, x) => n + count(x), 0) / (String(v.s?.id ?? "") >= "2026-12-26" ? 3.4 : 2.65);
// Share of the video watched, against our Shorts of about the same length (long ones always score lower).
const timed = judged.filter((v) => v.pct && v.s);
for (const v of timed) { const peers = timed.filter((o) => o !== v && Math.abs(Math.log(seconds(o) / seconds(v))) < 0.3); if (peers.length >= 5) { v.usual = med(peers.map((o) => o.pct)); v.held = v.pct - v.usual; } }
// Instagram: how many fewer people skipped the Reel than the Reels posted around it.
const reels = all.filter((v) => v.ig && v.ig.views >= 100).map((v) => Object.assign(v, { skip: v.ig.skip }));
for (const v of reels) { const peers = reels.filter((o) => o !== v && Math.abs(o.time - v.time) <= 14 * DAY); if (peers.length >= 4) v.igEdge = med(peers.map((o) => o.skip)) - v.skip; }
const usualSkip = med(reels.map((v) => v.skip));

// Before this date the Shorts were 25 s sibling pranks: a different show, so only hook types look back that far.
const FORMAT = Date.parse("2026-11-24T00:00Z");
const evidence = [];
// Average gap to the Shorts around it for one choice; few Shorts pull the number back to zero.
const grade = (e, floor) => {
  const m = mean(e), n = e.length;
  const se = Math.max(floor, Math.sqrt(mean(e.map((x) => (x - m) ** 2)) * (n / Math.max(1, n - 1)))) / Math.sqrt(n);
  // Many choices are compared, so "solid" is strict.
  return { n, edge: (m * n) / (n + 4), sure: n >= 8 && Math.abs(m / se) >= 2.8 ? "solid" : n >= 4 && Math.abs(m / se) >= 1.7 ? "clue" : "unclear" };
};
const more = { held: [], igEdge: [] }; // the same comparison for watch time and for Instagram skips
for (const [key, list] of Object.entries(more)) {
  const groups = {};
  for (const v of all) if (v.c && Number.isFinite(v[key])) for (const [name, value] of Object.entries(v.c)) if (value && (name === "hook type" || v.time >= FORMAT) && !/^posted/.test(name) && !(key === "igEdge" && name === "title")) (groups[`${name}: ${value}`] ??= []).push(v[key]);
  for (const [label, e] of Object.entries(groups)) list.push({ label, ...grade(e, key === "held" ? 8 : 5) });
}
for (const name of Object.keys(judged.find((v) => v.c)?.c ?? {})) {
  const groups = {};
  for (const v of judged) if (v.c?.[name] && Number.isFinite(v.edge) && (name === "hook type" || v.time >= FORMAT)) (groups[v.c[name]] ??= []).push(v);
  for (const [value, vs] of Object.entries(groups)) {
    const g = med(vs.map((v) => v.gain)); // views at 48 h against the Shorts around it
    evidence.push({ name, value, views: Number.isFinite(g) ? Math.round(100 * (Math.exp(g) - 1)) : null, ...grade(vs.map((v) => v.edge), 5) });
  }
}

// ---------- 4. The mistake in each Short ----------
// Share still watching at a point (0 = first frame, 1 = last).
const at = (v, x) => { const p = Math.min(48.999, Math.max(0, x * 50 - 0.5)), i = Math.floor(p); return v.curve[i] + (v.curve[i + 1] - v.curve[i]) * (p - i); };
const START = 6; // seconds: a fixed time, so long and short scripts are judged alike
const curved = judged.filter((v) => v.curve && seconds(v) > 15);
const start = (v) => at(v, START / seconds(v)) / at(v, 1 / seconds(v));
const end = (v) => at(v, 0.9) / at(v, START / seconds(v)); // of those, still there near the end
const slowBar = quant(curved.map(start), 0.33), endBar = quant(curved.map(end), 0.33);
// The line where the audience shrinks fastest after the opening. Times come from word counts, so ±1 line.
const worstLine = (v) => {
  const l = lineTexts(v.s); if (!v.curve || l.length < 4) return null;
  const total = l.reduce((n, x) => n + count(x), 0);
  let done = 0, worst = null;
  l.forEach((text, i) => { const a = done / total; done += count(text); const b = done / total; if (i === 0 || i === l.length - 1) return; const gone = (at(v, a) - at(v, b)) / at(v, a), lost = gone / (b - a); if (!worst || lost > worst.lost) worst = { i, text, lost, gone: Math.round(100 * gone) }; });
  return worst?.gone >= 5 ? worst : null;
};
const normal = med(aged.map((v) => v.v48)); // what a Short of ours usually gets in 48 h
const FIX = {
  STALLED: "People who saw it often stayed, but YouTube stopped showing it. The cause isn't known. Be clearly different from the last five: story, first line, title, place.",
  SWIPED: "Start with the trouble itself: Pip's face in it, what he can lose said by line 2.",
  "SLOW START": "Cut the set-up. The second and third lines must each make it worse, never explain the place.",
  "LOST THE MIDDLE": "Every middle line must be a new try or a new problem. Cut the line named above, or make it an action.",
  "NOT WATCHED": "The people who stayed left early, so it felt slow or the story stopped moving. Something new must happen in every line, about every 2 seconds, with no silence and no line that only describes.",
  "SKIPPED ON INSTAGRAM": "The first 3 seconds failed there. Pip himself in trouble in the first line and the first picture, his face big.",
  "NOT PASSED ON": "Few likes: end on a line people would repeat to a friend, about someone they know.",
};
const review = (v) => {
  const m = [];
  const got = v.v48 ?? v.views;
  if (got < 0.7 * normal) m.push(["STALLED", `${fmt(got)} views in 48 h, usual is ${fmt(normal)}`]);
  if (v.stayed < Math.max(50, med(judged.map((x) => x.stayed)))) m.push(["SWIPED", `${100 - v.stayed}% swiped away`]);
  const full = curved.includes(v);
  if (full && start(v) < slowBar) m.push(["SLOW START", `${Math.round(100 * (1 - start(v)))}% left between second 1 and second ${START}`]);
  const w = worstLine(v);
  if (full && end(v) < endBar) m.push(["LOST THE MIDDLE", w ? `about ${w.gone}% left around line ${w.i + 1}: "${w.text.slice(0, 90)}"` : "faded through the middle"]);
  if (v.held <= -10) m.push(["NOT WATCHED", `${v.sec} s watched on average, ${v.pct}% of it; our Shorts of this length usually get ${Math.round(v.usual)}%`]);
  if (v.ig && v.skip >= usualSkip + 5) m.push(["SKIPPED ON INSTAGRAM", `${Math.round(v.skip)}% skipped it, usual is ${Math.round(usualSkip)}%`]);
  if (v.likes / v.views < 0.005) m.push(["NOT PASSED ON", `${v.likes} likes from ${v.views} views`]);
  return m;
};
const recent = judged.filter((v) => v.s).slice(-10).reverse();
const tally = {};
for (const v of recent) for (const [code] of review(v)) tally[code] = (tally[code] ?? 0) + 1;
const repeated = Object.entries(tally).sort((a, b) => b[1] - a[1]);

// ---------- 5. Predict, then check the prediction ----------
const effect = (name, value) => evidence.find((e) => e.name === name && e.value === value)?.edge ?? 0;
const level = med(judged.slice(-20).map((v) => v.stayed));
for (const v of all.slice(-15)) {
  if (!v.c || v.stayed || data.videos[v.id].guess) continue;
  data.videos[v.id].guess = Math.round(level + effect("hook type", v.c["hook type"]) + 0.5 * effect("money, job, home or shame in the first 2 lines", v.c["money, job, home or shame in the first 2 lines"]));
}
const scored = judged.filter((v) => data.videos[v.id].guess).map((v) => ({ v, off: v.stayed - data.videos[v.id].guess }));

// ---------- 6. The one thing to try next ----------
// Best average so far plus a bonus for being little tried: it keeps what works and still explores.
const HOOKS = {
  caught: "Pip did it, and he is about to be found out",
  wronged: "someone cheats, blames or robs Pip",
  windfall: "Pip gets something huge that isn't his",
  "impossible-job": "Pip must do something he is sure to fail at, in public",
  "quiet-secret": "a small strange request with a touching reason",
  "odd-sight": "something absurd is happening in front of him",
};
const lastHooks = all.filter((v) => v.c && v.s?.plan?.hook).slice(-2).map((v) => v.c["hook type"]);
const tries = Object.keys(HOOKS).map((h) => { const label = `hook type: ${h}`;
  // Swipes, watch time (its points spread about twice as wide) and Instagram skips count together.
  const signs = [evidence.find((x) => x.name === "hook type" && x.value === h)?.edge, more.held.find((x) => x.label === label)?.edge / 2, more.igEdge.find((x) => x.label === label)?.edge].filter(Number.isFinite);
  const e = signs.length ? { edge: mean(signs) } : null; const used = all.filter((v) => v.c?.["hook type"] === h).length; return { h, used, edge: e?.edge ?? 0, score: (e?.edge ?? 0) + 7 / Math.sqrt(used + 1) }; }).sort((a, b) => b.score - a.score);
const next = tries.find((t) => !lastHooks.includes(t.h)) ?? tries[0];

// ---------- 7. The road to monetization ----------
const subs = Number(/Subscribers: ([\d,]+)/.exec(read("stories/STATS.md"))?.[1].replace(/,/g, "") ?? 0);
const views90 = (days ?? []).reduce((n, r) => n + r[1], 0);
const last14 = (days ?? []).slice(-14);
const perDay = Math.round(mean(last14.map((r) => r[1]))) || 0;
const stayDay = (a) => Math.round((100 * a.reduce((n, r) => n + r[2], 0)) / Math.max(1, a.reduce((n, r) => n + r[1], 0)));
const group = (from, to) => all.filter((v) => v.time >= from && v.time < to && v.v48 !== null);
const week = 7 * DAY;
const wk = [0, 1, 2, 3].map((k) => { const g = group(now - (k + 1) * week - 2 * DAY, now - k * week - 2 * DAY); const j = judged.filter((v) => v.time >= now - (k + 1) * week - 2 * DAY && v.time < now - k * week - 2 * DAY); return { from: iso(now - (k + 1) * week - 2 * DAY), n: g.length, v: med(g.map((x) => x.v48)), best: Math.max(0, ...g.map((x) => x.v48)), st: med(j.map((x) => x.stayed)) }; });

// Does "stayed" really go with views? Rank correlation: 0 = no link, 1 = perfect.
const link = (list, x = (v) => v.stayed, y = (v) => v.views) => { const rank = (a) => { const s = [...a].sort((x, y) => x - y); return a.map((q) => (s.indexOf(q) + s.lastIndexOf(q)) / 2); }; const a = rank(list.map(x)), b = rank(list.map(y)), ma = mean(a), mb = mean(b); return mean(a.map((q, i) => (q - ma) * (b[i] - mb))) / Math.sqrt(mean(a.map((q) => (q - ma) ** 2)) * mean(b.map((q) => (q - mb) ** 2))); };

// ---------- 8. Write the page ----------
const sign = (x) => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;
const show = (list) => list.map((e) => `- **${e.name}: ${e.value}** ${sign(e.edge)} points of stayed${e.views === null ? "" : `, ${e.views >= 0 ? "+" : ""}${e.views}% views`} (${e.n} Shorts, ${e.sure})`).join("\n") || "- nothing yet";
const showMore = (list, good, bad) => list.filter((e) => e.sure !== "unclear").sort((a, b) => b.edge - a.edge).map((e) => `- **${e.label}** ${Math.abs(e.edge).toFixed(1)} points ${e.edge > 0 ? good : bad} (${e.n} Shorts, ${e.sure})`).join("\n") || "- nothing clear yet";
const known = evidence.filter((e) => e.sure !== "unclear").sort((a, b) => b.edge - a.edge);
const rejected = existsSync(join(root, "stories/QUEUE.md")) ? [...read("stories/QUEUE.md").matchAll(/^## (.*REJECTED.*)$/gm)].map((m) => `- ${m[1]}`) : [];
const page = `# Playbook

Written by \`node scripts/learn.mjs\` on ${new Date(now).toISOString().slice(0, 16).replace("T", " ")} UTC. Don't edit by hand: it is rewritten every day.
**These are orders for the next script.** The owner's rules in STORY_GUIDE.md always win (length, movie style, one a day).

## Next script

- **Try this hook: ${next.h}** (${HOOKS[next.h]}). ${next.used ? `Used ${next.used} time${next.used > 1 ? "s" : ""}, ${sign(next.edge)} points so far.` : "Never tried, so we learn the most from it."} A READY script in QUEUE.md goes first; use this when writing a new one.
- Put the hook's name in the story file as \`plan.hook\` (one of: ${Object.keys(HOOKS).join(", ")}). Without it nothing is learned.
- Change only that. Everything else stays as in the last Short, or we can't tell what worked.

## Mistakes we keep making (last ${recent.length} Shorts with full data)

${repeated.map(([c, n]) => `- **${c}: ${n} of ${recent.length}.** ${FIX[c]}`).join("\n") || "- none"}

## Short by short

${recent.map((v) => { const r = review(v); return `- **${v.s.id}** ${fmt(v.views)} views, ${v.stayed}% stayed${v.pct ? `, ${v.sec} s watched (${v.pct}%)` : ""}${v.ig ? `; Instagram ${fmt(v.ig.views)} views, ${Math.round(v.skip ?? v.ig.skip)}% skipped` : ""}. ${r.length ? r.map(([c, t]) => `${c}: ${t}`).join("; ") : "No clear mistake"}.`; }).join("\n")}

## What has worked and what hasn't

Points of "stayed" compared with Shorts posted within 10 days. *Solid* = many Shorts and a clear gap. *Clue* = follow it, but it can still turn out wrong. Links between things, not proof of cause.

**Better**
${show(known.filter((e) => e.edge > 0).slice(0, 8))}

**Worse**
${show(known.filter((e) => e.edge < 0).reverse().slice(0, 8))}

**Watch time** (share of the video watched, against our Shorts of the same length)
${showMore(more.held, "more watched: good", "less watched: bad")}

**Instagram skips** (against the Reels posted around it)
${showMore(more.igEdge, "fewer skipped: good", "more skipped: bad")}

**Rejected by the owner (never make these, or anything close)**
${rejected.join("\n") || "- none"}

## Are we getting better?

| 7 days from | Shorts | middle views at 48 h | best at 48 h | stayed |
|---|---|---|---|---|
${wk.map((w) => `| ${w.from} | ${w.n} | ${w.n ? fmt(w.v) : "—"} | ${w.n ? fmt(w.best) : "—"} | ${Number.isFinite(w.st) ? `${Math.round(w.st)}%` : "—"} |`).join("\n")}

**Does a lower swipe rate go with more views here?** Link: ${link(judged).toFixed(2)} over all ${judged.length} Shorts, ${link(judged.slice(-30)).toFixed(2)} over the last 30 (0 = none, 1 = perfect). If the second number stays near 0, tell the owner: swipes alone are not what is holding us back.

**Does watch time go with more views?** Link: ${link(timed.filter((v) => Number.isFinite(v.held)), (v) => v.held).toFixed(2)} over ${timed.filter((v) => Number.isFinite(v.held)).length} Shorts. **Do fewer Instagram skips go with more Instagram views?** Link: ${link(reels, (v) => -v.skip, (v) => v.ig.views).toFixed(2)} over ${reels.length} Reels.

**Is this system any good?** ${scored.length >= 5 ? `Its last ${scored.length} predictions of stayed % were off by ${Math.round(mean(scored.map((x) => Math.abs(x.off))))} points on average.` : `Too early: ${scored.length} of its predictions can be checked so far (5 needed).`}

## Road to monetization

| | now | first tier | full ads |
|---|---|---|---|
| subscribers | ${fmt(subs)} | 500 | 1,000 |
| Shorts views in 90 days | ${fmt(views90)} | 3,000,000 | ${now < Date.parse("2027-02-01T00:00Z") ? "10,000,000 (20,000,000 from 2027-02-01)" : "20,000,000"} |

About ${fmt(perDay)} views a day lately (${stayDay(last14)}% stayed); the first tier needs about ${fmt(3e6 / 90)} a day for 90 days. Steady ~1,000-view Shorts can't reach that: it takes breakouts, so the target is a Short with 70%+ stayed that people share.
`;
mkdirSync(join(root, "stories/learn"), { recursive: true });
writeFileSync(DATA, `{"videos":{\n${Object.entries(data.videos).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n")}\n}}\n`);
writeFileSync(join(root, "stories/PLAYBOOK.md"), page);
console.log(`✓ Wrote stories/PLAYBOOK.md (${judged.length} Shorts judged, ${curved.length} with a retention curve, ${evidence.filter((e) => e.sure === "solid").length} solid findings)`);
