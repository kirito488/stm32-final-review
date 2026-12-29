/**
 * Local execution module for running evaluations without API calls.
 * Aligned with Python SDK's fi.evals.local module.
 *
 * @example
 * ```typescript
 * import { LocalEvaluator, ExecutionMode } from '@future-agi/agent-learning-kit/local';
 *
 * // Run a metric locally
 * const evaluator = new LocalEvaluator();
 * const result = evaluator.evaluate(
 *     'contains',
 *     [{ response: 'Hello world' }],
 *     { keyword: 'world' }
 * );
 * console.log(result.results.eval_results[0].output); // 1.0
 *
 * // Check if a metric can run locally
 * evaluator.canRunLocally('contains');      // true
 * evaluator.canRunLocally('groundedness');  // false (requires LLM)
 *
 * // Use hybrid mode to automatically route
 * import { HybridEvaluator, OllamaLLM } from '@future-agi/agent-learning-kit/local';
 *
 * const llm = new OllamaLLM();
 * const hybrid = new HybridEvaluator({ localLLM: llm });
 *
 * // LLM-based metrics will use local LLM if available
 * const result = await hybrid.evaluate(
 *     'groundedness',
 *     [{ query: 'What is AI?', response: 'AI is artificial intelligence.', context: '...' }]
 * );
 * ```
 */
// Execution mode
export { ExecutionMode, LOCAL_CAPABLE_METRICS, LLM_BASED_METRICS, canRunLocally, requiresLLM, selectExecutionMode } from './execution-mode.js';
// Metrics
export { METRIC_REGISTRY, getMetric, hasMetric, runMetric, getAvailableMetrics } from './metrics/index.js';
// String metrics
export { regex, contains, containsAll, containsAny, containsNone, oneLine, equals, startsWith, endsWith, lengthLessThan, lengthGreaterThan, lengthBetween } from './metrics/string.js';
// JSON metrics
export { containsJson, isJson, jsonSchema } from './metrics/json.js';
// Similarity metrics
export { bleuScore, rougeScore, recallScore, levenshteinSimilarity, numericSimilarity, semanticListContains } from './metrics/similarity.js';
// RAG metrics
export { tokenize, jaccardSimilarity, ngramOverlap, normalizeContext, extractSentences, 
// Metrics
contextPrecision, contextRecall, faithfulness, groundedness, answerRelevance, contextRelevance, contextUtilization, 
// Registry
RAG_METRICS, RAG_METRIC_NAMES } from './metrics/rag/index.js';
// LLM Providers
export { 
// Base class
AbstractLLM, 
// Providers
OllamaLLM, OpenAILLM, AnthropicLLM, 
// Factory
LLMFactory, LocalLLMFactory } from './llm.js';
// Evaluators
export { LocalEvaluator, HybridEvaluator } from './evaluator.js';
// Code Security metrics
export { SEVERITY_LEVELS, meetsMinSeverity, createSecurityResult, sqlInjection, noSqlInjection, xssDetection, noXss, secretsDetection, noSecrets, noHardcodedSecrets, allSecurityChecks, codeSecurityScan } from './metrics/code/index.js';
// Hallucination Detection
export { hallucinationDetection, detectHallucination, noHallucination, isFactualClaim, calculateOverlap } from './metrics/hallucination/index.js';
// AutoEval Pipeline
export { CODE_LANGUAGE_PATTERNS, 
// Analyzer
analyzeContent, describeCharacteristics, 
// Selector
selectMetrics, getRecommendedMetrics, buildMetricConfig, 
// Pipeline
AutoEvalPipeline, createAutoEval, autoEvaluate } from './autoeval/index.js';
// Streaming Evaluation
export { STREAMING_CAPABLE_METRICS, canStreamMetric, 
// Evaluator
StreamingEvaluator, createStreamingEvaluator, evaluateStream, streamWithEvaluation } from './streaming/index.js';
// Scanner Pipeline
export { SEVERITY_VALUES, compareSeverity, meetsSeverityThreshold, generateFindingId, 
// Built-in Rules
sqlInjectionRule, xssRule, secretsRule, hallucinationRule, piiRule, todoRule, unsafeEvalRule, consoleLogRule, profanityRule, BUILTIN_RULES, getRulesByTag, getRulesByCategory, getDefaultRules, getRuleById, 
// Scanner
Scanner, createScanner, quickScan, securityScan, privacyScan } from './scanner/index.js';
