import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import profile from "../app/data/profile.json" with { type: "json" };
const html = async (path) =>
  readFile(
    new URL("../dist/" + path + "index.html", import.meta.url),
    "utf8",
  );
test("Static homepage contains the original project and contact destinations", async () => {
  const page = await html("");
  assert.equal(profile.projects.length, 10);
  for (const { url } of [...profile.projects, ...profile.contacts])
    assert.ok(page.includes(`href="${url}"`), url);
  for (const id of ["intro", "projects", "skills", "devices", "gh-stats"])
    assert.ok(page.includes(`id="${id}"`), id);
  for (const skill of Object.values(profile.skills).flat()) {
    assert.ok(page.includes(skill), skill);
    const url = `/skills/${skill.toLowerCase().replace(/[^a-z0-9]/g, "")}.svg`;
    assert.ok(page.includes(`src="${url}"`), skill);
    assert.match(await readFile("dist" + url, "utf8"), /<svg\b/);
  }
});
test("Direct navigation to tools and donation routes", async () => {
  const tools = await html("tools/");
  assert.ok(!tools.includes("Encode · Encrypt · Hash"));
  assert.equal(tools.match(/class="world-clock/g)?.length, 41);
  for (const id of [
    "world-clock",
    "year-progress",
    "calculator",
    "currency",
    "fuel",
    "temperature",
    "weight",
    "length",
    "text",
    "hash",
    "encrypt",
    "encode",
  ])
    assert.ok(tools.includes(`id="${id}"`), id);
  assert.match(await html("donate/"), /src="\/donate\/weixin.jpg"/);
  assert.deepEqual(
    await readFile("public/donate/weixin.jpg"),
    await readFile("dist/donate/weixin.jpg"),
  );
});