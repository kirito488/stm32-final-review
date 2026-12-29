/**
 * @fileoverview Type definitions for the AI Evaluation SDK.
 * These types are aligned with the Python SDK for API compatibility.
 * @module types
 */
/**
 * Standard input field names required by various evaluation templates.
 * Use these to ensure correct field naming when providing evaluation inputs.
 */
var RequiredKeys;
(function (RequiredKeys) {
    /** Raw text content */
    RequiredKeys["text"] = "text";
    /** LLM response/output to evaluate */
    RequiredKeys["response"] = "response";
    /** User query/question */
    RequiredKeys["query"] = "query";
    /** Context information for grounding */
    RequiredKeys["context"] = "context";
    /** Expected/reference response for comparison */
    RequiredKeys["expected_response"] = "expected_response";
    /** Expected/reference text for comparison */
    RequiredKeys["expected_text"] = "expected_text";
    /** Document content for analysis */
    RequiredKeys["document"] = "document";
    /** Generic input field */
    RequiredKeys["input"] = "input";
    /** Generic output field */
    RequiredKeys["output"] = "output";
    /** Prompt template or content */
    RequiredKeys["prompt"] = "prompt";
    /** URL of image for vision evaluations */
    RequiredKeys["image_url"] = "image_url";
    /** Input image URL for image comparisons */
    RequiredKeys["input_image_url"] = "input_image_url";
    /** Output image URL for image comparisons */
    RequiredKeys["output_image_url"] = "output_image_url";
    /** Actual JSON for structure comparison */
    RequiredKeys["actual_json"] = "actual_json";
    /** Expected JSON for structure comparison */
    RequiredKeys["expected_json"] = "expected_json";
    /** Conversation messages array */
    RequiredKeys["messages"] = "messages";
})(RequiredKeys || (RequiredKeys = {}));
/**
 * Tags for categorizing evaluation templates.
 * Used for filtering and organizing available evaluations.
 */
var EvalTags;
(function (EvalTags) {
    /** Conversational/dialogue evaluations */
    EvalTags["CONVERSATION"] = "CONVERSATION";
    /** Hallucination detection evaluations */
    EvalTags["HALLUCINATION"] = "HALLUCINATION";
    /** Retrieval-Augmented Generation evaluations */
    EvalTags["RAG"] = "RAG";
    /** Beta/upcoming evaluation features */
    EvalTags["FUTURE_EVALS"] = "FUTURE_EVALS";
    /** LLM-as-judge evaluations */
    EvalTags["LLMS"] = "LLMS";
    /** Custom user-defined evaluations */
    EvalTags["CUSTOM"] = "CUSTOM";
    /** Function calling evaluations */
    EvalTags["FUNCTION"] = "FUNCTION";
    /** Image/vision evaluations */
    EvalTags["IMAGE"] = "IMAGE";
    /** Safety and content moderation evaluations */
    EvalTags["SAFETY"] = "SAFETY";
    /** Text quality evaluations */
    EvalTags["TEXT"] = "TEXT";
})(EvalTags || (EvalTags = {}));
/**
 * String similarity comparison methods.
 * Used for text comparison and matching evaluations.
 */
var Comparator;
(function (Comparator) {
    /** Cosine similarity based on vector representations */
    Comparator["COSINE"] = "CosineSimilarity";
    /** Normalized Levenshtein (edit distance) similarity */
    Comparator["LEVENSHTEIN"] = "NormalisedLevenshteinSimilarity";
    /** Jaro-Winkler similarity (optimized for short strings) */
    Comparator["JARO_WINKLER"] = "JaroWincklerSimilarity";
    /** Jaccard index (set-based similarity) */
    Comparator["JACCARD"] = "JaccardSimilarity";
    /** Sørensen-Dice coefficient (set overlap) */
    Comparator["SORENSEN_DICE"] = "SorensenDiceSimilarity";
})(Comparator || (Comparator = {}));
/**
 * Output types for evaluation results
 */
var OutputType;
(function (OutputType) {
    OutputType["SCORE"] = "score";
    OutputType["BOOLEAN"] = "boolean";
    OutputType["JSON"] = "json";
    OutputType["TEXT"] = "text";
})(OutputType || (OutputType = {}));
/**
 * Execution mode for local/cloud evaluation routing
 */
var ExecutionMode;
(function (ExecutionMode) {
    ExecutionMode["LOCAL"] = "local";
    ExecutionMode["CLOUD"] = "cloud";
    ExecutionMode["HYBRID"] = "hybrid";
})(ExecutionMode || (ExecutionMode = {}));
export { RequiredKeys, EvalTags, Comparator, OutputType, ExecutionMode };
