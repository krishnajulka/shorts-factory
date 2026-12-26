# Writing a story Short

**Read "OWNER DECISION 2026-12-22" first: from 2026-12-23 it wins over everything below it.
Then read "THE MOVIE STYLE" for how to draw and film.**

Each Short is one JSON file in `stories/<id>.json`. `node scripts/make.mjs stories/<id>.json`
turns it into `out/shorts/<id>/<id>.mp4` (plus preview stills and `upload.txt`).
**Model story:** `stories/2026-12-14-red-umbrella.json`. Read it before writing.

## Why the format changed (2026-11-24)

For 80 Shorts the channel stalled at about 1,000 views each: YouTube's first test
audience. Our old template was a counter (Monday, Tuesday...), a calm payoff and "Ben
never learns", in 25-second kid stories, and it never made people rewatch, share or
argue. The channels breaking out in our exact style (bean-body cartoon characters,
narration, captions) post 45-75 second stories with one recipe. Ricks Clips got 167M
views on 15 Shorts with it; GreenBroRants got a 6.35M median with first-person
"rule world" stories. Use this recipe for every Short.

## OWNER DECISION 2026-12-22: 30-35 SECONDS, A DIFFERENT STORY EVERY DAY, NO BLANK PICTURES

| Posted | Length | Median views | Stayed |
|---|---|---|---|
| Dec 6-12 | 33 s | 1,032 | 51% |
| Dec 14-16 | 84 s | 655 | 59% |
| Dec 17-19 | 84 s | 162 | 49% |

Views fell when the videos got long, and again once every Short opened "Nobody here may ...
Yesterday, I ...", "I'm Pip, the mailman. I asked why." The timing fits; it is not proven. The
"~45 s" cut still came out at 52-56 s. The owner also said the videos "has gone so blank".

### The rules (from 2026-12-23; `make.mjs` enforces 1 to 4)

1. **No silent gaps (owner, 2026-12-26: the videos felt slow; from 2026-12-27).** A third of a
   35 s Short was silence, about a second after every line. `make.mjs` now cuts it by itself:
   the next line comes about a third of a second later. The voice is never sped up. So:
   - **A new script: 100-115 words, 10-13 scenes**, which comes out at 30-35 s. Use the extra
     words for one more try or problem, never for explaining. At most 35 s, or `make.mjs` stops.
   - **A script already in the queue** (70-90 words) stays word for word and comes out at
     23-29 s. That is fine: don't pad it.
   - **In the film, the cut comes 0.1 s after the line ends (`c.dur`)**, so every action must
     happen while the line is being said. Only the last line has an extra second for a reaction.
2. **A different kind of story every day.** `plan.kind` is one of bet, plan, secret, contest,
   chase, mixup, mystery, favour, prank, rescue, and not one used in the last 3 Shorts.
   No town-rule stories ("Nobody here may ...").
3. **Open on the strangest moment, already happening.** The first sentence (10 words or fewer)
   makes a stranger say "wait, what?". No "Yesterday, I", no "I'm Pip", no "I asked why", no
   catchphrase. Nobody is introduced: his cap and mailbag show who he is.
4. **`plan`** has kind, trouble, stakes, clock and payoff. No `want` or `plant` needed, and no
   loop ending needed. End on the surprise or the funniest line, then stop.
5. **A stranger must follow it on the first watch.** Whole, plain sentences. One problem, at most
   3 characters, no names to remember except the king and the baker, no flashback. "Twelve
   scarves. Something went tap." was impossible to follow. Tell the story in three sentences
   first; if that is confusing, pick another story.
6. **Make them feel something**: laugh out loud, or a lump in the throat. Pip gets in deeper
   because of who he is (loud, nosy, can't stop talking). Every line makes things worse or
   funnier. Never a museum label ("It rings once a year, at noon. Nobody lifts it.").

### Fewer swipes: how the story starts (owner, 2026-12-23: "focus on decreasing the swipe rate and make more good scripts")

**First look in `stories/QUEUE.md`: make the first READY script there, word for word.** These rules
are how those were written and how to write new ones when the queue is empty.

What our own numbers say (121 Shorts with 300+ views; "stayed" = did not swipe; formats and dates
differ, so these are signs, not proof): small sibling pranks 39%, a named stranger 48%, a town
rule 54%, "I" in the first sentence 53%. Stories about money or public shame got the most likes
per view. The first two 30-35 s Reels were skipped by 39% and 36%, against about 27% before:
an odd sight alone ("The wedding cake just sneezed") may not be enough. Narrated Shorts with
0.7-3 million views that we read open on an ordinary person being wronged or embarrassed.

1. **The first sentence is a problem anyone has had, made ridiculous, and it is happening to Pip:**
   cheated, blamed, caught, broke, embarrassed. A listener should think "what would I do?"
   "My neighbour sold my house while I was inside." Not a strange object. Not scenery.
2. **By the end of the second line we know what he loses.** His house, his job, jail. In plain words.
3. **The first frame already shows the trouble, with the sound off.** Pip's face is big and in the
   trouble (not calm, not entering), and one object explains it. Never start on an empty place.
4. **Somebody is being unfair or is about to be found out**, so the viewer stays to see them get it.
5. **Try, fail, try, fail**, each try sillier than the last. Three quick ones beat one long one.
6. **The last line is the best line**, said by a character, and it flips something said earlier.
   Stop there. If a viewer could guess it halfway, change it.
7. Read it aloud once. Cut any line that would not be missed.

### No blank pictures

Our frames were mostly one character standing in front of a bare wall, with the top half empty.

- **Fill the frame.** Someone or something important fills at least half of it. The top half
  always has something that matters: a balcony, a crowd in windows, a falling thing, a face.
- **Three layers in wide shots:** something big near the lens (a shoulder, a curtain, a mailbag),
  the action, and a busy place behind it (shop fronts, washing lines, stalls, people doing things).
- **Every line has a physical event you could follow with the sound off:** something breaks,
  flies, falls, spills, chases, hides, or someone's face changes completely. Never "stands and talks".
- **Reactions:** at least two characters in most shots, reacting differently. Big poses: lean,
  jump, duck, run (`rot`, `y`, `step`, `mood`).
- **A cut or a new event about every 2 seconds.**
- After the draft, `make.mjs` lists BLANK and STILL seconds. Fix each one or say why it is right.

These replace movie-style rules 4 and 6 (2 or 3 rich places beat 4 bare ones; no loop shot needed)
and the catchphrase in rule 1. All the other movie-style rules stay.

### What a script should feel like (an example only: never make this one)

> The king is hiding inside my mailbag. / His birthday speech is in ten minutes, and he's lost
> his voice. / I'm the loudest man in Yapton. / So the king stood on his balcony and moved his
> lips. / I hid behind the curtain and yelled. / The whole town cheered. / So I kept going. / I
> gave away his horse. I gave away his boat. / Then the wind took the curtain. / The king stared
> at me. And he laughed so hard, his voice came back. / His first words? "I want my horse back."

### The test

Dec 23 to 27, one Short a day. **Judge on 2026-12-30** (48 h of data each): median views against
1,032 and 162, then stayed %. Back near 1,000: length or repetition was the problem, so keep
this. Not back: the cause is the channel or the look, so tell the owner and test that next.

## OWNER DECISION 2026-12-19: SHORTER, ONE A DAY, NEW TITLES (overrides the lengths below)

The ~80 s scripts held people better at the start (53-63% stayed, up from ~50%), but viewers
watched only 40-59 s, so most left before the payoff. Views fell from ~1,000 a Short to 300-700,
and the Shorts from Dec 17-19 got 22-560. The owner said yes to three changes:

1. **About 45 seconds: 120-150 words, 10-16 scenes** (narration 40-50 s). Keep all eight beats
   below, but squeeze them: beat 2 is one line, beat 6 (the past) is 3-4 short lines, beat 7 has
   one failed try, not two. The payoff must land by about 40 s.
2. **One Short a day**, not three.
3. **Every title is asked a new way.** Never start with "Why can nobody here", "Why does nobody
   here" or "Why can't anyone". The first three words may not match any of the last seven
   titles. Still a plain, searchable question with the rule's key word, ending in "?" and an
   emoji: "What happens if you close an umbrella here? ☂️", "Who is the town's ice house for? 🧊",
   "Should I have eaten the burned loaf? 🍞".

`make.mjs --check` enforces 1 and 3 for every story dated 2026-12-20 or later.

## OWNER DECISION 2026-12-14: THE SCRIPT (overrides every story rule below)

The owner asked why our scripts were so bad, watched "The Street of Open Umbrellas" and said
to write them like that one from now on. **Model:** `stories/2026-12-14-red-umbrella.json`
and its film `src/movie/films/2026-12-14-red-umbrella.tsx`. Read both completely before
writing. How a Short LOOKS is still THE MOVIE STYLE below.

**What was wrong:** Pip only watched, nothing could be lost, the rule was explained to the
viewer, and the answer was always "they were being kind". The animated story Shorts with
1.4M to 3.7M views that we read do the opposite: the storyteller is in trouble, something big
can be lost, it gets worse against a clock, and a small detail from early on returns at the end.

### The eight beats (from 2026-12-20: 120-150 words, 10-16 scenes, about 45 seconds; the model is longer)

1. **The rule, and Pip breaks it.** Two short sentences: "Nobody here may ever close an
   umbrella. Yesterday, I closed one." The second says what HE did. Never "In our town".
2. **The strange place**, with one exact number and no reason: "Nine hundred umbrellas hang
   over Market Street. Sun, rain, snow. Always open."
3. **Pip asks, and is refused.** "I'm Pip, the mailman." Someone who knows won't tell him, in a
   funny line that fits his big mouth. The catchphrase goes on this scene.
4. **The mistake**, for a small human reason, done in one action and one sound: "So I shut it.
   Click." Then everyone reacts as if something terrible happened, and nobody says why.
5. **The clock starts.** "The six o'clock train," she whispered. And she ran.
6. **The past, as a little film of its own.** Not "they do it because...": show the day it
   began, one action per sentence, ending on the cruel turn ("So did she." "It left."). The
   **plant** is said here: "find my red umbrella, and stand very still."
7. **Pip sees what his mistake is doing, right now**, and tries to undo it. It fails first
   (stuck), the clock gets louder (the whistle), then he does it with something only he has
   (his mailbag).
8. **The payoff, quiet.** The plant comes back in the same words, now as an action: "He walked
   under it, and stood very still." One short line of dialogue that is NOT about feelings
   ("You're late," she said.). Then the loop line, which runs back into the rule.

### How every line is written

- **Say what happened, never what it means.** No "because", "you see", "that's why they" or
  "it turns out" to explain the secret. No "she loved him", no "kindness". If viewers can work
  it out from two pictures, don't say it.
- **Short lines at the big moments.** Three to eight words when it hurts or when it turns. A
  one-word line ("Red.") is a scene of its own, so it gets its own picture and a breath.
- **Each line causes the next one.** Between any two lines you can say "so" or "but", never
  "and then".
- **Exact, ordinary things**: a tulip, a mailbag, bread, the six o'clock train.
- **One joke early, none after the clock starts** until the last line of dialogue.
- **Nobody is evil and nothing is magic.** The trouble is a small mistake with a big cost. No
  death and no illness, as before.
- **No lucky coincidence saves them.** A coincidence may start the trouble, never fix it.
- Read it aloud with no pictures. If a line can go and the story still works, cut it.

### Not the same story again

The model is a skeleton, not a plot. **Never again: an umbrella, a lost child, a train, "find
my ... and stand still", thirty years of waiting.** Change who is hurt, what is at stake, what
the clock is and what Pip did. Some different troubles: he delivered the letter that must never
be delivered; he fixed the bell that must stay broken; he told the one secret; he sat in the
kept chair; he opened the shop on the closed day; he said the name nobody says. Some different
things to lose: a friendship, a job, a wedding, a home, a last chance to say sorry, a dog, a
place in a race, a whole town's trust in Pip. Some different clocks: the tide, a wedding
starting, a shop closing, a candle burning down, a truck leaving, the last bus, snow coming,
someone walking up the stairs. The reason is not always an old sadness: it can be a promise, a
trick, a debt, a joke that got too big or a secret plan. LOG.md shows what is used up.

### In the story file

- `"plan"` replaces `opens` and `closes` (don't write those). Fill it in first:
  `want`, `trouble` (what Pip did), `stakes` (who loses what, for good), `clock`, and
  `plant`: the 1-4 words that are said in the first half and again, the same, in the last third.
- `"catchphrase": "after"` goes on the scene where Pip introduces himself, not on scene 1.
- The last line ends with "..." and runs straight into the rule: "So I don't care how sunny it
  gets..." → "Nobody here may ever close an umbrella."
- Still enforced from the reach rules: rule first (10 words or fewer), title = the question,
  "Send this to ...", a comment that starts with "Who".

### Score it before you draw anything

Write the whole script for the best 2 of your 5 premises, then score each 1-5 and draw only
the winner, and only if nothing is under 4. Rewrite until it is.
**Trouble** (is Pip in it up to his neck by scene 4?) · **Stakes** (could someone lose
something for good?) · **Clock** (would a viewer at the halfway point need to see the end?) ·
**Payoff** (does the plant come back and mean something new?) · **Plain words** (no explaining,
no lesson) · **Fresh** (nothing like the model or LOG.md).

### Film notes from the model

- Give the person we must recognise years later one unmistakable thing (the son's yellow scarf).
- The important object has a colour nothing else has: one red umbrella among twenty-seven.
- `c.at("word")` finds the FIRST time a word is said in that line. If the word comes twice
  ("I climbed. ... I hit it"), time the action on a different word.
- The eyes look for the thing: cut blue, yellow, green, then hold on the closed red one.

Judged early, on 2026-12-19: the ~80 s scripts lost most viewers before the payoff (see the
2026-12-19 decision above). Judge the ~45 s cut on 2026-12-27: views per Short, stayed %, and
the share who watch to the end.

## OWNER DECISION 2026-12-13 (evening): THE MOVIE STYLE, AND ONLY THE MOVIE STYLE (overrides everything below)

The owner watched "The Fence of Lone Shoes" movie and said: "from now on we have to make
videos like these only, make it the guideline". Every Short from **2026-12-14** is a small
animated film like that one: full screen, a drawn set for each place, a moving camera,
close-ups and a cut on each line. No split screen, no gameplay bottom, no emoji scenery, no
hook card, no follow card. `scripts/make.mjs` enforces it: a story without a film is refused.

**Models:** `src/movie/films/2026-12-14-red-umbrella.tsx` (newest, read it completely) and
`src/movie/films/2026-12-13-lone-shoes-movie.tsx`.

### The two files of a Short

1. `stories/<id>.json`: `"format": "movie"`, plus id, title, youtube, logline, comment,
   plan, narrator, music, keywords, cast and scenes. A scene is only `id`, `text`,
   `speaker` and, where Pip introduces himself, `"catchphrase": "after"`. Ids are
   single lowercase words. No setting, light, actors, stickers, hook, followCard or bottom.
2. `src/movie/films/<id>.tsx`: exports `film` with `shots` (one function per scene id) and
   `beats` (sounds on words). Any new place or object is drawn in this file, as SVG.
   `make.mjs` writes `films/index.ts` by itself. Never change `kit.tsx`, `sets.tsx`,
   `StoryMovie.tsx` or an older film for a new story.

### The story

THE SCRIPT above. Still holds from below: Pip of Yapton (the biggest yapper in town), voice
liam, rule first with no lead-in, believable hidden reason, loop ending, question title,
"Send this to ...", a "Who ..." comment, at most 3 Shorts and 2 Reels a day. Scene 1 has up to
20 words. Choose a rule you can SHOW: a place with one strange thing in it (a fence of shoes).

### How to film it

The world is 2400 wide, feet stand on `GROUND` (1420), the frame is 1080 x 1920. `cam` is the
world point in the middle of the frame and the zoom: 1.0 shows a whole street, 2-2.5 one
person, 3+ a face or an object. The frame shows 1080 / z by 1920 / z of the world.

1. **Frame 0 is a close-up of the strange thing, already moving**, then the camera pulls back
   to show the whole place. After he introduces himself, Pip shouts the catchphrase into the lens.
2. **Cut or move on every line.** The camera never stands still: `lerpCam` with `ease`.
   A line with two facts gets two shots, cut on the word (`c.at("word", fallback)`).
3. **Show exactly what the line says, when it is said.** Time every action with `c.at`. If a
   boot goes under a coat, it must leave on "boot" and be gone on "coat", not before.
4. **At least 4 different places** in a film, at least 2 of them newly drawn for this story.
   Don't reuse the shoe fence (`Square`, `Fence`) as the main place of a new story.
5. **Light tells the feeling:** day for the rule, fog or `grey` for the mystery, `sepia` for
   the past, dusk and `warm` for the reveal.
6. **The last shot ends on the first shot of the film**, so the Short loops.
7. **Bodies match the story.** Someone with one leg has one leg in every shot (`missingLeg`,
   `cane`); hats, colours and what people hold stay the same from shot to shot.
8. **Nothing floats over a face.** An object starts beside a character, goes to the hand and
   then where it belongs. Things hidden under or behind someone are drawn before them.
9. **Captions own the band around screen y 1500.** Keep faces, mouths and the important object
   above about y 1400: screen y = 960 + (world y - cam.y) * z.
10. Real hats only: `"🧢"` for Pip, `"chefhat"` for the baker, `"crown"` for the king. Never a
    whole person emoji as a hat. Sounds are files in `public/sfx/`.

### Check it

`node scripts/make.mjs stories/<id>.json --check` validates the story and type-checks the
film. `--stills-only` renders a small draft and puts about one picture per second on
`out/shorts/<id>/stills/sheet-*.jpg`. **Look at every sheet** with rules 1-10 in hand, fix,
repeat. The full command makes one full-screen film, `out/shorts/<id>/<id>.ig.mp4`, used for
both YouTube and Instagram. Never fall back to the old style; if a film can't be made to
work, skip the Short and say why in the report.

Judge the movie style on 2026-12-27 (8 or more movies with 48 h of data): stayed % and average
% watched against the Shorts before it, which had 51% and 59%.

## OWNER DECISION 2026-12-13: THE REACH RULES (overrides everything below)

**Why:** the YouTube Analytics snapshot (`stories/ANALYTICS.md`, Nov 15 to Dec 10) shows
every healthy Short stopping between 850 and 1,253 views: YouTube's first test audience.
Nothing we varied moved it (format, "What if you" vs townsperson stories, hour, 1st to 3rd
upload of the day). About half the viewers swipe away in the first second, viewers watch
59% on average, and there were 5 shares in 28 days. To be shown past the test audience, a
Short has to clearly win the first second, get rewatched and get sent to someone. The
owner said "make our reach more, do whatever you can". These rules apply to every story
from **2026-12-14** and the validator enforces 1 to 5 (`node scripts/make.mjs <story> --check`).
Everything in the 2026-12-12 section still holds (Pip of Yapton, ~45 s, follow card,
3 a day) except where this section changes it.

1. **The first words are the rule. No lead-in.** No "In our town", "In Yapton", "What if"
   or "I'm Pip" before it. The first sentence states the strange rule as a fact, 10 words
   or fewer, ending with "." or "!": "Nobody here throws away a single shoe." Pip and
   Yapton come in scene 2 ("I'm Pip, Yapton's mailman.").
2. **The strange thing is already happening at frame 0.** In scene 1, an actor other than
   Pip moves from the very first frame: an `action` that isn't idle or enter, with no
   `at` (the shoe floats, the step glows and spins, the letters fly). Pip walking in is
   not enough. The hook card still shows the rule.
3. **Loop ending.** The last line stops on unfinished words that run straight into the
   first line when the Short restarts: "...No shoe here is ever alone, and that is why…"
   → "Nobody here throws away a single shoe." End on one of: that's why, that is why,
   which is why, because, ever since, so now, so, and so (no full stop). No catchphrase
   on the last scene. A rewatch counts as more than 100% watched, which the feed rewards.
   (This replaces the 2026-11-29 "no loop" rule for these stories.)
4. **A reason to send it.** Each rule is about a kind of person everyone knows (the friend
   who is always late, the neighbour who keeps everything, the mum who never sits down).
   The description starts "Send this to ..." and names that person. `"comment"` asks
   "Who do you know who would ...?" (it must start with "Who" and be a question).
5. **The title is the question the Short answers, in plain searchable words.** It ends
   with "?", uses the rule's key word and doesn't start with "In our town" or "What if":
   "Why does nobody here throw away a single shoe? 👟".
6. **Full screen on YouTube.** From 2026-12-14 the upload script always uses the
   full-screen render (`<id>.ig.mp4`): it kept as well as split screen (52% vs 49% stayed
   since Dec 4) and gives the strange first picture the whole screen.
7. **8 PM IST test, Dec 14 to 20.** The upload script schedules the 3rd Short of each IST
   day for 8 PM IST (14:30 UTC, morning in the US, our biggest audience) instead of
   posting it at once. Posting never stops: it goes up private and YouTube publishes it at
   8 PM. Set in `shorts.config.json` (`youtube.eveningTest`).

Judge on 2026-12-20 together with the 45 s test: stayed %, avg % watched (aim for 70%+,
over 100% means rewatches), shares and views of the 8 PM Shorts vs the 4:30 PM ones.

## OWNER DECISION 2026-12-12: THE GROWTH PLAN (overrides everything below)

**Why:** after 132 Shorts the channel converts viewers to subscribers at a normal rate
(about 1.2 per 1,000 views), but every format stops near 1,000 views, because only about
47% of viewers stay past the first second. 25 of 132 Shorts got under 100 views, and all
16 that went out as the 4th or later upload of a day died. The owner asked to "make it all
better" for reach. These rules apply to every story from **2026-12-13**, and the
validator enforces 1, 2, 3 and 6 (`node scripts/make.mjs <story> --check`).

1. **The mailman is Pip, and the town is Yapton.** Same look as before, new name (another
   growing channel's strange-rule-town hero is also called Milo). Cast key `"pip"`, exactly
   `"pip": { "species": "bean", "color": "#69db7c", "name": "Pip" }`, `"hat": "🧢"`,
   `"speaker": "pip"`, narrator `liam`. Scene 2 introduces him: "I'm Pip, Yapton's
   mailman." Everything else in the "In our town" section below stays (Pip in place of
   Milo): the king, the baker, believable reasons, the emotional twist, connected loops.
2. **Win the first second.** The opening "In our town, ..." rule must sound impossible or
   wrong on first hearing (the viewer thinks "wait, what?"), while the hidden reason stays
   believable. Our Shorts that kept the most viewers were all like this: thanks-table 69%,
   lie-lighter 68%, sneeze-loop 63%, promise-rocks 62%. The `hook` card shows the rule
   itself in 6 words or fewer (it must share a key word with the first sentence), and
   something on screen moves while the rule is said (an actor `action` in scene 1 with no
   `at`, or `at` on a word of the first sentence). The YouTube title is the rule as a
   sentence: "In our town, nobody locks their door at night 🚪".
3. **About 45 seconds: 135-160 words, 8-12 scenes** (test from 2026-12-13 to 2026-12-19).
   Trending story Shorts run a median 83 s and the growing story channels' hits run
   140-170 s; our table-for-five kept people 93 s on average. Use the extra time for one
   more turn in the mystery, never for explaining. Judge on 2026-12-20 by "stayed" % and
   avg seconds in STATS.md: if stayed holds (45%+) and avg seconds rise, try ~75 s next.
4. **At most 3 Shorts a day on YouTube and 2 Reels a day on Instagram.** Spend the saved
   time on the hook. `node scripts/youtube.mjs upload` enforces YouTube's cap by itself:
   past 3 public Shorts in 24 hours (or within 4 hours of the last one) it uploads the
   Short private and YouTube publishes it at the next free slot, so nothing is lost and
   posting never stops; `node scripts/youtube.mjs slots` shows when the next one would go
   out. For Instagram, run `node scripts/instagram.mjs slots` before
   `vidiq_instagram_publish_reel`: exit 5 means today already has 2 Reels, so keep the
   rendered Reel and post it the next day (oldest first).
5. **Keep the series for a month.** No new format before 2027-01-12. Judge a change only
   after 4 or more Shorts. Every Short is a new Yapton rule told by Pip, so viewers have a
   reason to follow for the next one.
6. **Ask for the follow, tied to the next story.** Every story has
   `"followCard": "FOLLOW FOR TOMORROW'S STORY 🗣️"` (8-40 characters with FOLLOW); the
   engine shows it over the last ~1.6 s. The upload script adds the follow line from
   `shorts.config.json` to every YouTube description. On Instagram, end the caption with
   "Follow @yappercoreig for tomorrow's Yapton story." Keep "Send this to someone who..."
   as the description's first line and the story question as the comment.
7. **Prefer original visuals.** YouTube has not paid for repetitive or template-looking
   content since July 2026. It doesn't cut reach, but before applying to the Partner
   Program, vary layouts, settings and props from Short to Short.

## OWNER DECISION 2026-12-11: THE "IN OUR TOWN" SERIES, TOLD BY MILO (overrides everything below)

**Model story: `stories/2026-12-11-open-doors.json`. Read it before writing.**

The owner wants one main character the audience follows in every Short, and premises that
feel real and logical, not "Mum falls off a skateboard every day".

1. **Milo is the main character of every Short.** Milo is the town's mailman: he delivers to
   every house, so he is the one who notices strange things and finds out why. The story is
   told in first person ("I"), from his eyes. Cast key and look never change:
   `"milo": { "species": "bean", "color": "#69db7c", "name": "Milo" }`, always
   `"hat": "🧢"`, usually `"hold": "✉️"`. Set `"speaker": "milo"` on every scene where Milo
   narrates (always scene 1). He is on screen in at least 3 scenes. Introduce him in scene 2
   in a few words ("I'm Milo, the mailman."). He is curious, kind and a little nosy, never the
   hero of the twist: he discovers it.
2. **Every Short opens "In our town, ..." with one strange town rule or habit**, stated as a
   fact, the reason hidden: "In our town, nobody locks their door at night." / "In our town,
   no one speaks after nine." / "In our town, nobody says yap anymore, because of the new
   king." The rule can come from the king (the town has a king, a recurring character), a
   neighbour, a shop, or the whole town.
3. **It must feel real and logical.** The strange rule is something a real town could do, and
   the hidden reason is a believable one that fully explains it: kindness, memory, protecting
   someone, a promise, a lesson from the past. Test: once the reason is revealed, would a
   viewer say "oh, that makes sense" and not "that's silly"? No slapstick premises (nobody
   falls every day, nothing magic), no coincidences doing the work.
4. **Recurring town cast** (reuse them, so viewers get to know the town): the king
   (`"species": "bean", "color": "#9775fa"`, `"hat": "crown"`), the baker (orange, the usual
   mocker, `"hat": "👨‍🍳"`). New townsfolk are welcome; give each a name.
5. Everything else still applies: the emotional twist in the last 1-2 scenes, the connected
   open/close loops, real smooth actions, 80-115 words, music mystery. Milo's voice is `"narrator": "liam"` (a young man; never jessica now).
6. The validator enforces 1-2 for stories from 2026-12-11 (after that day's first two).
   This replaces the "What if"/"In my town" day alternation.

## OWNER DECISION 2026-12-06: EMOTIONAL TWIST STORIES (overrides everything below)

**Why:** 40 comedy Shorts in a row (Nov 20 to Dec 6) all stopped at 900-1,200
YouTube views. Changing the opening, layout or length made no difference, and shares
were near zero. This week's fastest-growing animated story Shorts (TRENDS.md) are
almost all emotional:
- "Poor father mouse saves every coin to buy glasses for his family": 11.7M
- "Behind every family is love, patience & forgiveness": 1M
- "She waited 13 years for her honeymoon": 900k
- "Your talent is not measured by your size": 490k

Our own best Short ever is the emotional one, "A snowman had one day left to see
spring" (1,779 views). People share what makes them feel something.

**Every Short is now an emotional twist story:**
1. **A hidden act of love, sacrifice or loyalty**, shown through small funny or
   strange behaviour that looks wrong at first. Examples: a dad who "wastes" money
   on bus tickets every day; a grandma who keeps failing the same test; a cat that
   steals one sock a night; a coworker who always eats lunch alone in the car.
2. **The middle keeps its light humour and the mocker**: people judge the hero.
   Never sad or slow; every line still moves fast.
3. **The twist in the last 1-2 scenes reveals WHY.** It reframes everything before
   it and hits the heart: they were saving for someone, waiting for someone,
   protecting someone. The last line is short and quiet (≤ 10 words), and it lands
   the feeling. Example: "The tickets were for the bus his daughter takes home. He
   rode it every night, so she'd never ride alone."
4. **Still the same openings**: "In my town, ..." / "What if ...?" by day, plus no
   loop and 25-35 s. The opening states the strange behaviour, never the reason.
5. **Who:** relatable adults and families: parents, grandparents, couples,
   coworkers, pets of adults, neighbours. Real stakes: money, time, health, being
   alone, growing old. Clean and family-friendly. No death shown on screen, no
   illness details; at most a gentle hint.
6. **The `comment` question invites people to share their own story**: "Who in
   your life does this?" Put "Send this to someone who..." in the YouTube
   description's first line.
7. **Narrator: `"narrator": "jessica"`** (the warmest free voice, Kokoro af_heart,
   while ElevenLabs is out of credits). Moods: `happy`, `sad`, `shock`; put a
   `burst` or a slow zoom on the reveal.
8. **Retired for now:** pure-gag stories, the overpowered quest montage, "too X to
   keep a job", and second-person comedy dilemmas. Humour is now the seasoning;
   the heart is the meal.

## OWNER DECISION 2026-12-11: SHOW IT HAPPEN, SMOOTHLY (no vibrating)

Whatever a line says happens on screen as a real, smooth action at the moment it is
said. Viewers complained that characters just vibrated again and again.
- Someone falls → `"action": "trip"` (forward) or `"slip"` (backward, e.g. off a
  skateboard), with `at` on "fell". They hit the ground with dust, lie a beat, get up.
  Fainting or collapsing → `"faint"`.
- Someone cries → `"cry"` (tears). Agrees → `"nod"`. Looks back or turns away → `"turn"`.
  Arrives or leaves → `"enter"` / `"exit"`, or walk with `toX`. Celebrates → one `"jump"`.
- `"shake"` is ONLY a single "no" head-shake, at most one per scene. Never use it as
  "something is happening". A calm character with the right mood beats a vibrating one.
- The validator enforces it for stories from 2026-12-11 (after the first two that day): a line about falling needs
  trip/slip/faint/fall, a line about crying needs cry, and at most one shake per scene.

## OWNER DECISION 2026-12-10: OPEN AND CLOSE LOOPS (every line)

A Short loses viewers at every "natural stopping point", the moment a question gets
fully answered. So the story never gives one until the last line:

- **ONE chain, never scattered questions (owner, 2026-12-10).** The old Shorts opened
  new loops that had nothing to do with the earlier ones, and that confused viewers
  instead of hooking them. Now every line does two things:
  1. It **answers the exact question the previous line left open**, picking up its
     key word: ticket → ticket, seat → seat, girl → girl.
  2. It opens the next question **out of that answer**, never out of nowhere.
  Each answer digs one level deeper into the same mystery the opening started.
- **The ending connects back to the start.** The last line answers the opening's
  question, the one the very first line raised, with the same key object or person.
  The viewer feels the whole video click shut. It is a callback that lands, never a
  replay of the opening words and never a brand-new thread.
- **Test:** read only the `opens` questions in order. They should read like one person
  asking "and then?", one step deeper each time. If a question could be cut without
  the next one losing its meaning, the chain is broken: rewrite it.
- **The validator enforces it (stories from 2026-12-11; `node scripts/make.mjs
  <story> --check` validates only, with no voice or render):**
  - Every scene except the last needs `"opens"`: the new question, ending in "?", each
    one different.
  - The NEXT line must share a key word with that question, so it really answers it.
  - The last scene needs `"closes"`, and it must share a key word with scene 1's text.
- **Example chain** (stories/model-bus-dad.json):
  - "What if Dad bought a bus **ticket** every night, and never left?" → *where did that ticket take him?*
  - "The **ticket** took him nowhere. Bus 40, one **loop**, back by ten." → *why ride a loop every night?*
  - "Mom called the nightly **ride** his midlife crisis: 'He's riding away from us.'" → *was he riding away?*
  - "But Dad never rode **away**. He stood at the back door, watching one seat." → *whose seat?*
  - "Dad watched the **seat** of a girl in a yellow hoodie." → *who was the girl?*
  - "The **girl** was my sister, riding home alone from night school." → *did my sister ever find out?*
  - "My **sister** never knew. Dad just made sure she never rode alone." The closing
    answer, "his **ticket** bought her a safe ride home", lands back on the opening's ticket.

**Hook bank: "wait, what?" openers** (adapt to today's form, "What if...?" or "In my
town, ..."; one strange fact, the reason hidden):
- ... bought a ticket every day and never used it
- ... set an alarm for 3 AM for eleven years
- ... kept one empty chair at every dinner
- ... paid a stranger's bill every Friday and never said why
- ... walked the dog past the same house, four times a day
- ... learned a new language at seventy and spoke it to no one
- ... saved every receipt for twenty years
- ... called the wrong number on purpose, every Sunday
- ... left the porch light on for a house that was empty
- ... was late to work every single day, by exactly six minutes

## Owner rules, 2026-11-29 (override anything below that disagrees)

**Rule zero, permanent (owner): make the swipe-away rate as low as possible.** Every
choice (premise, first sentence, first frame, length, every line) is judged first by
"will this make someone swipe?" The Instagram skip rate in stories/IG_STATS.md and
YouTube's % watched are the scoreboard. Never remove this rule.

The 45-60 s Shorts were too long: on Instagram the newest ones lost 38-43% of viewers
in the first seconds and the rest watched only ~12 s. So, for every Short:

1. **25-35 seconds: 80-115 words, 6-9 scenes.** Cut every line that isn't a joke, a
   reveal or a turn. If it could be shorter, make it shorter.
2. **Opening: "What if...?" on odd days, "In my town, ..." on even days (owner,
   2026-12-04).** YouTube's "stayed" % in STATS.md showed that "In my town" rule-world
   openings kept 60-69% of viewers, against 46-51% for "What if". So the two alternate
   by the day of the month in the story id, and the validator enforces it.
   - **"In my town" form:** "In my town, every lie makes you lighter." State one
     strange rule flatly, as fact, in the first sentence. Then show the trouble it
     causes in adult life: work, money, rent, dating. Set `"speaker"` on the
     narrator's character.
   - **"What if" form:** the first sentence is a "What if ...?"
   question that makes the viewer need the answer: "What if every typo you sent came
   true?" "What if you were too hungry to keep any job?" Hold back the full payoff:
   the question promises something crazy, scene 2 starts delivering it. The `hook`
   banner asks the same question in ≤ 6 words ("WHAT IF TYPOS CAME TRUE? 📱"). The
   validator enforces it.
3. **No loop ending.** Never repeat or echo the opening line at the end; it confused
   viewers. The last line is the biggest punchline, and the video ends on it.
4. **Funnier, faster.** No "You see," explainer lines (they are where people swipe).
   Every line lands a laugh: surprising exact specifics ("forty pairs of shoes, on your
   credit card"), the third item in a list breaks the pattern, and quoted reactions of
   five words or fewer. Read LESSONS.md for what the audience laughed at and liked.
5. **Write for adults 25-44 (retargeted 2026-11-29, owner approved).** YouTube
   Analytics: 65% of our viewers are 25-44 (25-34: 31.9%, 35-44: 32.9%), only 18.5%
   are 13-24. Top countries: Philippines, US, Malaysia, UK, Indonesia, Australia
   (English-speaking, global). Our best Shorts were already adult-life topics: money
   (saver-spender), work (too-honest), phone life (autocorrect-true). So the premise
   comes from adult everyday life, the stuff people send to a friend or partner with
   "this is so us": work and bosses, coworkers, meetings, rent and bills, salary day,
   saving vs spending, dating, marriage and in-laws, parenting, group chats, being
   tired, gym resolutions, online shopping, delivery apps, landlords, traffic.
   Characters are adults (employees, couples, parents, roommates). Still
   family-friendly and clean: no swearing, no gore, nothing sexual, no real people or
   brands.

## The recipe (every Short)

1. **"What if...?" hook, reason hidden (first sentence, 12 words or fewer).** A
   question that sounds like it can't be true: "What if seventy-four soldiers broke a
   bridge without firing a shot?" "What if your shadow did what you secretly want?"
   No setup, no date first, no names first.
2. **Setup in one breath.** Who, where, one exact number, and what's at stake.
3. **The mocker.** Someone laughs at the hero or the situation, ideally in a short
   line in quotes: "An army, against giant chickens?" The hero stays calm.
4. **Escalate three times.** It gets weirder or bigger in visible steps, and the
   mocker gets cockier. Every scene is the next step; never two scenes with the
   same beat.
5. **No "You see," explainer** (dropped 2026-11-29: explaining is where viewers swipe).
   If the trick needs explaining, show it in the visuals instead.
6. **Payoff, shown not explained.** The biggest reveal is the last line and the video
   ends on it. No moral, no "and that's why", no call to follow after it (except the
   in-character like ask in the quest montage type below).
7. **No loop** (dropped 2026-11-29): never repeat the opening line at the end.

### Kill the swipe: the first 3 seconds (the owner's #1 priority)

Instagram's skip rate (viewers gone in ~3 s) is decided before the story starts. The
engine handles the camera (cold-open close-up, impact sound, fresh framing every 1.3
s); the story file must give it something to work with:
- **Scene 1's `focus` is the hero of the first sentence**, and that character visibly
  reacts on the first words: a `mood` change or an `action` with `at` on word 1-3
  (shock, jump, grow, shake). Never open on characters just standing.
- **Scene 1 is one sentence plus at most one short follow-up (≤ 16 words).** The
  premise lands in under 2.5 s; cut to scene 2 (new framing or setting) right after.
- **The first sentence is a "What if ...?" question about the absurd situation**:
  "What if a genie gave your worst enemy double?" Clear enough to picture instantly,
  mysterious enough that the viewer needs scene 2. No names first, no setup.
- **`hook` = the same question in ≤ 6 words** plus one emoji ("WHAT IF ENEMY GETS DOUBLE? 🧞").
  Short enough to read in one glance; the banner disappears when sentence 1 ends.
- `"hookCard": false` hides the banner entirely (A/B test; see LESSONS.md "Next
  experiment").
- No scene longer than ~20 words (about 6 s); split a long beat into two scenes with
  different framing or a new prop.

### The 7 no-skip rules (every Short, every type)

From the owner's two reference Shorts (a 9.5M-view "overpowered job montage" and a
144k-like "too locked in to love" rule-world story). A viewer swipes the moment a
sentence only explains. So:

1. **One extreme trait drives everything.** The hero is too strong, too locked in, too
   honest... The trait wins him everything in the middle and ruins the ending.
2. **A punchline every ~3 seconds.** Every sentence is a joke, a reveal, a number or a
   turn. Lists of proof work: "couples at school, couples at the gym, even the mayor
   is on his fourth marriage." If a line only sets up, merge it into the next one.
3. **Rhythm.** Use lists of three and "while they..., I..." pairs; vary sentence length
   (short punch after a long line).
4. **Jump past the boring part.** "Six months later," "By sunset," "Next," — never
   narrate travel, waiting or how something was done.
5. **Callbacks.** Bring back something from the first 15 seconds at the end (a
   character, an object, the trait itself) so finishing feels rewarding.
6. **Blunder ending, ideally double.** First fail, then an even bigger one caused by
   the same trait ("he couldn't hear her through his noise-cancelling headphones...
   then he replied 'Are you available for a quick call next week?'").
7. **Catchphrase bookends, no loop.** The channel catchphrase right after the hook
   line and again just before the last line. The last line is new: never an echo of
   the first.

Dead air is removed automatically (every pause in the voice is squeezed to a split
second), so a Short now runs about 3.2-3.4 words per second: write 80-115 words
(the validator enforces it; about 100 is the sweet spot, ~30 s).

### The channel catchphrase: "Yap! Yap! YAP!"

A squeaky cartoon voice, recorded once (`public/sfx/catchphrase.wav`), identical in
every Short: it's the channel's sound signature, like a creator's catchphrase people
type in the comments. Use it on exactly two scenes:
- the first scene, `"catchphrase": "after"` (said right after the hook line);
- the last scene, `"catchphrase": "before"` (said right before the final line).
The scene's `focus` character says it: their mouth moves, the captions flash YAP in
the keyword colour and a 🗣️ pops. Don't write "yap" in the narration yourself; the
engine adds it. It works in any story type; for a first-person story it's the
narrator-hero's own signature.

### Story types (rotate; never the same type twice in a row)

- **Overpowered quest montage (the owner's favourite: write this one at least every
  other Short).** Modelled on a 9.5M-view Short, cut down to our 25-35 s length. Its
  skeleton:
  1. **"What if" + want + obstacle in the first sentence or two.** "What if you were
     too strong to keep any job? Bolt wanted the new game, but had zero dollars."
     Something every working adult wants right now (a vacation, a day off, rent paid,
     a new couch, a quiet weekend, a raise); a reason he can't have it. The title must
     NOT be another "He was too X to keep a job" (used six times by 2026-11-28 and
     the newest ones dropped); find a fresh angle every time.
  2. **Attempts, 3 (not more), each 1-2 sentences, ~5 seconds:** a real everyday job or
     try → he's absurdly too good at it, with a big exact number ("four hundred
     pizzas in four minutes") → a one-line quoted complaint from someone
     ("It arrived before I ordered it!") → he gets fired or it fails for a ridiculous
     reason that is the logical result of being too good. The irony (too good =
     punished) is the joke; never explain it.
  3. **Escalate the absurdity** with each attempt: bigger numbers, weirder
     reactions; the 4th-5th attempt is the craziest (the robber hands over his own
     gun, wallet and a signed confession).
  4. **Tally line:** "By evening, he'd been fired from eleven jobs and earned zero
     dollars." Use a bigger number than we showed, so it implies more failures.
  5. **The reversal:** the simplest possible task (washing one car, carrying
     groceries for Grandma) is the one that finally takes him ages and pays him. The
     contrast is the payoff.
  6. **The blunder ending (last line, gut punch):** he gets what he wanted and
     instantly realizes the obvious thing he forgot ("Then he realized he didn't
     have a console."). It resets the goal, so it doubles as a sequel hook.
  7. **Optional story-tied like ask after the blunder**, max 8 words, in character:
     "Leave a like so Bolt can buy one." This is the only CTA ever allowed; never
     "subscribe", never generic.
  Rules that make it work: one character, one goal, cause → effect in every
  sentence, plain words, quoted lines under 8 words, no mocker or "You see," needed,
  no setup scenes. Hero is our own original character (never an anime/game
  character). The wanted thing is described generically ("the new game everyone's
  waiting for", "the newest phone") and never shown with a real logo. Each attempt
  is its own scene with a clear visual (a 🍕 drop for pizza, a 🏠 build for
  construction, a 🦹 crowd for the bank); the hero is `focus` in every scene.
- **Second-person dilemma** (1.2M views, 69x the creator's median, Nov 2026): put the
  viewer in an impossible spot in the first line ("You and your best friend are hanging
  from one rope over a canyon."), then escalate what each choice leads to, with the hero
  bean as "you", and end on a twist nobody picked. The `hook` card states the whole
  situation. The comment question asks what they'd choose.
- **Versus: which turns out better?** ("Strict Dad vs Soft Mom: Which Kid Turns Out
  Better?", 2.5M views, 49 s): two characters raised or doing the same thing two opposite
  ways, side by side, 3-4 rounds of escalating consequences, and a reversal at the end
  (the "obvious" winner loses). Easy to show: two beans, same setting, `face` each other.
- **True story with a twist** (weakest performer in the new format so far: use rarely;
  fact-check every claim on Wikipedia or another reliable
  source and keep the numbers right): weird history, science explained, real
  inventions or rules with surprising reasons.
- **Rule world, first person:** "In my town, every lie makes your shadow lighter..." One
  strange rule, a problem it causes, and a twist that uses the rule. Set `"speaker"`
  on the narrator's character so their mouth moves.
- **Creepy-then-wholesome / creepy reveal:** escalating dread that flips at the end.

**Retired, do not write:** Ben vs Mia, Turbo the snail (see `stories/SERIES.md`), the
Monday/Tuesday counter template, "Thanks, Ben" endings, "X never learns" endings,
toddler-level stakes (chores, cake, Grandma's cookies), "small animal steals food".

**Audience:** adults 25-44, worldwide English (see owner rule 5). Real adult stakes
(money, job, rent, relationships, embarrassment, being exhausted), told the way you
tell a funny story to a friend: plain words, fast, a bit of attitude. Still family-friendly: no gore, no real people mocked, no brands or
copyrighted characters.

## Length and shape (the validator enforces these)

- **80-115 words total = 25-35 seconds** (pauses are squeezed out automatically). Never shorter, never longer.
- 6-9 scenes, each `text` 8-18 words (validator allows 5-22).
- First sentence of scene 1 is a "What if ...?" question (odd days) or an "In my town, ..." rule (even days), ≤ 12 words; scene 1 ≤ 16 words in total.
- The last scene never repeats the opening (no loop).
- Every scene has something moving: an action, a drop, a burst, a bouncing or
  collapsing set, a swing, a crowd, or `speed`. Static scenes are where people leave.
- 1-2 stickers per scene on punchy words; 5-10 story `keywords` (lowercase words from
  the narration, coloured green in captions).

## Clarity: viewers must never think "wait, what's going on?"

1. **Write the `logline` first** (required): one or two sentences a 12-year-old
   understands. If you can't write it simply, pick another premise.
2. **One hero, one goal, one problem.** At most two named characters.
3. **The visuals must literally show what the narration says.** If the line is about a
   bridge, there is a bridge on screen. If you can't show it with the available
   characters, settings and emoji, rewrite the line.
4. **The twist is explainable in one short sentence and is set up earlier.**
5. **Before rendering, read only the captions out loud with no visuals.** If it doesn't
   make sense that way, fix the words.

## Pitch, score, then write

Brainstorm **5 one-sentence premises** across the story types. Score each 1-5 on
**Hook** (would a bored 16-year-old stop scrolling?), **Twist** (does the ending
reframe it?), **Shareability** (would you send it to a friend?) and **Freshness**
(nothing like LOG.md). Write the highest total. For a true story, verify the facts
before writing.

## Comments

Every story has a `comment` question, posted under the Short right after upload.
It asks something viewers *want* to answer about this story: a choice ("Would you
have stomped too? Be honest 😂"), a guess, or a hot take. Keep it short with one
emoji, no spoilers, never "like and subscribe".

## Narrator and sound

- `narrator`: `brian` deep storyteller · `george` warm British · `jessica` expressive
  female · `liam` energetic young male · `callum` intense. Pick by mood; vary it.
  ElevenLabs may be out of credits; the pipeline falls back to the free Kokoro voice
  automatically (mention it in the report).
- Word timing comes from Whisper automatically, so captions, mouths and sound effects
  land on the right word.
- `music`: `playful` | `mystery` | `tense` | `none` (omit = picked from the id). It
  ducks under the narrator automatically, and a tension riser plays into the last
  scene by itself.
- Our own sound effects fire automatically from the story: jump = boing, fall =
  slide whistle, drop/flash/collapse = thud, burst/sticker = pop, grow = sparkle. The
  old meme `sfx` field still works; use it on at most 2 scenes.
- Dialogue in "quotes" makes the focus character's mouth move while it's said.
- Write numbers as words ("seventy-four", not "74").

## Seasonal calendar

In the 3 days before a holiday and on the day itself, one Short per day may be themed
to it (the holiday is the setting, not the whole idea). Upcoming:

- Nov 26 — US Thanksgiving; Nov 27 — Black Friday
- Dec 24-25 — Christmas
- Dec 31 / Jan 1 — New Year
Add the next ones (look them up) when this list runs short.

## Fields

```jsonc
{
  "id": "2026-11-24-kebab-case-slug",
  "title": "Internal title",
  "youtube": { "title": "≤60 chars, the hook as a sentence, 1-2 emoji", "description": "1-2 lines + #shorts", "tags": ["shorts", "..."] },
  "logline": "...",            // write FIRST (40-280 chars)
  "comment": "...?",           // posted under the Short (15-150 chars, has a ?)
  "hook": "74 SOLDIERS BROKE A BRIDGE 🌉", // on-screen text, first 3 s (8-40 chars)
  "narrator": "liam",
  "voice": "Microsoft David Desktop", "rate": 0,   // Windows fallback only
  "music": "tense",
  "bottom": "parkour",
  "keywords": ["..."],
  "cast": {
    "hero": { "species": "pigeon" | "cat" | "frog" | "bean", "color": "#hex", "name": "..." },
    "thing": { "emoji": "🐦" }   // any emoji can be a character or prop
  },
  "scenes": [ /* see below */ ]
}
```

Scene:

| field | values |
|---|---|
| `id` | unique, short |
| `text` | narration for this scene |
| `setting` | `city` `forest` `space` `room` `beach` `bridge` (suspension bridge over a river) `collapse` (that bridge breaking: left half drops into the river; river drawn in front of characters) |
| `light` | `day` `dusk` `night` `danger` (red, tense) `gold` (triumph) |
| `focus` | cast key the close-up shots frame |
| `speaker` | cast key whose mouth moves with the whole narration (first-person stories) |
| `hookCard` (story level) | `false` hides the hook banner (A/B test); omit to show it |
| `catchphrase` | `"after"` on the first scene, `"before"` on the last scene: the focus character says "Yap! Yap! YAP!" (see The channel catchphrase) |
| `actors` | list, see below |
| `crowd` | `{ "who", "count" (≤63), "mood", "until": word }` |
| `effects` | any of `rays` `rain` `snow` `confetti` `speed` `vignette` `shake` `bounce` (bridge deck bounces harder and harder; characters ride it) |
| `drop` | `{ "at": word, "emoji", "to": cast key }` falls into that actor's hands |
| `burst` | `{ "at": word, "emoji" }` explodes into 40 copies |
| `flash` | word → white flash + thud |
| `stickers` | `[{ "word", "emoji" }]` big emoji pop on that word |
| `sfx` | optional meme sound (see Narrator and sound) |

Actor:

| field | meaning |
|---|---|
| `who` | cast key (the same key can appear several times, e.g. a squad) |
| `x` / `toX` | 0-1080 position; walks to `toX` by `at` or scene end |
| `size`, `lift`, `face`, `hold`, `hat` | size 0.7-1.9; px above ground; `left`/`right`; held / worn emoji |
| `mood` | `happy` `sad` `angry` `shock` (sweat drop) `smug` |
| `action` | `idle` `run` `jump` (one hop: crouch, stretch, squash) `bow` `shake` (one "no" head-shake that settles) `nod` (a gentle yes) `turn` (turns to face the other way) `cry` (sad face, tears roll down) `trip` (stumbles forward, falls flat with a dust puff, lies a beat, gets up) `slip` (feet fly out, lands on the back with dust, gets up) `spin` `grow` `enter` `exit` `float` `faint` (dizzy wobble, then topples onto the back and stays down) `fall` (drops off the ground on `at`, e.g. into the river) `swing` (playground swing with ropes) |
| `at` | word that triggers the action |
| `changes` | `[{ "at": word, "mood"?, "hold"?, "hat"? }]`, mood changes make the character jiggle |

Characters blink, breathe, glance around, and talk on their own; you don't set that.

## Bottom half (split screen)

The default is `parkour`: a first-person 3D sprint across pixel-block platforms over
lava, jumping gaps, passing checkpoint rings and speeding up, with a jump counter. It's
the gameplay look viral split-screen Shorts use, rendered by us (no game footage, so
no reused-content risk). Use `parkour` unless the story's top half is already very
busy; the calmer alternatives are `growball` (ball grows on every bounce inside a
circle), `sandcut` (knife slicing rainbow kinetic sand) and `jarfill` (rainbow balls
filling a jar). **Retired:** soap, stack, dominoes, obby and the old neon loops.

**Every word used in `at`, `until`, `flash`, `stickers`, `drop`, `burst`, `changes` must
appear in that scene's `text`** (case and punctuation ignored). The validator in
`make.mjs` lists every problem; fix them all and rerun.

## Review before publishing

Look at every PNG in `out/shorts/<id>/stills/`: hero visible and not cut off, the
visuals match the line, captions readable, nothing broken. Fix the JSON and rerun.
Add the story to `stories/LOG.md` so future stories don't repeat the premise.
