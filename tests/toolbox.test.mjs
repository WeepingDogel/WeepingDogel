import test from "node:test";
import assert from "node:assert/strict";
import { transform, methods } from "../app/lib/text.mjs";
import { cross } from "../app/lib/rates.mjs";
test("Text round trips", async () => {
  for (const [mode, inverse] of [
    ["encode", "decode"],
    ["encrypt", "decrypt"],
  ])
    for (const method of Object.keys(methods[mode])) {
      const text = ["morse", "bacon"].includes(method)
        ? "HELLO WORLD"
        : method === "punycode"
          ? "例子.com"
          : "Hello 狗子 🐾";
      const key = ["vigenere", "xor"].includes(method) ? "abc" : "3";
      assert.equal(
        await transform(
          inverse,
          method,
          await transform(mode, method, text, key),
          key,
        ),
        text,
        method,
      );
    }
  assert.equal(
    await transform("encode", "punycode", "例子.com"),
    "xn--fsqu00a.com",
  );
  assert.equal(await transform("encode", "hex", "狗"), "e7 8b 97");
  await assert.rejects(transform("decode", "hex", "fg"));
  assert.equal(
    await transform("hash", "sha256", "abc"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});
test("Cross rates only use dates with both observations", () => {
  const a = { "2026-01-02": 4, "2026-01-01": 2 },
    b = { "2026-01-02": 2 };
  assert.deepEqual(cross(a, b), [{ date: "2026-01-02", value: 2 }]);
  assert.equal(cross(null, a)[0].value, 0.5);
  assert.equal(cross(a, null)[0].value, 2);
  assert.deepEqual(cross(a, {}), []);
});
