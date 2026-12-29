/**
 * Type definitions for Scanner Pipeline.
 * @module local/scanner/types
 */
/**
 * Severity level values for comparison
 */
export const SEVERITY_VALUES = {
    info: 0,
    low: 1,
    medium: 2,
    high: 3,
    critical: 4
};
/**
 * Compare two severities
 */
export function compareSeverity(a, b) {
    return SEVERITY_VALUES[a] - SEVERITY_VALUES[b];
}
/**
 * Check if severity meets minimum threshold
 */
export function meetsSeverityThreshold(severity, minSeverity) {
    return SEVERITY_VALUES[severity] >= SEVERITY_VALUES[minSeverity];
}
/**
 * Generate a unique finding ID
 */
export function generateFindingId(ruleId, location) {
    const locationPart = location?.line ? `-L${location.line}` : '';
    const randomPart = Math.random().toString(36).substring(2, 8);
    return `${ruleId}${locationPart}-${randomPart}`;
}
