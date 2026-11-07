import { test } from "node:test";
import assert from "node:assert/strict";
import { drawAssignments } from "../lib/draw.mjs";

const ids = ["a", "b", "c", "d", "e", "f"];

test("everyone gives and receives exactly once, never to themselves", () => {
  for (let i = 0; i < 200; i++) {
    const result = drawAssignments(ids);
    assert.deepEqual(Object.keys(result).sort(), ids);
    assert.deepEqual(Object.values(result).sort(), ids);
    for (const [g, r] of Object.entries(result)) assert.notEqual(g, r);
  }
});

test("respects forbidden pairs", () => {
  const forbidden = new Set(["a>b", "b>a", "c>d", "d>c", "e>f", "f>e"]);
  for (let i = 0; i < 200; i++) {
    const result = drawAssignments(ids, forbidden);
    for (const [g, r] of Object.entries(result)) assert.ok(!forbidden.has(`${g}>${r}`));
  }
});

test("returns null when no draw is possible", () => {
  // With three people, a may not give to b or c.
  assert.equal(drawAssignments(["a", "b", "c"], new Set(["a>b", "a>c"])), null);
  // Two couples among three people leaves c the only option for both a and b.
  assert.equal(drawAssignments(["a", "b", "c"], new Set(["a>b", "b>a"])), null);
});

test("produces varied results", () => {
  const seen = new Set();
  for (let i = 0; i < 100; i++) seen.add(JSON.stringify(drawAssignments(ids)));
  assert.ok(seen.size > 10);
});
