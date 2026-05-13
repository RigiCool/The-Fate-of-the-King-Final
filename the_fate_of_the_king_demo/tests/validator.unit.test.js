const { makeValidator, parseStrictJson, normalizeCard } = require('../validator');

describe('validator helpers', () => {
  test('parseStrictJson handles various inputs', () => {
    expect(parseStrictJson(null)).toBeNull();
    expect(parseStrictJson({ a: 1 })).toEqual({ a: 1 });
    expect(parseStrictJson('not json')).toBeNull();
    expect(parseStrictJson('hello {"x":2} world')).toEqual({ x: 2 });
  });

  test('makeValidator returns errors array', () => {
    const schema = { type: 'object', properties: { a: { type: 'number' } }, required: ['a'] };
    const v = makeValidator(schema);
    expect(v({ a: 1 }).ok).toBe(true);
    const res = v({ a: 'no' });
    expect(res.ok).toBe(false);
    expect(Array.isArray(res.errors)).toBe(true);
  });

  test('normalizeCard normalizes fields and limits lengths', () => {
    const card = {
      title: '  Title  ',
      description: 'Desc',
      choices: [{ text: 'yes', effects: { army: 5 } }]
    };
    const out = normalizeCard(card);
    expect(out.title).toBe('Title');
    expect(out.choices.length).toBe(2);
    expect(out.choices[0].effects.army).toBe(5);

    const longTitle = 'a'.repeat(200);
    expect(normalizeCard({ title: longTitle }).title.length).toBeLessThanOrEqual(120);
  });
});

describe('validator uncovered branches', () => {
  const vmod = require('../validator');

  test('extractFirstJsonObject handles non-string and no object', () => {
    expect(vmod.extractFirstJsonObject(123)).toBeNull();
    expect(vmod.extractFirstJsonObject('no braces here')).toBeNull();
    expect(vmod.extractFirstJsonObject('{a:1}')).toBe('{a:1}');
    expect(vmod.extractFirstJsonObject('foo {"a":1} bar')).toBe('{"a":1}');
  });

  test('clamp clamps values correctly', () => {
    expect(vmod.clamp(5, 1, 10)).toBe(5);
    expect(vmod.clamp(-5, 1, 10)).toBe(1);
    expect(vmod.clamp(15, 1, 10)).toBe(10);
  });

  test('normalizeCard fills missing/invalid fields and truncates', () => {
    let out = vmod.normalizeCard({ title: 'T', description: 'D' });
    expect(out.choices.length).toBe(2);
    out = vmod.normalizeCard({ title: 'T', description: 'D', choices: [{ text: 'x', effects: { army: '7', economy: '8', loyalty: '9', diplomacy: '10' } }] });
    expect(out.choices[0].effects.army).toBe(7);
    const longText = 'a'.repeat(200);
    out = vmod.normalizeCard({ title: longText, description: longText, choices: [{ text: longText, effects: {} }] });
    expect(out.title.length).toBeLessThanOrEqual(120);
    expect(out.description.length).toBeLessThanOrEqual(800);
    expect(out.choices[0].text.length).toBeLessThanOrEqual(180);
    out = vmod.normalizeCard({ title: 'T', description: 'D', arc: { title: 'A', kind: 'war', triggerMetric: 'army', expectedTurns: 10, stakes: 's'.repeat(200) } });
    expect(out.arc.title).toBe('A');
    expect(out.arc.expectedTurns).toBeLessThanOrEqual(8);
    expect(out.arc.stakes.length).toBeLessThanOrEqual(160);
  });
});
