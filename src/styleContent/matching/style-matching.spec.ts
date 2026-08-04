import { computeMatch, MATCH_WEIGHTS, toStringArray } from './style-matching';

describe('toStringArray', () => {
  it('passes through a clean array', () => {
    expect(toStringArray(['Owambe', 'Church'])).toEqual(['Owambe', 'Church']);
  });
  it('unwraps a JSON string', () => {
    expect(toStringArray('["Owambe","Church"]')).toEqual(['Owambe', 'Church']);
  });
  it('unwraps a single-element array holding a JSON string (Mongoose miscast)', () => {
    expect(toStringArray(['["Owambe","Church"]'])).toEqual([
      'Owambe',
      'Church',
    ]);
  });
  it('wraps a plain non-JSON string', () => {
    expect(toStringArray('Owambe')).toEqual(['Owambe']);
  });
  it('returns [] for empty / null / undefined', () => {
    expect(toStringArray('')).toEqual([]);
    expect(toStringArray(null)).toEqual([]);
    expect(toStringArray(undefined)).toEqual([]);
  });
});

describe('computeMatch', () => {
  const persona = {
    occasion: ['Owambe', 'Church'],
    colorPreference: ['Burgundy', 'Emerald'],
    bodyShape: 'Hourglass',
    skinTone: 'Deep',
  };

  it('scores a perfect match across all four dimensions at 100', () => {
    const { score, reasons } = computeMatch(persona, {
      occasions: ['Owambe'],
      colors: ['Burgundy'],
      flatteringBodyShapes: ['Hourglass'],
      suitableSkinTones: ['Deep'],
    });
    expect(score).toBe(100);
    expect(reasons.length).toBe(4);
    expect(reasons).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Owambe'),
        'Flatters Hourglass shapes',
        'Complements your skin tone',
      ]),
    );
  });

  it('is case- and whitespace-insensitive', () => {
    const { score } = computeMatch(persona, {
      occasions: ['  owambe '],
      colors: ['BURGUNDY'],
      flatteringBodyShapes: ['hourglass'],
      suitableSkinTones: ['deep'],
    });
    expect(score).toBe(100);
  });

  it('does not penalise a look for body data it has not been tagged with yet', () => {
    // Vibe-only look: occasion + colour match, no body fields → scored on the
    // two applicable (vibe) dimensions alone.
    const vibeOnly = computeMatch(persona, {
      occasions: ['Owambe'],
      colors: ['Burgundy'],
    });
    // A look that IS tagged for body but does not fit this persona pays for it.
    const mismatchedBody = computeMatch(persona, {
      occasions: ['Owambe'],
      colors: ['Burgundy'],
      flatteringBodyShapes: ['Pear'],
      suitableSkinTones: ['Fair'],
    });

    expect(vibeOnly.score).toBe(100); // body excluded, not zeroed
    expect(mismatchedBody.score).toBe(55); // vibe 55 of applicable 100
    expect(vibeOnly.score).toBeGreaterThan(mismatchedBody.score);
    expect(vibeOnly.reasons).toContain('Perfect for Owambe');
  });

  it('reads matching colour from tags/categories when no explicit colors field', () => {
    const { score } = computeMatch(
      { colorPreference: ['Burgundy'] },
      { tags: ['burgundy', 'evening'] },
    );
    expect(score).toBe(100); // one persona colour, matched in the pool
  });

  it('returns 0 with no reasons when nothing is applicable', () => {
    const { score, reasons } = computeMatch(persona, {
      title: 'A look with no matchable metadata',
    });
    expect(score).toBe(0);
    expect(reasons).toEqual([]);
  });

  it('gives body its full co-equal weight', () => {
    // Persona with only body prefs; style flatters both → 100.
    const bodyOnly = { bodyShape: 'Rectangle', skinTone: 'Medium' };
    const { score } = computeMatch(bodyOnly, {
      flatteringBodyShapes: ['Rectangle'],
      suitableSkinTones: ['Medium'],
    });
    expect(score).toBe(100);
    // sanity: body pillar weight is a heavy share of the total
    const total =
      MATCH_WEIGHTS.occasion +
      MATCH_WEIGHTS.colour +
      MATCH_WEIGHTS.bodyShape +
      MATCH_WEIGHTS.skinTone;
    expect((MATCH_WEIGHTS.bodyShape + MATCH_WEIGHTS.skinTone) / total).toBeGreaterThanOrEqual(0.4);
  });
});
