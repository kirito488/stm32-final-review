/**
 * Type definitions for hallucination detection metrics.
 * @module local/metrics/hallucination/types
 */
/**
 * Simple tokenizer for text processing (internal to hallucination module)
 */
export function hallucinationTokenize(text) {
    return text.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(t => t.length > 0);
}
/**
 * Get n-grams from tokens (internal to hallucination module)
 */
export function hallucinationGetNgrams(tokens, n) {
    const ngrams = new Set();
    for (let i = 0; i <= tokens.length - n; i++) {
        ngrams.add(tokens.slice(i, i + n).join(' '));
    }
    return ngrams;
}
/**
 * Extract sentences from text (internal to hallucination module)
 */
export function hallucinationExtractSentences(text) {
    return text
        .split(/[.!?]+/)
        .map(s => s.trim())
        .filter(s => s.length > 10);
}
/**
 * Check if a sentence is likely a factual claim
 */
export function isFactualClaim(sentence) {
    const lower = sentence.toLowerCase();
    // Skip opinion/uncertainty markers
    const opinionMarkers = [
        'i think', 'i believe', 'in my opinion', 'probably', 'maybe',
        'might be', 'could be', 'seems like', 'appears to', 'i feel'
    ];
    if (opinionMarkers.some(m => lower.includes(m))) {
        return false;
    }
    // Skip questions
    if (sentence.endsWith('?')) {
        return false;
    }
    // Factual indicators
    const factualIndicators = [
        'is', 'are', 'was', 'were', 'has', 'have', 'had',
        'contains', 'includes', 'consists', 'provides', 'shows',
        'according to', 'based on', 'research shows', 'studies show'
    ];
    return factualIndicators.some(i => lower.includes(i));
}
/**
 * Calculate word overlap between two texts
 */
export function calculateOverlap(text1, text2) {
    const tokens1 = new Set(hallucinationTokenize(text1));
    const tokens2 = new Set(hallucinationTokenize(text2));
    if (tokens1.size === 0)
        return 0;
    let overlap = 0;
    for (const token of tokens1) {
        if (tokens2.has(token)) {
            overlap++;
        }
    }
    return overlap / tokens1.size;
}
