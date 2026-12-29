/**
 * Type definitions for streaming evaluation.
 * @module local/streaming/types
 */
/**
 * Metrics that can be evaluated incrementally during streaming
 */
export const STREAMING_CAPABLE_METRICS = new Set([
    // String metrics - can evaluate partial content
    'contains',
    'contains_all',
    'contains_any',
    'contains_none',
    'regex',
    'starts_with',
    'length_less_than',
    'length_greater_than',
    'one_line',
    // JSON metrics - can detect partial JSON
    'contains_json',
    // Code security - can scan partial code
    'secrets_detection',
    // RAG metrics - need enough content but can evaluate early
    'faithfulness',
    'answer_relevance',
]);
/**
 * Check if a metric can be evaluated during streaming
 */
export function canStreamMetric(metricName) {
    return STREAMING_CAPABLE_METRICS.has(metricName.toLowerCase());
}
