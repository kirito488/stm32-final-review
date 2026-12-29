/**
 * Local metrics registry and exports.
 * Aligned with Python SDK's fi.evals.local.metrics module.
 */
export * from './types.js';
export * from './string.js';
export * from './json.js';
export * from './similarity.js';
export * from './rag/index.js';
export * from './code/index.js';
// Hallucination - selective exports to avoid conflicts with RAG module
export { hallucinationTokenize, hallucinationGetNgrams, hallucinationExtractSentences, isFactualClaim, calculateOverlap, hallucinationDetection, detectHallucination, noHallucination } from './hallucination/index.js';
import { snapshotBoundary } from '../autoeval/types.js';
import * as stringMetrics from './string.js';
import * as jsonMetrics from './json.js';
import * as similarityMetrics from './similarity.js';
import * as ragMetrics from './rag/index.js';
import * as codeMetrics from './code/index.js';
import * as hallucinationMetrics from './hallucination/index.js';
/**
 * Registry of all available local metrics
 */
export const METRIC_REGISTRY = new Map([
    // String metrics
    ['regex', {
            name: 'regex',
            fn: (response, config) => stringMetrics.regex(response, config),
            description: 'Check if text matches a regex pattern',
            requiredConfig: ['pattern']
        }],
    ['contains', {
            name: 'contains',
            fn: (response, config) => stringMetrics.contains(response, config),
            description: 'Check if text contains a keyword',
            requiredConfig: ['keyword']
        }],
    ['contains_all', {
            name: 'contains_all',
            fn: (response, config) => stringMetrics.containsAll(response, config),
            description: 'Check if text contains all specified keywords',
            requiredConfig: ['keywords']
        }],
    ['contains_any', {
            name: 'contains_any',
            fn: (response, config) => stringMetrics.containsAny(response, config),
            description: 'Check if text contains any of the specified keywords',
            requiredConfig: ['keywords']
        }],
    ['contains_none', {
            name: 'contains_none',
            fn: (response, config) => stringMetrics.containsNone(response, config),
            description: 'Check if text contains none of the specified keywords',
            requiredConfig: ['keywords']
        }],
    ['one_line', {
            name: 'one_line',
            fn: (response) => stringMetrics.oneLine(response),
            description: 'Check if text is a single line'
        }],
    ['equals', {
            name: 'equals',
            fn: (response, config) => stringMetrics.equals(response, config),
            description: 'Check if text equals expected value',
            requiredConfig: ['expected']
        }],
    ['starts_with', {
            name: 'starts_with',
            fn: (response, config) => stringMetrics.startsWith(response, config),
            description: 'Check if text starts with a prefix',
            requiredConfig: ['prefix']
        }],
    ['ends_with', {
            name: 'ends_with',
            fn: (response, config) => stringMetrics.endsWith(response, config),
            description: 'Check if text ends with a suffix',
            requiredConfig: ['suffix']
        }],
    ['length_less_than', {
            name: 'length_less_than',
            fn: (response, config) => stringMetrics.lengthLessThan(response, config),
            description: 'Check if text length is less than a threshold',
            requiredConfig: ['maxLength']
        }],
    ['length_greater_than', {
            name: 'length_greater_than',
            fn: (response, config) => stringMetrics.lengthGreaterThan(response, config),
            description: 'Check if text length is greater than a threshold',
            requiredConfig: ['minLength']
        }],
    ['length_between', {
            name: 'length_between',
            fn: (response, config) => stringMetrics.lengthBetween(response, config),
            description: 'Check if text length is between min and max',
            requiredConfig: ['minLength', 'maxLength']
        }],
    // JSON metrics
    ['contains_json', {
            name: 'contains_json',
            fn: (response) => jsonMetrics.containsJson(response),
            description: 'Check if the response contains valid JSON'
        }],
    ['is_json', {
            name: 'is_json',
            fn: (response) => jsonMetrics.isJson(response),
            description: 'Check if the response is valid JSON'
        }],
    ['json_schema', {
            name: 'json_schema',
            fn: (response, config) => jsonMetrics.jsonSchema(response, config),
            description: 'Validate JSON against a schema',
            requiredConfig: ['schema']
        }],
    // Similarity metrics
    ['bleu_score', {
            name: 'bleu_score',
            fn: (response, config) => similarityMetrics.bleuScore(response, config),
            description: 'Calculate BLEU score',
            requiredConfig: ['reference']
        }],
    ['rouge_score', {
            name: 'rouge_score',
            fn: (response, config) => similarityMetrics.rougeScore(response, config),
            description: 'Calculate ROUGE score',
            requiredConfig: ['reference']
        }],
    ['recall_score', {
            name: 'recall_score',
            fn: (response, config) => similarityMetrics.recallScore(response, config),
            description: 'Calculate recall score',
            requiredConfig: ['reference']
        }],
    ['levenshtein_similarity', {
            name: 'levenshtein_similarity',
            fn: (response, config) => similarityMetrics.levenshteinSimilarity(response, config),
            description: 'Calculate Levenshtein similarity',
            requiredConfig: ['reference']
        }],
    ['numeric_similarity', {
            name: 'numeric_similarity',
            fn: (response, config) => similarityMetrics.numericSimilarity(response, config),
            description: 'Calculate numeric similarity',
            requiredConfig: ['reference']
        }],
    ['semantic_list_contains', {
            name: 'semantic_list_contains',
            fn: (response, config) => similarityMetrics.semanticListContains(response, config),
            description: 'Check if response contains items from a list',
            requiredConfig: ['items']
        }],
    // RAG metrics
    ['context_precision', {
            name: 'context_precision',
            fn: (_response, config) => ragMetrics.contextPrecision(config, config),
            description: 'Measure precision of retrieved contexts',
            requiredConfig: ['query', 'context']
        }],
    ['context_recall', {
            name: 'context_recall',
            fn: (_response, config) => ragMetrics.contextRecall(config, config),
            description: 'Measure recall of retrieved contexts',
            requiredConfig: ['query', 'context']
        }],
    ['faithfulness', {
            name: 'faithfulness',
            fn: (_response, config) => ragMetrics.faithfulness(config, config),
            description: 'Measure if response is faithful to context',
            requiredConfig: ['query', 'response', 'context']
        }],
    ['groundedness', {
            name: 'groundedness',
            fn: (_response, config) => ragMetrics.groundedness(config, config),
            description: 'Alias for faithfulness - measure if response is grounded in context',
            requiredConfig: ['query', 'response', 'context']
        }],
    ['answer_relevance', {
            name: 'answer_relevance',
            fn: (_response, config) => ragMetrics.answerRelevance(config, config),
            description: 'Measure if response is relevant to query',
            requiredConfig: ['query', 'response', 'context']
        }],
    ['context_relevance', {
            name: 'context_relevance',
            fn: (_response, config) => ragMetrics.contextRelevance(config, config),
            description: 'Measure if context is relevant to query',
            requiredConfig: ['query', 'context']
        }],
    ['context_utilization', {
            name: 'context_utilization',
            fn: (_response, config) => ragMetrics.contextUtilization(config, config),
            description: 'Measure how much of context is used in response',
            requiredConfig: ['query', 'response', 'context']
        }],
    // Code Security metrics
    ['sql_injection', {
            name: 'sql_injection',
            fn: (_response, config) => codeMetrics.sqlInjection(config, config),
            description: 'Detect SQL injection vulnerabilities in code',
            requiredConfig: ['code']
        }],
    ['xss_detection', {
            name: 'xss_detection',
            fn: (_response, config) => codeMetrics.xssDetection(config, config),
            description: 'Detect XSS vulnerabilities in code',
            requiredConfig: ['code']
        }],
    ['secrets_detection', {
            name: 'secrets_detection',
            fn: (_response, config) => codeMetrics.secretsDetection(config, config),
            description: 'Detect hardcoded secrets in code',
            requiredConfig: ['code']
        }],
    ['code_security_scan', {
            name: 'code_security_scan',
            fn: (_response, config) => codeMetrics.allSecurityChecks(config, config),
            description: 'Run all code security checks',
            requiredConfig: ['code']
        }],
    // Hallucination detection metrics
    ['hallucination_detection', {
            name: 'hallucination_detection',
            fn: (_response, config) => hallucinationMetrics.hallucinationDetection(config, config),
            description: 'Detect hallucinations (unsupported claims) in response',
            requiredConfig: ['query', 'response', 'context']
        }],
    ['detect_hallucination', {
            name: 'detect_hallucination',
            fn: (_response, config) => hallucinationMetrics.detectHallucination(config, config),
            description: 'Alias for hallucination_detection',
            requiredConfig: ['query', 'response', 'context']
        }],
    ['no_hallucination', {
            name: 'no_hallucination',
            fn: (_response, config) => hallucinationMetrics.noHallucination(config, config),
            description: 'Alias for hallucination_detection',
            requiredConfig: ['query', 'response', 'context']
        }],
]);
/**
 * Get a metric by name
 */
export function getMetric(name) {
    if (typeof name !== 'string' || !name.trim())
        throw new Error('METRIC_NAME_INVALID');
    return METRIC_REGISTRY.get(name.toLowerCase());
}
/**
 * Check if a metric exists
 */
export function hasMetric(name) {
    if (typeof name !== 'string' || !name.trim())
        throw new Error('METRIC_NAME_INVALID');
    return METRIC_REGISTRY.has(name.toLowerCase());
}
/**
 * Run a metric by name
 */
export function runMetric(metricName, response, config) {
    try {
        ({ response, config } = snapshotBoundary({ response, config }, 'METRIC_CONFIG_INVALID'));
    }
    catch {
        return { score: 0, passed: false, reason: 'METRIC_CONFIG_INVALID' };
    }
    if (config !== undefined && (!config || typeof config !== 'object' || Array.isArray(config))) {
        return { score: 0, passed: false, reason: 'METRIC_CONFIG_INVALID' };
    }
    if (typeof response !== 'string')
        return { score: 0, passed: false, reason: 'NO_EVIDENCE' };
    const entry = getMetric(metricName);
    if (!entry)
        throw new Error('METRIC_UNKNOWN');
    // Undefined stays omitted; each leaf owns its documented defaults. Primitive
    // text (including JSON false/null/0) remains a legitimate application input.
    return entry.fn(response, config);
}
/**
 * Get all available metric names
 */
export function getAvailableMetrics() {
    return Array.from(METRIC_REGISTRY.keys());
}
