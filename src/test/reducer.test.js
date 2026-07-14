import { describe, it, expect } from "vitest";
import { gameReducer, initialState } from "../game/reducer.js";

const round = { themeId: "scifi", objects: [{ id: "a", x: 10, y: 10 }] };
const result = { correct: ["a"], missed: [], wrong: [], accuracy: 100, score: 10 };

describe("gameReducer", () => {
  it("starts at the start phase with no round or theme", () => {
    expect(initialState.phase).toBe("start");
    expect(initialState.round).toBeNull();
    expect(initialState.themeId).toBeNull();
  });

  it("START_GAME moves to observe, stores round + themeId", () => {
    const s = gameReducer(initialState, { type: "START_GAME", round, themeId: "scifi" });
    expect(s.phase).toBe("observe");
    expect(s.round).toBe(round);
    expect(s.themeId).toBe("scifi");
    expect(s.result).toBeNull();
  });

  it("END_OBSERVE moves observe -> recall", () => {
    const s = gameReducer({ phase: "observe", round, result: null, themeId: "scifi" }, { type: "END_OBSERVE" });
    expect(s.phase).toBe("recall");
  });

  it("SUBMIT_RECALL moves recall -> results, stores result", () => {
    const s = gameReducer({ phase: "recall", round, result: null, themeId: "scifi" }, { type: "SUBMIT_RECALL", result });
    expect(s.phase).toBe("results");
    expect(s.result).toBe(result);
  });

  it("RESET returns to initial state", () => {
    const s = gameReducer({ phase: "results", round, result, themeId: "scifi" }, { type: "RESET" });
    expect(s).toEqual(initialState);
  });

  it("ignores unknown actions", () => {
    expect(gameReducer(initialState, { type: "NOPE" })).toBe(initialState);
  });
});
