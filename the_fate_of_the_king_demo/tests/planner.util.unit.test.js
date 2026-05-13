const { pickTheme, intentFromTheme, weightedRandom } = require("../planner/index.js");

describe("Planner utility functions", () => {
  describe("pickTheme", () => {
    it("returns arc_progress if activeArc is active", () => {
      const metrics = { army: 150, economy: 150, loyalty: 150, diplomacy: 150 };
      const memory = { recentThemes: [] };
      const activeArc = { status: "active" };
      jest.spyOn(Math, "random").mockReturnValue(0.01);
      expect(pickTheme(metrics, memory, activeArc)).toBe("arc_progress");
      Math.random.mockRestore();
    });
    it("returns a weighted theme based on low metrics", () => {
      const metrics = { army: 100, economy: 100, loyalty: 100, diplomacy: 100 };
      const memory = { recentThemes: [] };
      const activeArc = null;
      jest.spyOn(Math, "random").mockReturnValue(0.01);
      const theme = pickTheme(metrics, memory, activeArc);
      expect(["military", "economy", "loyalty", "diplomacy"]).toContain(theme);
      Math.random.mockRestore();
    });
    it("penalizes last theme", () => {
      const metrics = { army: 150, economy: 150, loyalty: 150, diplomacy: 150 };
      const memory = { recentThemes: ["court"] };
      const activeArc = null;
      jest.spyOn(Math, "random").mockReturnValue(0.99);
      expect(pickTheme(metrics, memory, activeArc)).not.toBe("court");
      Math.random.mockRestore();
    });
  });

  describe("intentFromTheme", () => {
    it("returns correct intent for each theme", () => {
      const metrics = { army: 100, economy: 100, loyalty: 100, diplomacy: 100 };
      const arc = { kind: "rebellion" };
      expect(intentFromTheme("arc_progress", metrics, arc)).toBe("advance_arc_rebellion");
      expect(intentFromTheme("military", metrics, null)).toBe("stabilize_army");
      expect(intentFromTheme("economy", { ...metrics, economy: 150 }, null)).toBe("invest_growth");
      expect(intentFromTheme("loyalty", { ...metrics, loyalty: 150 }, null)).toBe("consolidate_rule");
      expect(intentFromTheme("diplomacy", { ...metrics, diplomacy: 150 }, null)).toBe("secure_alliance");
      expect(intentFromTheme("intrigue", metrics, null)).toBe("uncover_plot");
      expect(intentFromTheme("external", metrics, null)).toBe("manage_neighbors");
      expect(intentFromTheme("church", metrics, null)).toBe("balance_faith_power");
      expect(intentFromTheme("peasantry", metrics, null)).toBe("manage_hardship");
      expect(intentFromTheme("court", metrics, null)).toBe("manage_court");
    });
  });

  describe("weightedRandom", () => {
    it("returns first item if all weights are zero", () => {
      expect(weightedRandom([["a", 0], ["b", 0]])).toBe("a");
    });
    it("returns last item if random is high", () => {
      jest.spyOn(Math, "random").mockReturnValue(0.99);
      expect(weightedRandom([["a", 1], ["b", 1]])).toBe("b");
      Math.random.mockRestore();
    });
    it("handles negative weights gracefully", () => {
      expect(weightedRandom([["a", -5], ["b", 0]])).toBe("a");
    });
  });
});
