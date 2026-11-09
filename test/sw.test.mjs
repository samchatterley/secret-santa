// The service worker's file list and page mapping, checked against public/ and netlify.toml.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import vm from "node:vm";

const root = new URL("../public/", import.meta.url).pathname;
const code = readFileSync(join(root, "sw.js"), "utf8");
const { SHELL, pageFor } = vm.runInNewContext(`${code};({ SHELL, pageFor })`, {});

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

test("the offline cache lists every file in public/", () => {
  const files = walk(root).map((f) => `/${relative(root, f)}`).filter((f) => f !== "/sw.js" && !f.split("/").pop().startsWith("."));
  assert.deepEqual([...SHELL].sort(), files.sort());
});

test("pages map like the Netlify rewrites", () => {
  assert.equal(pageFor("/"), "/index.html");
  assert.equal(pageFor("/e/abc123"), "/event.html");
  assert.equal(pageFor("/e/abc123/admin"), "/admin.html");
  assert.equal(pageFor("/privacy"), "/privacy.html");
  assert.equal(pageFor("/style.css"), "/style.css");
  const toml = readFileSync(new URL("../netlify.toml", import.meta.url), "utf8");
  for (const [, from, to] of toml.matchAll(/from = "([^"]+)"\s+to = "([^"]+)"/g)) {
    assert.equal(pageFor(from.replace(":id", "abc123")), to, from);
  }
});
