import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { collectPressure, summarize, correlation, opportunities } from "../analysis.js";

const base = new URL("../", import.meta.url);
const load = (path) => JSON.parse(readFileSync(new URL(path, base)));
const archive = load("data/index.json");
const match = archive.find(
  (m) => m.id === "20230716-M-Wimbledon-F-Novak_Djokovic-Carlos_Alcaraz",
);
const points = load(match.file);
const alcaraz = summarize([match], "Carlos Alcaraz");
assert.deepEqual(
  [points.length, alcaraz.w, alcaraz.u, alcaraz.pointsWon],
  [334, 53, 55, 168],
);
const long = points.filter((p) => p[7] >= 9);
assert.deepEqual(
  [long.length, long.filter((p) => p[5] === 2).length],
  [49, 26],
);

// Recreate the game's rates from recorded points instead of pipeline summary fields.
const games = new Map();
for (const p of points) {
  const id = p[1] + "/" + p[2];
  if (!games.has(id)) games.set(id, []);
  games.get(id).push(p);
}
let chance = 0,
  means = 0,
  eligible = 0;
for (const game of games.values()) {
  const errors = game.filter((p) => p[6] === "U" && p[5] === 1);
  chance += errors.length / game.length;
  if (errors.length) {
    eligible++;
    means += errors.reduce((t, p) => t + p[7], 0) / errors.length;
  }
}
assert.ok(Math.abs(alcaraz.gu - chance) < 1e-8);
assert.ok(Math.abs(alcaraz.gru - means) < 1e-8);
assert.equal(alcaraz.egu, eligible);
assert.equal(
  correlation([
    [0, 1],
    [1, 2],
  ]),
  null,
);
assert.equal(
  correlation([
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
  ]),
  null,
);
assert.equal(
  correlation([
    [1, 5],
    [2, 4],
    [3, 3],
    [4, 2],
    [5, 1],
  ]),
  -1,
);
console.log(
  "Pilot totals, game weights, long-rally outcomes and association checks passed.",
);

// Wimbledon 2023 point 60: 6f27f1f2f1w@ is four shots put in play
// followed by Djokovic missing the fifth attempt. Point 7 ends with a winner.
const miss = points.find(p => p[0] === 60);
const winner = points.find(p => p[0] === 7);
assert.deepEqual([miss[4],miss[5],miss[6],miss[7]], [1,2,"U",4]);
assert.deepEqual([winner[4],winner[5],winner[6],winner[7]], [1,1,"W",5]);
const contacts = opportunities([miss, winner], 1, "serve");
assert.deepEqual(contacts, [
  [3, { total:2, W:0, U:0, F:0, kept:2 }],
  [5, { total:2, W:1, U:1, F:0, kept:0 }],
]);
assert.deepEqual(opportunities([miss,winner], 1, "return"), []);
const scores = load("data/results.json");
assert.deepEqual(scores[match.id], [2, "1-6 7-6(6) 6-1 3-6 6-4"]);
const featured = load("data/featured.json");
assert.deepEqual(featured.match, match);
assert.deepEqual(featured.result, scores[match.id]);

// Compare the aggregate views to independently joined match ledgers, including reversed slots.
const bucketFor = name => createHash("sha256").update(name).digest("hex").slice(0, 2);
for (const [name, opponent] of [["Carlos Alcaraz", null], ["Carlos Alcaraz", "Novak Djokovic"], ["Novak Djokovic", "Carlos Alcaraz"]]) {
  const matches = archive.filter(m => m.players.includes(name) && (!opponent || m.players.includes(opponent)));
  const aggregate = collectPressure(matches, name, load("data/player-pressure/" + bucketFor(name) + ".json"));
  const expected = [], missing = [0, 0, 0, 0];
  const overlays = new Map();
  for (const m of matches) {
    const key = m.file.split("/").pop().replace(/\.json$/, ""), bucket = key.slice(0, 2);
    if (!overlays.has(bucket)) overlays.set(bucket, load("data/pressure/" + bucket + ".json"));
    const overlay = overlays.get(bucket)[key];
    overlay.uncertain.forEach((n, i) => { missing[i] += n; });
    const ledger = new Map(load(m.file).map(p => [p[0], p]));
    for (const [n, ...holders] of overlay.rows) {
      const p = ledger.get(n);
      expected.push([m.id, n, m.players[p[5] - 1], p[6], p[7], holders.map(h =>
        m.players.filter((_, i) => h & (i + 1)).sort())]);
    }
  }
  assert.deepEqual(aggregate.uncertain, missing);
  assert.deepEqual(aggregate.points.map(p => {
    const names = [name, p.match.players.find(n => n !== name)];
    return [p.match.id, p.number, names[p.winner - 1], p.ending, p.shots,
      p.holders.map(h => names.filter((_, i) => h & (i + 1)).sort())];
  }), expected);
  console.log(name, opponent || "vs. all", matches.length, "matches,", expected.length, "distinct pressure points");
}
