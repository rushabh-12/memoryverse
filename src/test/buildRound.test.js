import { describe, it, expect } from "vitest";
import { buildRound } from "../game/buildRound.js";

const theme = {
  id: "t",
  objects: [
    { id: "a", label: "A", icon: "tv", zone: "shelf" },
    { id: "b", label: "B", icon: "vcr", zone: "shelf" },
    { id: "c", label: "C", icon: "lamp", zone: "floor" },
    { id: "d", label: "D", icon: "chair", zone: "floor" },
    { id: "e", label: "E", icon: "sofa", zone: "surface" },
  ],
  slots: {
    shelf: [{ x: 20, y: 30 }, { x: 50, y: 30 }, { x: 80, y: 30 }],
    surface: [{ x: 30, y: 70 }, { x: 60, y: 70 }],
    floor: [{ x: 20, y: 85 }, { x: 50, y: 85 }, { x: 80, y: 85 }],
  },
};

function fakeRng(values) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("buildRound (slot-aware)", () => {
  it("returns exactly `count` objects when slots allow", () => {
    const r = buildRound(theme, 3, fakeRng([0.1, 0.5, 0.9, 0.3]));
    expect(r.objects).toHaveLength(3);
  });

  it("clamps to the number of available objects", () => {
    const r = buildRound(theme, 99, fakeRng([0.4]));
    expect(r.objects).toHaveLength(5);
  });

  it("clamps to total slot capacity", () => {
    const small = { ...theme, slots: { shelf: [{ x: 10, y: 10 }], surface: [], floor: [] } };
    const r = buildRound(small, 5, fakeRng([0.4]));
    expect(r.objects).toHaveLength(1);
  });

  it("never places two objects in the same slot", () => {
    const r = buildRound(theme, 5, fakeRng([0.2, 0.7, 0.4, 0.9, 0.1]));
    expect(new Set(r.objects.map((o) => o.slotIndex)).size).toBe(5);
  });

  it("keeps x and y within 0-100", () => {
    const r = buildRound(theme, 5, fakeRng([0, 0.999, 0.5, 0.25, 0.75]));
    for (const o of r.objects) {
      expect(o.x).toBeGreaterThanOrEqual(0);
      expect(o.x).toBeLessThanOrEqual(100);
      expect(o.y).toBeGreaterThanOrEqual(0);
      expect(o.y).toBeLessThanOrEqual(100);
    }
  });

  it("carries through the theme id and preserves icon/label", () => {
    const r = buildRound(theme, 1, fakeRng([0.3]));
    expect(r.themeId).toBe("t");
    expect(r.objects[0]).toHaveProperty("icon");
    expect(r.objects[0]).toHaveProperty("label");
  });
});
