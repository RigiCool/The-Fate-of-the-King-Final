const am = require('../world/arc_manager');

describe('arc_manager utilities', () => {
  test('clampInt and randInt boundaries', () => {
    expect(am.clampInt('5', 1, 10)).toBe(5);
    expect(am.clampInt('x', 1, 10)).toBe(1);
    const r = am.randInt(1, 3);
    expect(r).toBeGreaterThanOrEqual(1);
    expect(r).toBeLessThanOrEqual(3);
  });

  test('extra helpers exported', () => {
    expect(am.pickLowestMetric({ army: 10, economy: 5 })).toBe('economy');
    expect(am.kindByMetric('loyalty')).toBe('rebellion');
    const outcome = am.arcOutcome('war', 'failed', 'army');
    expect(outcome).toContain('army');
  });

  test('clamp and enforceArcSeedTurns', () => {
    expect(am.clamp(5, 1, 10)).toBe(5);
    expect(am.clamp(0, 1, 10)).toBe(1);
    const seed = { expectedTurns: 100 };
    const enforced = am.enforceArcSeedTurns(seed, 2);
    expect(enforced.expectedTurns).toBe(am.ARC_LEN_MIN);
    expect(am.enforceArcSeedTurns(null, 4)).toEqual({ expectedTurns: 4 });
  });

  test('longArcStakesHint variations', () => {
    const hint = am.longArcStakesHint('');
    expect(hint).toContain('Long Arc');
    const short = am.longArcStakesHint('short');
    expect(short).toContain('short');
    const long = am.longArcStakesHint('a'.repeat(200));
    expect(long.length).toBeGreaterThan(120);
  });

  test('pickArcGap and pickArcLengthFromHistory behave within bounds', () => {
    const gap = am.pickArcGap();
    expect(gap).toBeGreaterThanOrEqual(am.ARC_GAP_MIN);
    expect(gap).toBeLessThanOrEqual(am.ARC_GAP_MAX);
    const len1 = am.pickArcLengthFromHistory([3, 3, 3, 3, 3, 3]);
    expect(len1).toBeGreaterThanOrEqual(3);
    const len2 = am.pickArcLengthFromHistory([6, 6, 6, 6]);
    expect(len2).toBeGreaterThanOrEqual(3);
  });

  test('normalizeArcSeed rejects invalid kinds/metrics', () => {
    expect(am.normalizeArcSeed({ title: 't', kind: 'x', triggerMetric: 'army' })).toBeNull();
    expect(am.normalizeArcSeed({ title: 't', kind: 'war', triggerMetric: 'x' })).toBeNull();
  });

  test('ensureArcCadenceMemory defaults', () => {
    const m = am.ensureArcCadenceMemory();
    expect(m.nextArcStartTurn).toBe(3);
    expect(Array.isArray(m.arcLengthHistory)).toBe(true);
  });

  test('isArcStartEligible uses nextArcStartTurn', () => {
    expect(am.isArcStartEligible({ memory: { nextArcStartTurn: 5 }, currentTurn: 4 })).toBe(false);
    expect(am.isArcStartEligible({ memory: { nextArcStartTurn: 5 }, currentTurn: 5 })).toBe(true);
  });

  test('normalizeArcSeed rejects bad values', () => {
    expect(am.normalizeArcSeed(null)).toBeNull();
    expect(am.normalizeArcSeed({ title: '', kind: 'x', triggerMetric: 'army' })).toBeNull();
    expect(am.normalizeArcSeed({ title: 't', kind: 'war', triggerMetric: 'army' })).toMatchObject({ kind: 'war' });
  });

  test('defaultArcSeed picks lowest metric', () => {
    const seed = am.defaultArcSeed({ army: 100, economy: 50, diplomacy: 60, loyalty: 70 });
    expect(seed.triggerMetric).toBe('economy');
  });

  test('arcOutcome strings include trigger metric', () => {
    const s = am.arcOutcome('rebellion', 'resolved', 'loyalty');
    expect(s).toContain('loyalty');
  });

  test('advanceArcRow moves stages and ends', () => {
    const arc = am.createActiveArcFromSeed({ title: 't', kind: 'war', triggerMetric: 'army', expectedTurns: 3 }, 1);
    const newArc = am.advanceArcRow(arc, { army: -50, economy: -50, diplomacy: -50, loyalty: -50 }, { army: 200 }, 1);
    expect(newArc.status).not.toBe('active');
  });
});


describe('arc_manager uncovered branches', () => {
  test('kindByMetric returns correct kind for all metrics and default', () => {
    expect(am.kindByMetric('loyalty')).toBe('rebellion');
    expect(am.kindByMetric('diplomacy')).toBe('war');
    expect(am.kindByMetric('economy')).toBe('famine');
    expect(am.kindByMetric('army')).toBe('war');
    expect(am.kindByMetric('unknown')).toBe('intrigue');
  });

  test('advanceArcRow covers all status/branch paths', () => {
    expect(am.advanceArcRow(null, {}, {}, 1)).toBe(null);
    expect(am.advanceArcRow({ status: 'resolved' }, {}, {}, 1)).toEqual({ status: 'resolved' });

    let arc = am.createActiveArcFromSeed({ title: 't', kind: 'war', triggerMetric: 'army', expectedTurns: 3 }, 1);
    arc.tension = 96; arc.stage = 2;
    arc = am.advanceArcRow({ ...arc }, { army: -20, economy: -20, diplomacy: -20, loyalty: -20 }, {}, 2);
    expect(arc.status).toBe('failed');
    expect(arc.phase).toBe('end');
    expect(arc.ended_turn).toBe(2);
    expect(arc.outcome_text).toContain('drained');

    arc = am.createActiveArcFromSeed({ title: 't', kind: 'war', triggerMetric: 'army', expectedTurns: 1 }, 1);
    arc.tension = 50; arc.stage = 1; arc.expires_turn = 2;
    arc = am.advanceArcRow({ ...arc }, {}, { army: 150 }, 2);
    expect(arc.status).toBe('resolved');
    expect(arc.phase).toBe('end');
    expect(arc.ended_turn).toBe(2);
    expect(arc.outcome_text).toContain('secured');

    arc = am.createActiveArcFromSeed({ title: 't', kind: 'war', triggerMetric: 'army', expectedTurns: 1 }, 1);
    arc.tension = 50; arc.stage = 1; arc.expires_turn = 2;
    arc = am.advanceArcRow({ ...arc }, {}, { army: 100 }, 2);
    expect(arc.status).toBe('failed');
    expect(arc.phase).toBe('end');
    expect(arc.ended_turn).toBe(2);
    expect(arc.outcome_text).toContain('drained');

    arc = am.createActiveArcFromSeed({ title: 't', kind: 'war', triggerMetric: 'army', expectedTurns: 3 }, 1);
    arc.tension = 15; arc.stage = 3;
    arc = am.advanceArcRow({ ...arc }, {}, {}, 2);
    expect(arc.status).toBe('resolved');
    expect(arc.phase).toBe('end');
    expect(arc.ended_turn).toBe(2);
    expect(arc.outcome_text).toContain('secured');
  });
});
