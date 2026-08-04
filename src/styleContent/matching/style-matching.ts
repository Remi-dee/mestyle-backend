/**
 * Mestyle persona → look matching.
 *
 * Pure, dependency-free scoring so it is trivially testable and easy to tune.
 * A look is scored on two co-equal pillars:
 *   - VIBE: occasion + colour   (how you dress / what you love)
 *   - BODY: shape + skin tone    (what actually flatters you)
 *
 * Score is normalised over the dimensions that are ACTUALLY applicable for a
 * given (persona, style) pair — a dimension only counts when the persona has
 * that preference AND the style carries the data to match it. This means a
 * look that hasn't been tagged for body yet is scored on vibe alone rather than
 * being unfairly pushed to the bottom. As creators tag more, matches sharpen.
 */

// Tunable weights. Vibe (55) leads ties; body (45) is a heavy, co-equal pillar.
export const MATCH_WEIGHTS = {
  occasion: 30, // vibe
  colour: 25, // vibe
  bodyShape: 30, // body
  skinTone: 15, // body
} as const;

export interface PersonaLike {
  occasion?: string[];
  colorPreference?: string[];
  bodyShape?: string;
  skinTone?: string;
}

export interface StyleLike {
  occasions?: string[];
  categories?: string[];
  tags?: string[];
  colors?: string[];
  flatteringBodyShapes?: string[];
  suitableSkinTones?: string[];
  title?: string;
}

export interface MatchResult {
  /** 0–100, normalised over applicable dimensions. */
  score: number;
  /** Short, user-facing "why this matches you" strings. */
  reasons: string[];
}

/**
 * Coerce a value into a clean string[]. The creator form sends array fields as
 * `JSON.stringify(arr)` over multipart, and without a transform pipe Mongoose
 * stores them malformed (e.g. `['["Owambe"]']` or `'["Owambe"]'`). This unwraps
 * all those shapes back into `['Owambe']` so matching and display are reliable.
 */
export function toStringArray(v: unknown): string[] {
  if (Array.isArray(v)) {
    if (
      v.length === 1 &&
      typeof v[0] === 'string' &&
      v[0].trim().startsWith('[')
    ) {
      try {
        const parsed = JSON.parse(v[0]);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x));
      } catch {
        /* fall through */
      }
    }
    return v.map((x) => String(x));
  }
  if (typeof v === 'string') {
    const s = v.trim();
    if (s.startsWith('[')) {
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x));
      } catch {
        /* fall through */
      }
    }
    return s ? [s] : [];
  }
  return [];
}

const norm = (v?: string): string => (v || '').trim().toLowerCase();
const normList = (v?: string[]): string[] =>
  (Array.isArray(v) ? v : []).map(norm).filter(Boolean);

/** Case-insensitive fuzzy contains between two token pools. */
const overlap = (a: string[], pool: string[]): string[] =>
  a.filter((x) => pool.some((p) => p === x || p.includes(x) || x.includes(p)));

const titleCase = (s: string): string =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

export function computeMatch(
  persona: PersonaLike,
  style: StyleLike,
): MatchResult {
  let earned = 0;
  let applicable = 0;
  const reasons: string[] = [];

  // --- VIBE: occasion (any overlap earns the dimension; a look for ONE of your
  //     occasions is fully relevant — don't dock it for your other occasions) ---
  const pOcc = normList(persona.occasion);
  const sOcc = normList(style.occasions);
  if (pOcc.length && sOcc.length) {
    applicable += MATCH_WEIGHTS.occasion;
    const hits = overlap(pOcc, sOcc);
    if (hits.length) {
      earned += MATCH_WEIGHTS.occasion;
      const extra = hits.length > 1 ? ` +${hits.length - 1} more` : '';
      reasons.push(`Perfect for ${titleCase(hits[0])}${extra}`);
    }
  }

  // --- VIBE: colour (matched against explicit colours, then tags/categories) ---
  const pCol = normList(persona.colorPreference);
  const colourPool = [
    ...normList(style.colors),
    ...normList(style.tags),
    ...normList(style.categories),
  ];
  if (pCol.length && colourPool.length) {
    applicable += MATCH_WEIGHTS.colour;
    const hits = overlap(pCol, colourPool);
    if (hits.length) {
      earned += MATCH_WEIGHTS.colour;
      reasons.push(`In your ${titleCase(hits[0])} palette`);
    }
  }

  // --- BODY: shape ---
  const pShape = norm(persona.bodyShape);
  const sShapes = normList(style.flatteringBodyShapes);
  if (pShape && sShapes.length) {
    applicable += MATCH_WEIGHTS.bodyShape;
    if (sShapes.includes(pShape)) {
      earned += MATCH_WEIGHTS.bodyShape;
      reasons.push(`Flatters ${titleCase(pShape)} shapes`);
    }
  }

  // --- BODY: skin tone ---
  const pTone = norm(persona.skinTone);
  const sTones = normList(style.suitableSkinTones);
  if (pTone && sTones.length) {
    applicable += MATCH_WEIGHTS.skinTone;
    if (sTones.includes(pTone)) {
      earned += MATCH_WEIGHTS.skinTone;
      reasons.push('Complements your skin tone');
    }
  }

  const score = applicable > 0 ? Math.round((earned / applicable) * 100) : 0;
  return { score, reasons };
}
