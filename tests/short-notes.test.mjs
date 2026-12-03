import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/shortNotes.ts", import.meta.url), "utf8");

test("short-note catalog contains all verified subject chapter links", () => {
  const entries = [...source.matchAll(/subject: "(Physics|Chemistry|Mathematics)", chapter: ("(?:[^"\\\\]|\\\\.)*"), notesUrl: "(https:\\/\\/prepwiser\\.in\\/[^"]+)", formulaUrl: "(https:\\/\\/prepwiser\\.in\\/[^"]+)"/g)];
  assert.equal(entries.length, 97);
  const chapters = entries.map((entry) => JSON.parse(entry[2]));
  assert.equal(new Set(chapters).size, 97, "chapter names must be unique");
  for (const entry of entries) {
    assert.match(entry[3], /^https:\/\/prepwiser\.in\/jee-main\/revision-notes\//);
    assert.match(entry[4], /^https:\/\/prepwiser\.in\/jee-main\/formula-sheets\//);
  }
  assert.equal(entries.filter((entry) => entry[1] === "Physics").length, 37);
  assert.equal(entries.filter((entry) => entry[1] === "Chemistry").length, 29);
  assert.equal(entries.filter((entry) => entry[1] === "Mathematics").length, 31);
});
