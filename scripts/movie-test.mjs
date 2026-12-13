// Renders the MOVIE TEST: the lone-shoes opening as a short animated film
// (src/movie/). Free: Kokoro voice, sets drawn in code. Uploads nothing and
// touches no stats or logs. Output: out/movie-test/movie-test-lone-shoes.mp4
// Usage: node scripts/movie-test.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const storyPath = "stories/movie-test-lone-shoes.json";
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run("node", ["scripts/voiceover-kokoro.mjs", storyPath]);
const spec = JSON.parse(readFileSync(join(root, storyPath), "utf8"));
const timing = JSON.parse(readFileSync(join(root, "src/generated", `${spec.id}.json`), "utf8"));
const byId = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
const story = { ...spec, scenes: spec.scenes.map((s) => ({ ...s, file: byId[s.id].file, duration: byId[s.id].duration, words: byId[s.id].words })) };
const propsPath = join("src/generated", "movie-test.props.json");
writeFileSync(join(root, propsPath), JSON.stringify({ story }, null, 2));
mkdirSync(join(root, "out/movie-test"), { recursive: true });
run("npx", ["remotion", "still", "MovieTest", "out/movie-test/still-1s.png", "--frame=30", `--props=${propsPath}`, "--log=error"]);
run("npx", ["remotion", "render", "MovieTest", "out/movie-test/movie-test-lone-shoes.mp4", `--props=${propsPath}`, "--log=error"]);
console.log("✓ Movie test: out/movie-test/movie-test-lone-shoes.mp4");
