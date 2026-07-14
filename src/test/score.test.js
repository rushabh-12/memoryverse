import { describe, it, expect } from "vitest";
import { scoreRound } from "../game/score.js";

const objs = [
  { id: "chair", label: "Chair" },
  { id: "clock", label: "Clock" },
  { id: "key", label: "Key" },
];

describe("scoreRound — select mode", () => {
  it("marks selected ids as correct and unselected as missed", () => {
    const r = scoreRound(objs, ["chair", "key"], "select");
    expect(r.correct).toEqual(["chair", "key"]);
    expect(r.missed).toEqual(["clock"]);
    expect(r.wrong).toEqual([]);
  });

  it("counts an id not in the room as wrong", () => {
    const r = scoreRound(objs, ["chair", "umbrella"], "select");
    expect(r.correct).toEqual(["chair"]);
    expect(r.wrong).toEqual(["umbrella"]);
    expect(r.missed).toEqual(["clock", "key"]);
  });

  it("computes accuracy as correct over total objects", () => {
    const r = scoreRound(objs, ["chair", "key"], "select");
    expect(r.accuracy).toBe(67); // 2/3 rounded
  });

  it("scores correct*10 minus 2 per wrong, floored at 0", () => {
    const r = scoreRound(objs, ["chair", "umbrella", "sofa"], "select");
    expect(r.score).toBe(6); // 1*10 - 2*2 = 6
  });
});

const typed = [
  { id: "sofa", label: "Sofa", synonyms: ["couch"] },
  { id: "books", label: "Books" },
  { id: "key", label: "Key" },
];

describe("scoreRound — type mode", () => {
  it("matches case-insensitively and trims whitespace", () => {
    const r = scoreRound(typed, ["  KEY ", "Books"], "type");
    expect(r.correct.sort()).toEqual(["books", "key"]);
  });

  it("matches a trailing plural s (book -> books)", () => {
    const r = scoreRound(typed, ["book"], "type");
    expect(r.correct).toEqual(["books"]);
  });

  it("matches a synonym (couch -> sofa)", () => {
    const r = scoreRound(typed, ["couch"], "type");
    expect(r.correct).toEqual(["sofa"]);
  });

  it("treats an unknown word as wrong and keeps the raw text", () => {
    const r = scoreRound(typed, ["lamp"], "type");
    expect(r.wrong).toEqual(["lamp"]);
    expect(r.correct).toEqual([]);
  });

  it("counts duplicate guesses for the same object only once", () => {
    const r = scoreRound(typed, ["key", "key"], "type");
    expect(r.correct).toEqual(["key"]);
    expect(r.score).toBe(10);
  });

  it("ignores empty/whitespace-only guesses", () => {
    const r = scoreRound(typed, ["", "   ", "key"], "type");
    expect(r.correct).toEqual(["key"]);
    expect(r.wrong).toEqual([]);
  });
});
