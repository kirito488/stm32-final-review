/**
 * LLM providers for local and cloud-based inference.
 * This file re-exports from the llm/ module for backwards compatibility.
 *
 * @module local/llm
 * @deprecated Import from './llm/index' instead for new code
 */
// Re-export everything from the new llm module structure
export { 
// Base class
AbstractLLM, DEFAULT_CONFIG, 
// Providers
OllamaLLM, OpenAILLM, AnthropicLLM, 
// Factory
LLMFactory, LocalLLMFactory } from './llm/index.js';
