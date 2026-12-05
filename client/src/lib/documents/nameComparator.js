const ENGLISH_HONORIFICS = new Set([
  'smt',
  'shri',
  'sri',
  'mr',
  'mrs',
  'ms',
  'miss',
  'dr',
  'md',
]);

export const NAME_COMPARISON_OUTCOMES = {
  STRONG_SIMILARITY: 'strong_similarity',
  POSSIBLE_VARIATION: 'possible_variation',
  SIGNIFICANT_DIFFERENCE: 'significant_difference',
  INSUFFICIENT_TEXT: 'insufficient_text',
};

export const DEFAULT_COMPARISON_THRESHOLDS = {
  strongThreshold: 0.85,
  variationThreshold: 0.6,
};

/**
 * Detects dominant script of a name string ('bn', 'en', 'mixed', or 'empty').
 * @param {string} text
 * @returns {'bn' | 'en' | 'mixed' | 'empty'}
 */
export function detectNameScript(text) {
  if (!text || typeof text !== 'string') return 'empty';
  const hasBengali = /[\u0980-\u09FF]/.test(text);
  const hasLatin = /[A-Za-z]/.test(text);

  if (hasBengali && hasLatin) return 'mixed';
  if (hasBengali) return 'bn';
  if (hasLatin) return 'en';
  return 'empty';
}

/**
 * Normalizes Bengali Unicode text:
 * - NFC normalization
 * - Removes zero-width characters
 * - Normalizes decomposed nukta sequences and common khanda-ta variants
 * - Removes punctuation and collapses whitespace
 * @param {string} text
 * @returns {string}
 */
export function normalizeBengaliName(text) {
  if (!text || typeof text !== 'string') return '';

  return text
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u09AF\u09BC/g, 'য়')
    .replace(/\u09A1\u09BC/g, 'ড়')
    .replace(/\u09A2\u09BC/g, 'ঢ়')
    .replace(/[^\u0980-\u09FF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes English name text:
 * - Lowercase, remove punctuation, collapse extra spaces
 * - Optionally strip common honorific prefixes
 * @param {string} text
 * @param {{ stripHonorifics?: boolean }} [options]
 * @returns {string}
 */
export function normalizeEnglishName(text, options = {}) {
  if (!text || typeof text !== 'string') return '';
  const stripHonorifics = options.stripHonorifics !== false;

  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  const tokens = cleaned.split(' ');
  const filtered = stripHonorifics
    ? tokens.filter((tok) => !ENGLISH_HONORIFICS.has(tok))
    : tokens;

  return filtered.join(' ').trim();
}

/**
 * Normalizes a name according to its detected script.
 * @param {string} text
 * @param {{ stripHonorifics?: boolean }} [options]
 * @returns {{ normalized: string, script: 'bn' | 'en' | 'mixed' | 'empty' }}
 */
export function normalizeName(text, options = {}) {
  const script = detectNameScript(text);
  if (script === 'bn') {
    return { normalized: normalizeBengaliName(text), script };
  }
  if (script === 'en') {
    return { normalized: normalizeEnglishName(text, options), script };
  }
  if (script === 'mixed') {
    const cleaned = String(text)
      .normalize('NFC')
      .toLowerCase()
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[^\u0980-\u09FFa-z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return { normalized: cleaned, script };
  }
  return { normalized: '', script: 'empty' };
}

function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function stringSimilarity(a, b) {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  return 1 - levenshteinDistance(a, b) / maxLen;
}

/**
 * Compares two names textually using normalized token-sorted similarity.
 * Never claims identity verification or auto-rejects.
 *
 * @param {string} nameA
 * @param {string} nameB
 * @param {{ strongThreshold?: number, variationThreshold?: number, stripHonorifics?: boolean }} [options]
 * @returns {{
 *   outcome: string,
 *   similarity: number | null,
 *   normalizedA: string,
 *   normalizedB: string,
 *   scriptA: string,
 *   scriptB: string,
 *   scriptMismatch: boolean
 * }}
 */
export function compareNames(nameA, nameB, options = {}) {
  const strongThreshold =
    options.strongThreshold ?? DEFAULT_COMPARISON_THRESHOLDS.strongThreshold;
  const variationThreshold =
    options.variationThreshold ??
    DEFAULT_COMPARISON_THRESHOLDS.variationThreshold;

  const normA = normalizeName(nameA, options);
  const normB = normalizeName(nameB, options);

  if (normA.normalized.length < 2 || normB.normalized.length < 2) {
    return {
      outcome: NAME_COMPARISON_OUTCOMES.INSUFFICIENT_TEXT,
      similarity: null,
      normalizedA: normA.normalized,
      normalizedB: normB.normalized,
      scriptA: normA.script,
      scriptB: normB.script,
      scriptMismatch: false,
    };
  }

  if (normA.script !== normB.script) {
    return {
      outcome: NAME_COMPARISON_OUTCOMES.INSUFFICIENT_TEXT,
      similarity: null,
      normalizedA: normA.normalized,
      normalizedB: normB.normalized,
      scriptA: normA.script,
      scriptB: normB.script,
      scriptMismatch: true,
    };
  }

  const tokensA = normA.normalized.split(' ').filter(Boolean).sort();
  const tokensB = normB.normalized.split(' ').filter(Boolean).sort();

  const sortedA = tokensA.join(' ');
  const sortedB = tokensB.join(' ');

  const fullScore = stringSimilarity(sortedA, sortedB);

  const avgTokenScore = (sourceTokens, targetTokens) => {
    if (sourceTokens.length === 0 || targetTokens.length === 0) return 0;
    let sum = 0;
    for (const s of sourceTokens) {
      let best = 0;
      for (const t of targetTokens) {
        const score = stringSimilarity(s, t);
        if (score > best) best = score;
      }
      sum += best;
    }
    return sum / sourceTokens.length;
  };

  const fuzzyTokenScore =
    (avgTokenScore(tokensA, tokensB) + avgTokenScore(tokensB, tokensA)) / 2;

  const similarity = Number((0.5 * fullScore + 0.5 * fuzzyTokenScore).toFixed(2));

  let outcome = NAME_COMPARISON_OUTCOMES.SIGNIFICANT_DIFFERENCE;
  if (similarity >= strongThreshold) {
    outcome = NAME_COMPARISON_OUTCOMES.STRONG_SIMILARITY;
  } else if (similarity >= variationThreshold) {
    outcome = NAME_COMPARISON_OUTCOMES.POSSIBLE_VARIATION;
  }

  return {
    outcome,
    similarity,
    normalizedA: normA.normalized,
    normalizedB: normB.normalized,
    scriptA: normA.script,
    scriptB: normB.script,
    scriptMismatch: false,
  };
}

/**
 * Generates pairwise textual name comparisons across uploaded documents that carry names.
 * @param {Record<string, { extractedName?: string }>} documentRecords
 * @param {object} schemeConfig
 * @param {object} [options]
 * @returns {Array<object>}
 */
export function compareDocumentNames(
  documentRecords = {},
  schemeConfig,
  options = {}
) {
  const docs = (schemeConfig?.requiredDocuments || []).filter(
    (doc) => doc.extractsName !== false
  );

  const namedDocs = docs
    .map((doc) => ({
      id: doc.id,
      label: doc.label,
      name: (documentRecords[doc.id]?.extractedName || '').trim(),
    }))
    .filter((doc) => doc.name.length > 0);

  const comparisons = [];
  for (let i = 0; i < namedDocs.length; i += 1) {
    for (let j = i + 1; j < namedDocs.length; j += 1) {
      const docA = namedDocs[i];
      const docB = namedDocs[j];
      const result = compareNames(docA.name, docB.name, options);
      comparisons.push({
        docAId: docA.id,
        docALabel: docA.label,
        docBId: docB.id,
        docBLabel: docB.label,
        ...result,
      });
    }
  }

  return comparisons;
}
