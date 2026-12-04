import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/PhysicsQuestionBank.tsx", import.meta.url), "utf8");
const topicMapSource = source.split("const topicMap:")[1].split("const questions:")[0];
const topicMap = new Map();
for (const match of topicMapSource.matchAll(/\{\s*chapter:\s*"([^"]+)"[\s\S]*?topics:\s*\["([^"]+)",\s*"([^"]+)"\]\s*\}/g)) {
  for (const topic of [match[2], match[3]]) topicMap.set(`${match[1]}::${topic}`, 0);
}

const questionsSource = source.split("const questions: Item[] = [")[1].split("\n];")[0];
const questionPattern = /\{\s*id:\s*(\d+),\s*chapter:\s*"([^"]+)",\s*topic:\s*"([^"]+)"[\s\S]*?prompt:\s*"([\s\S]*?)",\s*options:\s*\[([\s\S]*?)\],\s*answer:\s*(\d+),\s*solution:\s*"([\s\S]*?)",\s*tip:\s*"([\s\S]*?)"\s*\}/g;
const questions = [...questionsSource.matchAll(questionPattern)].map((m) => ({
  id: Number(m[1]), chapter: m[2], topic: m[3], prompt: m[4],
  options: [...m[5].matchAll(/"(?:[^"\\]|\\.)*"/g)],
  answer: Number(m[6]), solution: m[7], tip: m[8],
}));

test("Physics bank has at least 520 distinct question records", () => {
  assert.ok(questions.length >= 520, `Found only ${questions.length} parsed questions`);
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length, "Question IDs must be unique");
});

test("every mapped chapter/topic pair has at least ten questions", () => {
  for (const q of questions) {
    const key = `${q.chapter}::${q.topic}`;
    assert.ok(topicMap.has(key), `Question ${q.id} uses unmapped chapter/topic: ${key}`);
    topicMap.set(key, topicMap.get(key) + 1);
  }
  for (const [key, count] of topicMap) {
    assert.ok(count >= 10, `${key} has only ${count} questions`);
  }
});

test("every question has four options, a valid answer index, and an explanation", () => {
  for (const q of questions) {
    assert.equal(q.options.length, 4, `Question ${q.id} must have four options`);
    assert.ok(q.answer >= 0 && q.answer < 4, `Question ${q.id} has an invalid answer index`);
    assert.ok(q.prompt.trim(), `Question ${q.id} has an empty prompt`);
    assert.ok(q.solution.trim(), `Question ${q.id} has no solution`);
    assert.ok(q.tip.trim(), `Question ${q.id} has no learning tip`);
  }
});

test("question records are inside the actual questions array, not trend metadata", () => {
  assert.ok(questions.some(q => q.id === 528), "Question 528 must be part of the rendered question bank");
  const repeatedConceptsSource = source.split("const repeatedConcepts2026 = [")[1].split("\n];")[0];
  assert.doesNotMatch(repeatedConceptsSource, /\bid\s*:/, "Trend metadata must not contain question records");
});
