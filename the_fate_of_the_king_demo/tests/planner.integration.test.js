const { buildPlannerPacket } = require("../planner/index.js");

describe("buildPlannerPacket integration", () => {
  it("returns correct packet with activeArc", () => {
    const metrics = { army: 100, economy: 100, loyalty: 100, diplomacy: 100 };
    const worldRow = { memory: { recentThemes: [] } };
    const activeArc = { status: "active", kind: "rebellion", phase: "mid", stage: 2, tension: 5, expires_turn: 10 };
    const packet = buildPlannerPacket(metrics, worldRow, activeArc);
    expect(packet.theme).toBeDefined();
    expect([
      "advance_arc_rebellion",
      "stabilize_army",
      "raise_funds",
      "prevent_unrest",
      "avoid_war",
      "manage_hardship",
      "manage_court",
      "uncover_plot",
      "manage_neighbors",
      "balance_faith_power"
    ]).toContain(packet.intent);
    expect(packet.arcDirective).toEqual({
      kind: "rebellion",
      phase: "mid",
      stage: 2,
      tension: 5,
      expiresTurn: 10
    });
  });

  it("returns correct packet with no activeArc", () => {
    const metrics = { army: 150, economy: 150, loyalty: 150, diplomacy: 150 };
    const worldRow = { memory: { recentThemes: [] } };
    const packet = buildPlannerPacket(metrics, worldRow, null);
    expect(packet.theme).toBeDefined();
    expect(packet.intent).toBeDefined();
    expect(packet.arcDirective).toBeNull();
  });

  it("handles missing memory gracefully", () => {
    const metrics = { army: 150, economy: 150, loyalty: 150, diplomacy: 150 };
    const worldRow = {};
    const packet = buildPlannerPacket(metrics, worldRow, null);
    expect(packet.theme).toBeDefined();
    expect(packet.intent).toBeDefined();
  });
});
