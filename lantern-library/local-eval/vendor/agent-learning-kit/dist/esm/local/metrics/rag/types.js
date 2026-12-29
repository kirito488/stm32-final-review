/**
 * Type definitions for RAG metrics.
 * @module local/metrics/rag/types
 */
/**
 * Tokenize text into words
 */
export function tokenize(text) {
    return text.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(token => token.length > 0);
}
/**
 * Calculate Jaccard similarity between two sets of tokens
 */
export function jaccardSimilarity(tokens1, tokens2) {
    const set1 = new Set(tokens1);
    const set2 = new Set(tokens2);
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    if (union.size === 0)
        return 0;
    return intersection.size / union.size;
}
/**
 * Calculate n-gram overlap between two texts
 */
export function ngramOverlap(text1, text2, n = 2) {
    const getNgrams = (tokens, n) => {
        const ngrams = new Set();
        for (let i = 0; i <= tokens.length - n; i++) {
            ngrams.add(tokens.slice(i, i + n).join(' '));
        }
        return ngrams;
    };
    const tokens1 = tokenize(text1);
    const tokens2 = tokenize(text2);
    if (tokens1.length < n || tokens2.length < n) {
        return jaccardSimilarity(tokens1, tokens2);
    }
    const ngrams1 = getNgrams(tokens1, n);
    const ngrams2 = getNgrams(tokens2, n);
    const intersection = new Set([...ngrams1].filter(x => ngrams2.has(x)));
    const union = new Set([...ngrams1, ...ngrams2]);
    if (union.size === 0)
        return 0;
    return intersection.size / union.size;
}
/**
 * Normalize context to array of strings
 */
export function normalizeContext(context) {
    if (Array.isArray(context)) {
        return context;
    }
    // Split by double newline or treat as single chunk
    const chunks = context.split(/\n\n+/).filter(c => c.trim().length > 0);
    return chunks.length > 0 ? chunks : [context];
}
/**
 * Extract sentences from text
 */
export function extractSentences(text) {
    return text
        .split(/[.!?]+/)
        .map(s => s.trim())
        .filter(s => s.length > 0);
}
