const { makeValidator } = require("../validator");
const { CARD_SCHEMA } = require("../schema/card_schema");
const { KING_SCHEMA } = require("../schema/king_schema");
const { ARC_SEED_SCHEMA } = require("../schema/arc_seed_schema");

const validCard = {
  title: "Siege of the Northern Stronghold",
  description: "The enemy army approaches with banners aloft. Your courtiers demand immediate action.",
  choices: [
    {
      text: "Launch a pre-emptive strike",
      effects: { army: -5, economy: -8, loyalty: 2, diplomacy: -2 }
    },
    {
      text: "Fortify walls and pray",
      effects: { army: 3, economy: -4, loyalty: 1, diplomacy: 0 }
    }
  ]
};

const validCardWithArc = {
  ...validCard,
  arc: {
    title: "The Northern Rebellion",
    kind: "rebellion",
    expectedTurns: 4,
    triggerMetric: "loyalty",
    stakes: "If the rebellion spreads, the northern provinces will secede."
  }
};

const validKing = {
  name: "Aldric the Wise",
  age: 32,
  description: "A merchant prince turned king through cunning diplomacy and strategic marriages."
};

const validateCard = makeValidator(CARD_SCHEMA.schema);
const validateKing = makeValidator(KING_SCHEMA.schema);
const validateArcSeed = makeValidator(ARC_SEED_SCHEMA);

describe("contract tests: Card schema (mock)", () => {
  test("valid card without arc passes validation", () => {
    const result = validateCard(validCard);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test("valid card with arc passes validation", () => {
    const result = validateCard(validCardWithArc);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test("missing required field (title) fails", () => {
    const bad = { ...validCard };
    delete bad.title;
    const result = validateCard(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].message).toMatch(/required/);
  });

  test("too few choices fails", () => {
    const bad = { ...validCard, choices: [validCard.choices[0]] };
    const result = validateCard(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].message).toMatch(/must NOT have fewer than 2 items|minItems/);
  });

  test("invalid choices structure (string instead of array) fails", () => {
    const bad = {
      title: "Haunted Feast",
      description: "A cursed banquet drains morale.",
      choices: "not-an-array"
    };
    const result = validateCard(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].message).toMatch(/must be array/);
  });

  test("missing effects in choice fails", () => {
    const bad = {
      ...validCard,
      choices: [{ text: "Choice without effects" }, validCard.choices[1]]
    };
    const result = validateCard(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("effect value out of range fails", () => {
    const bad = {
      ...validCard,
      choices: [
        { ...validCard.choices[0], effects: { ...validCard.choices[0].effects, army: 50 } },
        validCard.choices[1]
      ]
    };
    const result = validateCard(bad);
    expect(result.ok).toBe(false);
  });
});

describe("contract tests: Arc seed (nested in card)", () => {
  test("valid arc seed passes validation", () => {
    const arc = validCardWithArc.arc;
    const result = validateArcSeed(arc);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test("arc missing required field (kind) fails", () => {
    const bad = { ...validCardWithArc.arc };
    delete bad.kind;
    const result = validateArcSeed(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("arc with invalid kind enum value fails", () => {
    const bad = { ...validCardWithArc.arc, kind: "invalid_kind" };
    const result = validateArcSeed(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("arc expectedTurns out of range fails", () => {
    const bad = { ...validCardWithArc.arc, expectedTurns: 1 };
    const result = validateArcSeed(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("arc with invalid triggerMetric enum fails", () => {
    const bad = { ...validCardWithArc.arc, triggerMetric: "invalid_metric" };
    const result = validateArcSeed(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("arc stakes exceeds max length fails", () => {
    const bad = { ...validCardWithArc.arc, stakes: "x".repeat(161) };
    const result = validateArcSeed(bad);
    expect(result.ok).toBe(false);
  });

  test("card with invalid nested arc fails", () => {
    const badCard = {
      ...validCard,
      arc: { ...validCardWithArc.arc, kind: "not_a_kind" }
    };
    const result = validateCard(badCard);
    expect(result.ok).toBe(false);
  });
});

describe("contract tests: King schema (mock)", () => {
  test("valid king passes validation", () => {
    const result = validateKing(validKing);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test("missing required field (name) fails", () => {
    const bad = { ...validKing };
    delete bad.name;
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].message).toMatch(/required/);
  });

  test("missing required field (age) fails", () => {
    const bad = { ...validKing };
    delete bad.age;
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("missing required field (description) fails", () => {
    const bad = { ...validKing };
    delete bad.description;
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("age below minimum fails", () => {
    const bad = { ...validKing, age: 10 };
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("age above maximum fails", () => {
    const bad = { ...validKing, age: 100 };
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("age is not integer fails", () => {
    const bad = { ...validKing, age: 32.5 };
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
  });

  test("name exceeds max length fails", () => {
    const bad = { ...validKing, name: "x".repeat(61) };
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
  });

  test("description exceeds max length fails", () => {
    const bad = { ...validKing, description: "x".repeat(801) };
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
  });

  test("King with empty name fails", () => {
    const bad = { ...validKing, name: "" };
    const result = validateKing(bad);
    expect(result.ok).toBe(false);
  });
});
