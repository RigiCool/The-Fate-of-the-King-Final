const { clamp, extractFirstJsonObject, parseStrictJson } = require("../validator/index.js");

describe("validator utilities", () => {
  describe("clamp", () => {
    it("clamps within range", () => {
      expect(clamp(5, 1, 10)).toBe(5);
      expect(clamp(-5, 1, 10)).toBe(1);
      expect(clamp(15, 1, 10)).toBe(10);
    });
  });

  describe("extractFirstJsonObject", () => {
    it("extracts first JSON object from string", () => {
      expect(extractFirstJsonObject("foo {\"a\":1} bar {\"b\":2}")).toBe("{\"a\":1}");
    });
    it("returns null if no object", () => {
      expect(extractFirstJsonObject("no braces here")).toBeNull();
    });
  });

  describe("parseStrictJson", () => {
    it("parses valid JSON string", () => {
      expect(parseStrictJson('{"a":1}')).toEqual({a:1});
    });
    it("returns null for invalid JSON", () => {
      expect(parseStrictJson('not json')).toBeNull();
    });
    it("extracts and parses first object if possible", () => {
      expect(parseStrictJson('foo {"a":2} bar')).toEqual({a:2});
    });
    it("returns object as-is if already object", () => {
      expect(parseStrictJson({b:3})).toEqual({b:3});
    });
    it("returns null for null/undefined", () => {
      expect(parseStrictJson(null)).toBeNull();
      expect(parseStrictJson(undefined)).toBeNull();
    });
  });
});
