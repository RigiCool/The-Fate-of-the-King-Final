const ws = require('../world/world_state');

describe('world_state utilities', () => {
  test('createInitialWorldState contains proper keys', () => {
    const w = ws.createInitialWorldState({ name: 'A', age: 30 });
    expect(w.turn).toBe(0);
    expect(w.king.name).toBe('A');
  });

  test('applyChoiceToMemory updates summaries and themes', () => {
    const base = { turn: 0, memory: { recentThemes: [] } };
    const card = { title: 'T', description: 'D', choices: [{ text: 'yes' }] };
    const next = ws.applyChoiceToMemory(base, card, 0, 'foo');
    expect(next.turn).toBe(1);
    expect(next.memory.lastEventSummary).toContain('T:');
    expect(next.memory.recentThemes[0]).toBe('foo');
  });
});

describe('world_state uncovered branches', () => {
  const ws = require('../world/world_state');

  test('summarizeCard handles missing/empty fields and long description', () => {
    expect(ws.createInitialWorldState).toBeDefined();
    expect(ws.summarizeCard({})).toBe(':');
    expect(ws.summarizeCard({ title: 'T' })).toBe('T:');
    expect(ws.summarizeCard({ description: 'D' })).toBe(': D');
    const longDesc = 'a'.repeat(200);
    expect(ws.summarizeCard({ title: 'T', description: longDesc })).toBe('T: ' + 'a'.repeat(177) + '...');
  });

  test('applyChoiceToMemory handles missing choices, themes, and memory', () => {
    const base = { turn: 2 };
    const card = { title: 'T', description: 'D' };
    const next = ws.applyChoiceToMemory(base, card, 0, undefined);
    expect(next.turn).toBe(3);
    expect(next.memory.lastChoiceSummary).toBe('');
    const base2 = { turn: 1 };
    const next2 = ws.applyChoiceToMemory(base2, card, 0, 'bar');
    expect(next2.memory.recentThemes[0]).toBe('bar');
    const base3 = { turn: 1, memory: { recentThemes: null } };
    const next3 = ws.applyChoiceToMemory(base3, card, 0, 'baz');
    expect(Array.isArray(next3.memory.recentThemes)).toBe(true);
    expect(next3.memory.recentThemes[0]).toBe('baz');
    const card2 = { title: 'T', description: 'D', choices: [{ text: 'x'.repeat(300) }] };
    const next4 = ws.applyChoiceToMemory(base, card2, 0, 'foo');
    expect(next4.memory.lastChoiceSummary.length).toBe(220);
  });
});
