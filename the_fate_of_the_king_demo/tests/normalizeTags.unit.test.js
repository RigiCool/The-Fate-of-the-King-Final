const { normalizeTags } = require("../planner/index.js");

describe("normalizeTags", () => {
  it("returns empty array for non-array input", () => {
    expect(normalizeTags(null)).toEqual([]);
    expect(normalizeTags(undefined)).toEqual([]);
    expect(normalizeTags(123)).toEqual([]);
  });
  it("removes duplicates, trims, and normalizes", () => {
    expect(normalizeTags(["Tag!", "tag", "  tag  ", "t@#2", "t@#2"]))
      .toEqual(["tag", "t_2"]);
  });
  it("filters out short/empty tags", () => {
    expect(normalizeTags(["a", "b", "ok", "good_tag"]))
      .toEqual(["ok", "good_tag"]);
  });
  it("limits to 12 tags", () => {
    const tags = Array.from({length: 20}, (_, i) => `tag${i}`);
    expect(normalizeTags(tags).length).toBe(12);
  });
});
