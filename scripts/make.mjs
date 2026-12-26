// One command from story file to finished Short:
//   node scripts/make.mjs stories/<id>.json [--stills-only] [--free-voice] [--windows-voice]
// 1. validates the story  2. voiceover + caption alignment  3. renders the MP4,
// preview stills and upload text into out/shorts/<id>/.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { NARRATORS, elevenLabsKey } from "./voiceover-elevenlabs.mjs";
import { catchphrase, tightenScene } from "./tighten.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const storyArg = process.argv[2];
const stillsOnly = process.argv.includes("--stills-only");
if (!storyArg) {
  console.error("Usage: node scripts/make.mjs stories/<id>.json [--stills-only]");
  process.exit(1);
}

const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
const clean = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

const SPECIES = ["pigeon", "cat", "frog", "bean"];
const SETTINGS = ["city", "forest", "space", "room", "beach", "bridge", "collapse"];
const LIGHTS = ["day", "dusk", "night", "danger", "gold"];
const MOODS = ["happy", "sad", "angry", "shock", "smug"];
const ACTIONS = ["idle", "run", "jump", "bow", "shake", "spin", "grow", "enter", "exit", "float", "faint", "fall", "swing", "trip", "slip", "nod", "turn", "cry"];
const EFFECTS = ["rays", "rain", "speed", "vignette", "confetti", "shake", "snow", "bounce"];
// New stories use the clean pastel loops (older neon ones still render for old stories).
const BOTTOMS = ["parkour", "growball", "sandcut", "jarfill"]; // parkour = default (gameplay look of viral split-screens); stack/dominoes/obby retired 2026-11-24 (overused)
const SFX = ["vineBoom", "recordScratch", "animeWow", "yippee", "bruh", "omgHellNah", "dramaticBoomer", "illuminatiConfirmed", "wilhelmScream", "spongebobFail", "loadingLag", "ohMyGodVine"];

// Growth plan 2026-12-12 (owner: "make it all better"): stories from this id on are
// ~45 s, told by Pip of Yapton, with a hook card that shows the rule and a follow card.
const GROWTH_START = "2026-12-13";
const GROWTH_WORDS = [135, 160];
const isGrowthStory = (story) => /^20\d\d-\d\d-\d\d-/.test(String(story.id ?? "")) && String(story.id) >= GROWTH_START;
// Reach plan 2026-12-13 (owner: "make our reach more, do whatever you can"): every
// healthy Short stops at YouTube's first test audience (850-1,253 views) and half the
// viewers swipe away in the first second. From this date: the rule itself is the first
// thing said (no "In our town" lead-in), the strange thing is already moving at frame 0,
// the last line runs straight back into the first, and the title is a searchable question.
const REACH_START = "2026-12-14";
const isReachStory = (story) => /^20\d\d-\d\d-\d\d-/.test(String(story.id ?? "")) && String(story.id) >= REACH_START;
// Unfinished last words that run straight back into the first line when the Short loops.
const LOOP_ENDS = ["that's why", "that is why", "which is why", "and why", "because", "ever since", "so now", "so", "and so"];

// Owner decision 2026-12-13: "from now on we have to make videos like these only". Every
// Short from 2026-12-14 is a movie: an animated film drawn for that story in
// src/movie/films/<id>.tsx (see STORY_GUIDE.md, THE MOVIE STYLE). The scene fields of the
// old engine (setting, light, actors, hook card, follow card, bottom) are not used.
const MOVIE_START = "2026-12-14";
const isMovieStory = (story) => story.format === "movie" || (/^20\d\d-\d\d-\d\d-/.test(String(story.id ?? "")) && String(story.id) >= MOVIE_START);
const MOVIE_WORDS = [135, 165]; // the approved movie has 164 words and runs 54 s
// Owner decision 2026-12-14 ("yes, switch it"): scripts like "The Street of Open
// Umbrellas". Pip causes the trouble, something real can be lost, a clock runs, and a
// planted detail pays off at the end (STORY_GUIDE.md, THE SCRIPT). The story's "plan"
// replaces the opens/closes question chain.
const SCRIPT_START = "2026-12-14";
const isScriptStory = (story) => isMovieStory(story) && /^20\d\d-\d\d-\d\d-/.test(String(story.id ?? "")) && String(story.id) >= SCRIPT_START;
const SCRIPT_WORDS = [190, 235]; // the model has 221 words and runs 81 s
const SCRIPT_SCENES = [14, 22]; // a one-word line ("Red.") is a scene of its own
// Owner decision 2026-12-19: the ~80 s scripts were watched 40-59 s, so most viewers left
// before the payoff and views fell from ~1,000 to 300-700. Same beats, told in ~45 s.
const SHORT_START = "2026-12-20";
const isShortScript = (story) => isScriptStory(story) && String(story.id) >= SHORT_START;
const SHORT_WORDS = [120, 150];
const SHORT_SCENES = [10, 16];
// Owner decision 2026-12-22: back to 30-35 s. Median views were 1,032 at 33 s, 655 at 84 s,
// then 162 once every Short also opened "Nobody here may... Yesterday, I...". The finished
// video is measured, a different kind of story opens each day, and Pip doesn't introduce himself.
const LEAN_START = "2026-12-23";
const isLeanStory = (story) => isScriptStory(story) && String(story.id) >= LEAN_START;
// Owner decision 2026-12-26: the films felt slow. About 12 of 35 seconds were silent (over 1 s
// between lines), so from here the voice's dead air is cut and the next line comes after about
// a third of a second. The voice itself is never sped up.
const FAST_START = "2026-12-26";
const isFastStory = (story) => isLeanStory(story) && String(story.id) >= FAST_START;
const FAST_TAIL = 0.1; // seconds of picture after each line (0.35 in older films), on top of the 0.1 s kept in the voice file
const FAST_PAUSE = 0.2; // what stays of a pause between two sentences of one line
const LEAN_WORDS = [70, 90]; // 93 words in 11 scenes came out at 35.8 s with the old gaps
const FAST_WORDS = [70, 118];
const LEAN_SCENES = [7, 11];
const FAST_SCENES = [7, 14];
const LEAN_MAX_SECONDS = 35;
const LEAN_HOOKS = ["caught", "wronged", "windfall", "impossible-job", "quiet-secret", "odd-sight"];
const LEAN_KINDS = ["bet", "plan", "secret", "contest", "chase", "mixup", "mystery", "favour", "prank", "rescue"];
// The newest stories before this one, newest last.
const recentStories = (id, n) => readdirSync(join(root, "stories")).filter((x) => /^20\d\d-\d\d-\d\d-.*\.json$/.test(x) && x !== `${id}.json` && x.slice(0, 10) <= String(id).slice(0, 10)).sort().slice(-n)
  .flatMap((x) => { try { return [JSON.parse(readFileSync(join(root, "stories", x), "utf8"))]; } catch { return []; } });
const firstWords = (t, n) => String(t ?? "").toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean).slice(0, n).join(" ");
// Length of the finished video: must match movieMetadata in src/movie/StoryMovie.tsx
// (scene.tail or 0.35 s after each line, 1.15 s for the catchphrase, 1 s at the end).
const movieSeconds = (scenes) => scenes.reduce((n, x) => n + x.duration + (x.tail ?? 0.35) + (x.catchphrase === "after" ? 1.15 : 0), 0) + 1;
const FILMS = join(root, "src/movie/films");
const filmPath = (id) => join(FILMS, `${id}.tsx`);

// Returns a list of human-readable problems; empty means the story is valid.
const validate = (story) => {
  const errors = [];
  const movie = isMovieStory(story);
  const need = (cond, msg) => cond || errors.push(msg);
  need(/^[a-z0-9-]+$/.test(story.id ?? ""), `id must be kebab-case, got "${story.id}"`);
  need(story.youtube?.title && story.youtube?.description && Array.isArray(story.youtube?.tags), "youtube.title/description/tags are required");
  need(Array.isArray(story.keywords), "keywords must be an array");
  need(!story.narrator || NARRATORS[story.narrator], `narrator must be ${Object.keys(NARRATORS).join("|")}`);
  need(!story.bottom || BOTTOMS.includes(story.bottom), `bottom must be ${BOTTOMS.join("|")}`);
  need(!story.music || ["playful", "mystery", "tense", "none"].includes(story.music), "music must be playful|mystery|tense|none");
  need(!story.racers || (Array.isArray(story.racers) && story.racers.length >= 2 && story.racers.length <= 8), "racers must be 2-8 emoji (race uses up to 5, wheel 3-8)");
  for (const [key, c] of Object.entries(story.cast ?? {})) {
    need(c.emoji || SPECIES.includes(c.species), `cast.${key}: needs "emoji" or species in ${SPECIES.join("|")}`);
  }
  need((story.scenes?.length ?? 0) >= 5, "need at least 5 scenes");
  need(typeof story.logline === "string" && story.logline.length >= 40 && story.logline.length <= 280, "logline (who wants what, what goes wrong, the twist — in plain words) is required, 40-280 characters");
  need(typeof story.comment === "string" && story.comment.length >= 15 && story.comment.length <= 150 && story.comment.includes("?"), "comment (a question posted under the Short to get replies, 15-150 characters, must contain a ?) is required");
  if (story.series) {
    need(typeof story.series.name === "string" && Number.isInteger(story.series.part) && story.series.part >= 2, "series needs { name, part } with part 2 or higher");
    need(story.youtube?.title?.trim().endsWith(`(Part ${story.series.part})`), `series episodes need a YouTube title ending with "(Part ${story.series?.part})"`);
  }
  // Retention: an on-screen hook from frame 0, a short first line, a short Short.
  need(movie || typeof story.hook === "string" && story.hook.length >= 8 && story.hook.length <= 40, "hook (on-screen text for the first 3s) is required, 8-40 characters");
  const firstLine = (story.scenes?.[0]?.text ?? "").split(/[.!?]/)[0].split(/\s+/).filter(Boolean).length;
  const reach = movie || isReachStory(story);
  if (reach) need(firstLine <= 10, `the first sentence of scene 1 must be 10 words or fewer (has ${firstLine}): it is the rule, said in under 2 seconds`);
  need(firstLine <= 12, `the first sentence of scene 1 must be 12 words or fewer (has ${firstLine}) — the hook has to land in under 2.5 seconds`);
  const firstScene = (story.scenes?.[0]?.text ?? "").split(/\s+/).filter(Boolean).length;
  need(firstScene <= (movie ? 20 : 16), `scene 1 must be ${movie ? 20 : 16} words or fewer (has ${firstScene}) — cut to scene 2 within ~3 s so the opening never sits still`);
  need(story.hookCard === undefined || typeof story.hookCard === "boolean", "hookCard must be true or false");
  need(story.followCard === undefined || typeof story.followCard === "string", "followCard must be text");
  const totalWords = (story.scenes ?? []).reduce((n, s) => n + (s.text ?? "").split(/\s+/).filter(Boolean).length, 0);
  const growth = isGrowthStory(story);
  const script = isScriptStory(story);
  const lean = isLeanStory(story);
  if (lean) {
    const n = story.scenes?.length ?? 0;
    const all = (story.scenes ?? []).map((x) => x.text ?? "").join(" ");
    const [wordRange, sceneRange] = isFastStory(story) ? [FAST_WORDS, FAST_SCENES] : [LEAN_WORDS, LEAN_SCENES];
    need(totalWords >= wordRange[0] && totalWords <= wordRange[1], `narration is ${totalWords} words; keep it ${wordRange.join("-")} (the finished video may be at most ${LEAN_MAX_SECONDS} s)`);
    need(n >= sceneRange[0] && n <= sceneRange[1], `${n} scenes; use ${sceneRange.join("-")}`);
    const plan = story.plan ?? {};
    for (const [key, what] of Object.entries({
      trouble: "what goes wrong, and Pip's part in it",
      stakes: "what someone loses if it isn't fixed",
      clock: "what is about to happen and when it is too late",
      payoff: "the surprise at the end, and why it is funny or touching",
    }))
      need(typeof plan[key] === "string" && plan[key].trim().length >= 15, `plan.${key} is required (15+ characters): ${what}`);
    need(LEAN_KINDS.includes(plan.kind), `plan.kind must be one of ${LEAN_KINDS.join("|")}`);
    // How the story opens, in one word: scripts/learn.mjs compares these to learn what works.
    need(LEAN_HOOKS.includes(plan.hook), `plan.hook must be one of ${LEAN_HOOKS.join("|")} (what each means is in stories/PLAYBOOK.md and scripts/learn.mjs)`);
    const before = recentStories(story.id, 5);
    need(!before.slice(-3).some((x) => x.plan?.kind === plan.kind), `plan.kind "${plan.kind}" was used in the last 3 Shorts: tell a different kind of story`);
    const opening = story.scenes?.[0]?.text ?? "";
    need(!/^(nobody|no one|no-one|everyone|everybody) (here|in)\b|\b(may|can|must) (never|ever|not)\b/i.test(opening), `don't open on a town rule: every Short sounded the same. Open on the strangest moment of this story, e.g. "The king is hiding inside my mailbag."`);
    const same = before.find((x) => firstWords(x.scenes?.[0]?.text, 2) === firstWords(opening, 2));
    need(!same, `the opening starts with the same two words as "${same?.id}": open it differently`);
    need(!/yesterday, i\b/i.test(opening), `don't open with "Yesterday, I...": it was in every Short`);
    need(!/\bI'?m Pip\b|\bI am Pip\b|\basked (\w+ ){0,3}why\b/i.test(all), `no "I'm Pip" and no "I asked why": both were in every Short and slow the start`);
    const title = story.youtube?.title;
    const clash = before.find((x) => firstWords(x.youtube?.title, 3) === firstWords(title, 3));
    need(!clash, `the title starts with the same three words as "${clash?.youtube?.title}": open it differently`);
    need(!/^why (can|does|do|can't|won't|will) (nobody|no one|anyone|anybody)\b/i.test(String(title ?? "")), `the title may not start "Why can nobody / Why does nobody / Why can't anyone"`);
  } else if (script) {
    const n = story.scenes?.length ?? 0;
    const [W, S, secs] = isShortScript(story) ? [SHORT_WORDS, SHORT_SCENES, "40-50"] : [SCRIPT_WORDS, SCRIPT_SCENES, "70-85"];
    need(totalWords >= W[0] && totalWords <= W[1], `narration is ${totalWords} words; keep it ${W.join("-")} (about ${secs} seconds)`);
    need(n >= S[0] && n <= S[1], `${n} scenes; use ${S.join("-")} (a one-word line is a scene of its own)`);
    if (isShortScript(story)) {
      // Owner decision 2026-12-19: every title began "Why can nobody here...", three a day.
      const title = String(story.youtube?.title ?? "");
      const first3 = (t) => String(t).toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 3).join(" ");
      need(!/^why (can|does|do|can't|won't|will) (nobody|no one|anyone|anybody)\b/i.test(title), `the title may not start "Why can nobody / Why does nobody / Why can't anyone": every title sounded the same. Ask the question a new way, e.g. "What happens if you close an umbrella here? ☂️" (has "${title}")`);
      const recent = readdirSync(join(root, "stories")).filter((x) => /^20\d\d-\d\d-\d\d-.*\.json$/.test(x) && x !== `${story.id}.json`).sort().slice(-7)
        .map((x) => { try { return JSON.parse(readFileSync(join(root, "stories", x), "utf8")).youtube?.title ?? ""; } catch { return ""; } });
      const clash = recent.find((t) => t && first3(t) === first3(title));
      need(!clash, `the title starts with the same three words as a recent title ("${clash}"): open it differently`);
    }
    const plan = story.plan ?? {};
    for (const [key, what] of Object.entries({
      want: "what Pip wants at the start",
      trouble: "how Pip himself breaks the rule or causes the problem",
      stakes: "who loses what, for good, if he doesn't fix it",
      clock: "what is about to happen and when it is too late",
    }))
      need(typeof plan[key] === "string" && plan[key].trim().length >= 15, `plan.${key} is required (15+ characters): ${what}`);
    need(/\b(I|I'm|I'd|I've|my|me)\b/.test((story.scenes?.[0]?.text ?? "").replace(/^[^.!?]*[.!?]/, "")), `scene 1: after the rule, Pip says what HE did to it, e.g. "Yesterday, I closed one."`);
    // The planted detail: the same words before the middle and again near the end.
    const plain = (t) => ` ${String(t ?? "").toLowerCase().replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim()} `;
    const plant = plain(plan.plant);
    const said = (story.scenes ?? []).flatMap((s, i) => (plant.trim() && plain(s.text).includes(plant) ? [i / n] : []));
    need(plant.trim().length >= 4, `plan.plant is required: the 1-4 words planted early that pay off at the end, e.g. "very still"`);
    need(said.some((p) => p <= 0.55), `plan.plant "${plan.plant}" must be said in the first half of the story (it has to be planted before anyone knows why it matters)`);
    need(said.some((p) => p >= 0.65), `plan.plant "${plan.plant}" must come back, in the same words, in the last third: that is the payoff`);
  } else if (growth) {
    // Growth plan 2026-12-12 (owner said yes): every format stopped near 1,000 views at
    // 25-35 s, trending story Shorts run a median 83 s, so test ~45 s first.
    const [minWords, maxWords] = movie ? MOVIE_WORDS : GROWTH_WORDS;
    need(totalWords >= minWords && totalWords <= maxWords, `narration is ${totalWords} words; keep it ${minWords}-${maxWords} (about 45-55 seconds)`);
    need((story.scenes?.length ?? 0) >= 8 && (story.scenes?.length ?? 0) <= 12, `${story.scenes?.length} scenes; use 8-12 for a ~45 s Short`);
  } else {
    // Owner decision 2026-11-29: 45-60 s Shorts were swiped away (Instagram skip 38-43%,
    // ~12 s watched). Short and tight: 25-35 s.
    need(totalWords >= 80 && totalWords <= 115, `narration is ${totalWords} words; keep it 80-115 (about 25-35 seconds once pauses are squeezed)`);
    need((story.scenes?.length ?? 0) <= 9, `${story.scenes?.length} scenes; use 6-9 for a 25-35 s Short`);
  }
  // Owner decision 2026-11-29: open on mystery, with "What if".
  const firstSentence = (story.scenes?.[0]?.text ?? "").match(/^[^.!?]*[.!?]?/)[0].trim();
  // Owner decision 2026-12-04: from 2026-12-05, alternate by day with "In my town, ..."
  // rule-world openings, which kept the most YouTube viewers (60-69% stayed vs 46-51%
  // for "What if"). Odd day of the month = "What if ...?", even day = "In my town, ...".
  const isWhatIf = /^what if\b/i.test(firstSentence) && firstSentence.endsWith("?");
  const isMyTown = /^in (my|our) town\b/i.test(firstSentence);
  if (lean) {
    // Checked above: a different opening every day, not one fixed formula.
  } else if (reach) {
    // Reach plan 2026-12-13: no lead-in. The first words ARE the strange rule.
    need(!/^(in (our|my|this) town|in yapton|here in yapton|what if|i'm pip|i am pip|hi\b|hey\b)/i.test(firstSentence), `start with the strange rule itself, no lead-in (no "In our town", "In Yapton", "What if" or "I'm Pip"): e.g. "Nobody here throws away a single shoe." (has "${firstSentence}")`);
    need(/[.!]$/.test(firstSentence), `the first sentence states the rule as a fact and ends with "." or "!" (has "${firstSentence}")`);
  } else need(isWhatIf || isMyTown, `the first sentence must be a "What if ...?" question or start "In our town, ..." (has "${firstSentence}")`);
  const day = Number(String(story.id ?? "").slice(8, 10));
  // Owner decision 2026-12-11: the "In our town" series. Every Short opens on a strange
  // town rule ("In our town, no one ... because ...") and is told by the channel's one
  // main character, Milo the mailman, in first person. Applies after the first two
  // Shorts of 2026-12-11 and replaces the day alternation.
  const PUBLISHED_BEFORE_SERIES = ["2026-12-11-six-minutes", "2026-12-11-skateboard-mum"];
  const ourTown = /^20/.test(String(story.id ?? "")) && String(story.id) >= "2026-12-11" && !PUBLISHED_BEFORE_SERIES.includes(story.id);
  if (ourTown) {
    if (!reach) need(/^in our town,/i.test(firstSentence), `open with "In our town, ..." and the town's strange rule (has "${firstSentence}")`);
    // Growth plan 2026-12-12: the mailman is Pip of Yapton from 2026-12-13 (same look,
    // new name: another growing channel's strange-rule-town lead is also called Milo).
    const [key, name] = growth ? ["pip", "Pip"] : ["milo", "Milo"];
    const hero = story.cast?.[key];
    need(hero && hero.species === "bean" && hero.color === "#69db7c" && hero.name === name, `the cast needs the main character exactly as "${key}": { "species": "bean", "color": "#69db7c", "name": "${name}" }`);
    if (growth) need(!story.cast?.milo, `the mailman is Pip now: rename cast "milo" to "pip" (name "Pip")`);
    need(story.narrator === "liam", `${name} narrates, so use his voice: "narrator": "liam"`);
    need(story.scenes?.[0]?.speaker === key, `scene 1 needs "speaker": "${key}" (${name} narrates every Short)`);
    for (const s of story.scenes ?? []) {
      need(s.speaker === undefined || s.speaker === key, `scene "${s.id}": the narrator is always ${name} ("speaker": "${key}")`);
      const m = (s.actors ?? []).find((a) => a.who === key);
      if (m) need(m.hat === "🧢", `scene "${s.id}": ${name} always wears his mail cap ("hat": "🧢")`);
    }
    need(movie || (story.scenes ?? []).filter((s) => (s.actors ?? []).some((a) => a.who === key)).length >= 3, `${name} should be on screen in at least 3 scenes: we watch the town through his eyes`);
  }
  if (growth) {
    // Growth plan 2026-12-12: win the first second. The hook card shows the rule itself,
    // something on screen moves while the rule is said, and the last 1.5 s asks for the
    // follow, tied to the next story.
    const keyWords = (t) => new Set((String(t).toLowerCase().match(/[a-z']{3,}/g) ?? []).filter((w) => !["our", "the", "and", "town", "every", "nobody", "everyone", "one"].includes(w)).map((w) => w.slice(0, 4)));
    const ruleWords = keyWords(firstSentence);
    need(movie || [...keyWords(story.hook)].some((w) => ruleWords.has(w)), `the hook card must show the rule from the first sentence (share its key word), e.g. "NO LOCKED DOORS 🚪" for "In our town, nobody locks their door"`);
    const firstWords = new Set(firstSentence.split(/\s+/).map(clean));
    const opener = story.scenes?.[0] ?? {};
    const moves = (opener.actors ?? []).some((a) => (a.action && a.action !== "idle" && (!a.at || firstWords.has(clean(a.at)))) || (a.changes ?? []).some((c) => firstWords.has(clean(c.at))));
    need(movie || moves, `scene 1: something must visibly happen while the rule is said: give an actor an "action" (not idle) with no "at" or with "at" on a word of the first sentence`);
    if (reach) {
      // Reach plan 2026-12-13: the strange thing is already happening at frame 0, not
      // only Pip walking in. Another actor moves from the very first frame (no "at").
      const strange = (opener.actors ?? []).some((a) => a.who !== "pip" && a.action && !["idle", "enter"].includes(a.action) && !a.at);
      need(movie || strange, `scene 1: the strange thing must already be happening at frame 0: give an actor other than Pip an "action" (not idle or enter) with NO "at", e.g. the shoe "float" or "spin"`);
      // Searchable title: the question the Short answers, in plain words.
      const title = String(story.youtube?.title ?? "");
      need(lean || /\?/.test(title) && !/^(in (our|my) town|what if)/i.test(title), `the YouTube title is the question the Short answers, in plain searchable words, ending with "?": e.g. "Why does nobody here throw away a single shoe? 👟" (has "${title}")`);
      need([...keyWords(title)].some((w) => (lean ? keyWords((story.scenes ?? []).map((x) => x.text).join(" ")) : ruleWords).has(w)), `the YouTube title must use the rule's own key word from the first sentence, so people searching for it find it`);
      // Shares: the description sends it to a kind of person, the comment asks who.
      need(/^send this to /i.test(String(story.youtube?.description ?? "")), `the description starts "Send this to ..." and names the kind of person the rule is about, e.g. "Send this to the friend who always loses one sock."`);
      need(/^who\b/i.test(String(story.comment ?? "").trim()) && /\?/.test(String(story.comment ?? "")), `"comment" asks who the viewer knows, e.g. "Who do you know who would break this rule first? 👟"`);
      // Loop: the last line is unfinished and runs straight back into the first line.
      const last = story.scenes?.at(-1) ?? {};
      const ending = String(last.text ?? "").trim().toLowerCase().replace(/["”'’]+$/, "").replace(/(\.\.\.|…|—|-|,)$/, "").trim();
      const endsOpen = (script && /(\.\.\.|…)["”']*$/.test(String(last.text ?? "").trim())) || (!/[.!?]$/.test(ending) && LOOP_ENDS.some((e) => ending.endsWith(` ${e}`) || ending === e));
      need(lean || endsOpen, `loop ending: the last line stops on unfinished words that run straight into the first line when the Short restarts, e.g. "...and that's why…" before "Nobody here throws away a single shoe." End on one of: ${LOOP_ENDS.join(", ")} (no full stop)`);
      need(last.catchphrase === undefined, `loop ending: no catchphrase on the last scene, so the Short restarts straight into the rule`);
    }
    need(movie || typeof story.followCard === "string" && story.followCard.length >= 8 && story.followCard.length <= 40 && /follow/i.test(story.followCard), `"followCard" is required (8-40 characters with FOLLOW), shown over the last 1.5 s: e.g. "FOLLOW FOR TOMORROW'S STORY 🗣️"`);
  }
  if (String(story.id ?? "") >= "2026-12-05" && day && !ourTown) {
    need(
      day % 2 === 1 ? isWhatIf : isMyTown,
      day % 2 === 1
        ? `odd day of the month: open with a "What if ...?" question (has "${firstSentence}")`
        : `even day of the month: open with "In my town, ..." (has "${firstSentence}")`,
    );
  }
  // Owner decision 2026-11-29: no loop ending; the last line is the final punchline,
  // never a repeat of the opening.
  const lastText = (story.scenes?.at(-1)?.text ?? "").toLowerCase();
  const openingWords = firstSentence.toLowerCase().replace(/^(what if|in (my|our) town,?)\s+/, "").split(/\s+/).slice(0, 4).join(" ");
  if (!reach) need(!openingWords || !lastText.includes(openingWords), "the last scene repeats the opening (a loop): end on the final punchline instead");
  // Owner decision 2026-12-11: show what the line says as a real, smooth action,
  // never a vibrating character. A line about falling needs a body that falls; a
  // line about crying needs tears. "shake" is only for a "no" head-shake.
  if (!movie && String(story.id ?? "") >= "2026-12-11" && !["2026-12-11-six-minutes", "2026-12-11-skateboard-mum"].includes(story.id)) {
    for (const s of story.scenes ?? []) {
      const acts = (s.actors ?? []).map((a) => a.action);
      const said = String(s.text ?? "").toLowerCase();
      if (/\b(fell|falls|falling|fall|tripped|trips|slipped|slips|tumbled|crashed)\b/.test(said))
        need(acts.some((a) => ["trip", "slip", "faint", "fall"].includes(a)), `scene "${s.id}" says someone falls: give that actor "action": "trip" (forward), "slip" (backward) or "faint", with "at" on the falling word`);
      if (/\b(cried|cries|crying|cry|tears|wept|sobbed)\b/.test(said))
        need(acts.includes("cry"), `scene "${s.id}" mentions crying: give that actor "action": "cry" with "at" on that word`);
      need(acts.filter((a) => a === "shake").length <= 1, `scene "${s.id}" has more than one "shake": shake is only a single "no" head-shake; use nod, turn, jump or a mood change instead`);
    }
  }
  // Owner decision 2026-12-10: open and close curiosity loops. Every scene but the
  // last answers the previous question and opens a new "wait, what?" one, written in
  // "opens"; the last scene closes the final loop ("closes"). Enforced from 2026-12-11.
  // Scripts from 2026-12-14 use "plan" (trouble, stakes, clock, planted detail) instead.
  if (!script && (String(story.id ?? "") >= "2026-12-11" || String(story.id ?? "").startsWith("model-"))) {
    const scenes = story.scenes ?? [];
    const opens = scenes.slice(0, -1).map((s) => (typeof s.opens === "string" ? s.opens.trim() : ""));
    scenes.slice(0, -1).forEach((s, i) =>
      need(opens[i].length >= 8 && opens[i].length <= 120 && opens[i].endsWith("?"), `scene "${s.id}": "opens" must be the new question this line leaves the viewer with (8-120 characters, ends with "?")`),
    );
    need(new Set(opens.map((q) => q.toLowerCase())).size === opens.length, `every scene's "opens" question must be different: each line opens a NEW loop`);
    const last = scenes.at(-1) ?? {};
    need(typeof last.closes === "string" && last.closes.trim().length >= 8, `the last scene needs "closes": the answer it finally gives (8+ characters)`);
    need(last.opens === undefined, `the last scene closes the final loop: no "opens" on it`);
    // Owner, 2026-12-10: the loops must CONNECT. Each new question grows out of the
    // line before, so the next line must answer it (shares a key word with it), and the
    // ending must land back on the opening question (shares a key word with scene 1).
    const STOP = new Set("about after again also because been before being could does doing every from have just like made make more never only over really same some still that their them then there these they this those very want what when where which while whole will with would your into once even here".split(" "));
    const keys = (t) => new Set((String(t).toLowerCase().match(/[a-z']{4,}/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.replace(/'s$/, "").slice(0, 4)));
    const shares = (a, b) => { const kb = keys(b); return [...keys(a)].some((k) => kb.has(k)); };
    scenes.slice(0, -1).forEach((s, i) =>
      need(!opens[i] || shares(opens[i], scenes[i + 1]?.text), `scene "${s.id}" opens "${opens[i]}" but the next line ("${scenes[i + 1]?.text}") doesn't answer it: the next line must pick up that exact question (share its key word), or the loops stop connecting`),
    );
    need(!last.closes || shares(`${last.closes} ${last.text}`, scenes[0]?.text), `the ending doesn't land back on the opening: the last line must answer scene 1's question (share its key word, e.g. the same object or person), not open something new`);
  }
  const phraseScenes = (story.scenes ?? []).filter((s) => s.catchphrase !== undefined);
  for (const s of phraseScenes) need([true, "before", "after"].includes(s.catchphrase), `scene "${s.id}": catchphrase must be true, "before" or "after"`);
  if (lean) need(phraseScenes.length === 0, `no catchphrase: it cost over a second and sat in every Short`);
  else if (script) need(phraseScenes.length === 1 && phraseScenes[0].catchphrase === "after" && (story.scenes ?? []).indexOf(phraseScenes[0]) <= 3, `"catchphrase": "after" goes on exactly one scene: the one where Pip introduces himself (within the first 4)`);
  need(phraseScenes.length <= 2, `catchphrase is on ${phraseScenes.length} scenes; use it at most twice (the first scene and the last)`);
  const ids = new Set();
  for (const s of story.scenes ?? []) {
    const where = `scene "${s.id}"`;
    need(!ids.has(s.id), `${where}: duplicate id`);
    ids.add(s.id);
    const spoken = new Set((s.text ?? "").split(/\s+/).map(clean));
    const words = (s.text ?? "").split(/\s+/).length;
    const [least, most] = script ? [1, 24] : [5, 22];
    need(words >= least && words <= most, `${where}: text should be ${least}-${most} words, has ${words}`);
    need(movie || SETTINGS.includes(s.setting), `${where}: setting must be ${SETTINGS.join("|")}`);
    need(movie || LIGHTS.includes(s.light), `${where}: light must be ${LIGHTS.join("|")}`);
    const word = (w, label) => w === undefined || need(spoken.has(clean(w)), `${where}: ${label} "${w}" is not a word in the text`);
    const castKey = (k, label) => need(story.cast?.[k], `${where}: ${label} "${k}" is not in cast`);
    for (const a of s.actors ?? []) {
      castKey(a.who, "actor");
      need(typeof a.x === "number", `${where}: actor ${a.who} needs numeric x`);
      need(!a.mood || MOODS.includes(a.mood), `${where}: mood must be ${MOODS.join("|")}`);
      need(!a.action || ACTIONS.includes(a.action), `${where}: action must be ${ACTIONS.join("|")}`);
      word(a.at, "at");
      for (const ch of a.changes ?? []) {
        word(ch.at, "changes.at");
        need(!ch.mood || MOODS.includes(ch.mood), `${where}: change mood must be ${MOODS.join("|")}`);
      }
    }
    if (s.focus) castKey(s.focus, "focus");
    if (s.speaker) castKey(s.speaker, "speaker");
    if (s.crowd) {
      castKey(s.crowd.who, "crowd.who");
      word(s.crowd.until, "crowd.until");
    }
    if (s.drop) {
      word(s.drop.at, "drop.at");
      need((s.actors ?? []).some((a) => a.who === s.drop.to), `${where}: drop.to "${s.drop.to}" is not an actor in this scene`);
    }
    if (s.burst) word(s.burst.at, "burst.at");
    word(s.flash, "flash");
    for (const st of s.stickers ?? []) word(st.word, "sticker");
    for (const e of s.effects ?? []) need(EFFECTS.includes(e), `${where}: effect "${e}" must be ${EFFECTS.join("|")}`);
    need(!s.sfx || SFX.includes(s.sfx), `${where}: sfx must be ${SFX.join("|")}`);
  }
  if (movie && story.id) {
    const file = filmPath(story.id);
    need(existsSync(file), `every Short is a movie now: draw its film in src/movie/films/${story.id}.tsx (STORY_GUIDE.md, THE MOVIE STYLE)`);
    if (existsSync(file)) {
      const code = readFileSync(file, "utf8");
      need(/export const film\b/.test(code), `src/movie/films/${story.id}.tsx must "export const film: Film"`);
      for (const s of story.scenes ?? []) need(new RegExp(`^\\s*["']?${s.id}["']?: \\(`, "m").test(code), `the film has no shot for scene "${s.id}": add "${s.id}: (c) => ..." to shots`);
    }
  }
  return errors;
};

const storyPath = join(root, storyArg);
const spec = JSON.parse(readFileSync(storyPath, "utf8"));
const errors = validate(spec);
const movie = isMovieStory(spec);
if (errors.length) {
  console.error(`Story has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`✓ ${spec.id} is valid`);
if (movie) {
  // The list of films Remotion loads, then a type check, so a typo in the new film shows here.
  const ids = readdirSync(FILMS).filter((f) => f.endsWith(".tsx")).map((f) => f.slice(0, -4)).sort();
  writeFileSync(
    join(FILMS, "index.ts"),
    `// Written by scripts/make.mjs: one line per film in this folder. Don't edit by hand.\nimport type { Film } from "../kit";\n${ids.map((id, i) => `import { film as f${i} } from "./${id}";\n`).join("")}\nexport const films: Record<string, Film> = {\n${ids.map((id, i) => `  "${id}": f${i},\n`).join("")}};\n`,
  );
  run("npx", ["tsc", "--noEmit"]);
  console.log("✓ The film's code is valid");
}
if (process.argv.includes("--check")) process.exit(0); // validate only: no voice, no render

// Voice chain so a Short always gets made: ElevenLabs (when a key is set and
// it has credits) → Kokoro, a free natural-sounding voice → Piper, a free
// robotic one → the Windows voice as a last resort on a PC. Exit 4 = no voice.
const storyArgPath = relative(root, storyPath);
const windowsVoice = () => {
  if (process.platform !== "win32") {
    console.error("✗ No voice available: ElevenLabs, Kokoro and Piper all failed. Skipping this Short.");
    process.exit(4);
  }
  run("powershell", ["-ExecutionPolicy", "Bypass", "-File", "scripts/voiceover.ps1", "-StoryPath", storyArgPath]);
};
const freeVoice = () => {
  const kokoro = spawnSync("node", ["scripts/voiceover-kokoro.mjs", storyArgPath], { cwd: root, stdio: "inherit" });
  if (kokoro.status === 0) return;
  console.warn("⚠ Kokoro voice failed — trying the Piper voice");
  const piper = spawnSync("node", ["scripts/voiceover-piper.mjs", storyArgPath], { cwd: root, stdio: "inherit" });
  if (piper.status !== 0) {
    console.warn("⚠ Piper voice failed — trying the Windows voice");
    windowsVoice();
  }
};
if (process.argv.includes("--windows-voice")) {
  windowsVoice();
} else if (process.argv.includes("--free-voice") || !elevenLabsKey()) {
  freeVoice();
} else {
  const eleven = spawnSync("node", ["scripts/voiceover-elevenlabs.mjs", storyArgPath], { cwd: root, stdio: "inherit" });
  if (eleven.status === 2) {
    console.warn("⚠ ElevenLabs unavailable (out of credits or key problem) — using the free Kokoro voice");
    freeVoice();
  } else if (eleven.status !== 0) {
    process.exit(eleven.status ?? 1);
  }
}
const timing = JSON.parse(readFileSync(join(root, "src/generated", `${spec.id}.json`), "utf8"));
const byId = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
// Squeeze the voice's dead air out of every scene and add the catchphrase.
// A movie plays the catchphrase itself, with Pip in close-up. Movies before 2026-12-26 keep
// the voice's natural pauses.
const fast = isFastStory(spec);
const phrase = movie ? null : catchphrase(root);
const usesPhrase = phrase && spec.scenes.some((s) => s.catchphrase !== undefined);
const story = {
  ...spec,
  keywords: usesPhrase ? [...new Set([...spec.keywords, ...phrase.words.map((w) => clean(w.word))])] : spec.keywords,
  scenes: spec.scenes.map((s) => {
    const voiced = { ...s, file: byId[s.id].file, duration: byId[s.id].duration, words: byId[s.id].words };
    if (movie && !fast) return voiced;
    try {
      if (fast) return { ...tightenScene(root, voiced, null, FAST_PAUSE), tail: FAST_TAIL };
      const tight = tightenScene(root, voiced, phrase);
      if (phrase && s.catchphrase !== undefined) tight.stickers = [...(s.stickers ?? []), { word: phrase.words[0].word, emoji: phrase.emoji }];
      return tight;
    } catch (err) {
      console.warn(`⚠ Couldn't tighten scene "${s.id}" (${err.message}); keeping its pauses`);
      return voiced;
    }
  }),
};
const voiceSeconds = story.scenes.reduce((n, s) => n + s.duration, 0);
console.log(`✓ ${movie && !fast ? "Voice" : "Tightened voice"}: ${voiceSeconds.toFixed(1)} s of narration${usesPhrase ? " (with catchphrase)" : ""}`);
if (isLeanStory(spec)) {
  const total = movieSeconds(story.scenes);
  console.log(`✓ Finished video: ${total.toFixed(1)} s`);
  if (total > LEAN_MAX_SECONDS) {
    console.error(`✗ The finished video would be ${total.toFixed(1)} s; the limit is ${LEAN_MAX_SECONDS} s (owner decision 2026-12-22). Cut about ${Math.ceil((total - LEAN_MAX_SECONDS) * 3) + 2} words and run again.`);
    process.exit(6);
  }
  if (total < (fast ? 23 : 28)) console.warn(`⚠ The finished video would be ${total.toFixed(1)} s; a queued script may be 23-29 s, a new one should be 30-${LEAN_MAX_SECONDS} s`);
}
const [minS, maxS] = fast ? [18, 34] : isLeanStory(spec) ? [22, 34] : isShortScript(spec) ? [38, 54] : isScriptStory(spec) ? [64, 90] : movie ? [38, 56] : isGrowthStory(spec) ? [38, 52] : [24, 37];
if (voiceSeconds < minS || voiceSeconds > maxS) console.warn(`⚠ Narration is ${voiceSeconds.toFixed(1)} s; aim for ${minS + 1}-${maxS - 2} s (add or cut a beat)`);
const props = JSON.stringify({ story }, null, 2);
const propsPath = join(root, "src/generated", `${spec.id}.props.json`);
writeFileSync(propsPath, props);
if (!movie) writeFileSync(join(root, "src/generated/preview.props.json"), props); // the old engine's Studio default

const outDir = join(root, "out/shorts", spec.id);
mkdirSync(join(outDir, "stills"), { recursive: true });
const propsArg = `--props=${relative(root, propsPath)}`;

// Stills spread across the video for a quick visual review.
const seconds = story.scenes.reduce((sum, s) => sum + Math.min(s.duration, (s.words.at(-1)?.start ?? s.duration) + 0.7), 0);
const stills = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map((p) => Math.floor(seconds * 30 * p));
// One picture per second of a finished film, 8 to a sheet, to look the whole film over.
const BLANK_LIMIT = 30; // our emptiest shots measured 28-33%, full ones 5-19%
const contactSheets = async (mp4) => {
  const frames = join(outDir, "frames");
  for (const d of [frames, join(outDir, "stills")]) {
    rmSync(d, { recursive: true, force: true });
    mkdirSync(d);
  }
  run("npx", ["remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-r", "1", relative(root, join(frames, "%03d.png"))]);
  const { default: sharp } = await import("sharp");
  const shots = readdirSync(frames).sort();
  for (let i = 0; i < shots.length; i += 8) {
    const tiles = await Promise.all(shots.slice(i, i + 8).map(async (f, k) => ({ input: await sharp(join(frames, f)).resize(400, 711).toBuffer(), left: (k % 4) * 405, top: Math.floor(k / 4) * 716 })));
    await sharp({ create: { width: 1620, height: 1432, channels: 3, background: "#fff" } }).composite(tiles).jpeg({ quality: 85 }).toFile(join(outDir, "stills", `sheet-${String(i / 8 + 1).padStart(2, "0")}-from-${i}s.jpg`));
  }
  // Blank or still pictures (owner, 2026-12-22: "our videos has gone so blank").
  const grey = await Promise.all(shots.map((f) => sharp(join(frames, f)).resize(108, 192).greyscale().raw().toBuffer()));
  const flat = grey.map((b) => {
    let n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) {
      let lo = 255, hi = 0;
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const v = b[(y * 12 + j) * 108 + x * 12 + i]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (hi - lo < 25) n++;
    }
    return Math.round((100 * n) / 144);
  });
  const blank = flat.flatMap((p, i) => (p > BLANK_LIMIT ? [`${i}s (${p}%)`] : []));
  if (blank.length) console.warn(`⚠ BLANK pictures, more than ${BLANK_LIMIT}% bare wall, sky or floor: ${blank.join(", ")}. Move the camera closer or fill the set.`);
  const still = grey.flatMap((b, i) => (i && b.reduce((n, v, k) => n + Math.abs(v - grey[i - 1][k]), 0) / b.length < 2 ? [`${i}s`] : []));
  if (still.length) console.warn(`⚠ STILL pictures, almost the same as the second before: ${still.join(", ")}. Make something happen there.`);
  console.log(`✓ ${shots.length} pictures, about one per second, on the sheets in ${relative(root, join(outDir, "stills"))}`);
};
if (movie && stillsOnly) {
  const draft = relative(root, join(outDir, "draft.mp4"));
  run("npx", ["remotion", "render", "StoryMovie", draft, "--scale=0.4", propsArg, "--log=error"]);
  await contactSheets(draft);
} else if (!movie) for (const f of stills) {
  run("npx", ["remotion", "still", "StoryShort", relative(root, join(outDir, "stills", `f${f}.png`)), `--frame=${f}`, "--scale=0.4", propsArg, "--log=error"]);
}

const yt = spec.youtube;
writeFileSync(join(outDir, "upload.txt"), `${yt.title}\n\n${yt.description}\n\n${yt.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ")}\n`);

// Renders one composition, then normalizes loudness to YouTube's reference
// (-14 LUFS) so it is never quieter than the videos around it in the feed.
const renderVideo = (composition, name, extra = []) => {
  const mp4 = relative(root, join(outDir, `${name}.mp4`));
  const raw = relative(root, join(outDir, `${name}.raw.mp4`));
  run("npx", ["remotion", "render", composition, raw, propsArg, "--log=error", ...extra]);
  try {
    run("npx", ["remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", mp4]);
    rmSync(join(root, raw));
  } catch {
    console.warn("⚠ Loudness step failed; keeping the unnormalized render");
    renameSync(join(root, raw), join(root, mp4));
  }
};

if (!stillsOnly && movie) {
  // One full-screen film for YouTube and Instagram alike.
  renderVideo("StoryMovie", `${spec.id}.ig`);
  await contactSheets(relative(root, join(outDir, `${spec.id}.ig.mp4`)));
} else if (!stillsOnly) {
  // YouTube: the story on top, gameplay below.
  renderVideo("StoryShort", spec.id);
  // Instagram: the story alone, full screen (owner's choice, 2026-11-26).
  // Draws the scene three times per frame (sky and ground bleed), so it ran out
  // of memory at full concurrency on a 16 GB PC: render it with 2 tabs.
  renderVideo("StoryFull", `${spec.id}.ig`, ["--concurrency=2"]);
}
console.log(`✓ Done: ${relative(root, outDir)}`);
