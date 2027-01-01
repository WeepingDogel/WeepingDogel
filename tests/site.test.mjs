import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import profile from "../app/data/profile.json" with { type: "json" };
const html = async (path) =>
  readFile(
    new URL("../.output/public/" + path + "index.html", import.meta.url),
    "utf8",
  );
test("Static homepage contains the original project and contact destinations", async () => {
  const page = await html("");
  assert.equal(profile.projects.length, 10);
  for (const { url } of [...profile.projects, ...profile.contacts])
    assert.ok(page.includes(`href="${url}"`), url);
  for (const id of ["intro", "projects", "skills", "devices", "gh-stats"])
    assert.ok(page.includes(`id="${id}"`), id);
  for (const skill of Object.values(profile.skills).flat())
    assert.ok(page.includes(skill), skill);
});
test("Direct navigation to tools and donation routes", async () => {
  const tools = await html("tools/");
  assert.equal(tools.match(/class="world-clock/g)?.length, 41);
  for (const id of [
    "world-clock",
    "year-progress",
    "calculator",
    "currency",
    "temperature",
    "weight",
    "length",
    "hash",
    "encrypt",
    "encode",
  ])
    assert.ok(tools.includes(`id="${id}"`), id);
  assert.match(await html("donate/"), /src="\/donate\/weixin.jpg"/);
  assert.deepEqual(
    await readFile("public/donate/weixin.jpg"),
    await readFile(".output/public/donate/weixin.jpg"),
  );
});
