import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summarize, correlation } from "../analysis.js";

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
