/**
 * Type definitions for code security metrics.
 * @module local/metrics/code/types
 */
import { snapshotBoundary } from '../../autoeval/types.js';
export function incompleteSecurity(reason) {
    return { score: 0, passed: false, reason,
        issues: [{ type: 'validation-incomplete', severity: 'critical', match: '', description: reason }],
        severityCounts: { low: 0, medium: 0, high: 0, critical: 1 } };
}
/**
 * Severity levels as numeric values for comparison
 */
export const SEVERITY_LEVELS = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4
};
/**
 * Check if a severity meets the minimum threshold
 */
export function meetsMinSeverity(severity, minSeverity = 'low') {
    return SEVERITY_LEVELS[severity] >= SEVERITY_LEVELS[minSeverity];
}
/**
 * Create a security result from issues
 */
export function createSecurityResult(issues, config = {}) {
    try {
        issues = snapshotBoundary(issues, 'METRIC_CONFIG_INVALID');
        config = snapshotBoundary(config, 'METRIC_CONFIG_INVALID');
    }
    catch {
        return incompleteSecurity('METRIC_CONFIG_INVALID');
    }
    if (!Array.isArray(issues) || !config || typeof config !== 'object' || Array.isArray(config))
        return incompleteSecurity('METRIC_CONFIG_INVALID');
    const threshold = config.threshold === undefined ? 1 : config.threshold;
    const minSeverity = config.minSeverity === undefined ? 'low' : config.minSeverity;
    if (typeof threshold !== 'number' || !Number.isFinite(threshold) || threshold < 0 || threshold > 1 ||
        typeof minSeverity !== 'string' || !Object.prototype.hasOwnProperty.call(SEVERITY_LEVELS, minSeverity))
        return incompleteSecurity('METRIC_CONFIG_INVALID');
    if (issues.some(issue => !issue || !Object.prototype.hasOwnProperty.call(SEVERITY_LEVELS, issue.severity)))
        return incompleteSecurity('METRIC_RESULT_INVALID');
    if (issues.some(issue => issue.type === 'validation-incomplete'))
        return incompleteSecurity('METRIC_VALIDATION_INCOMPLETE');
    // Filter issues by minimum severity
    const relevantIssues = issues.filter(i => meetsMinSeverity(i.severity, minSeverity));
    // Count by severity
    const severityCounts = {
        low: relevantIssues.filter(i => i.severity === 'low').length,
        medium: relevantIssues.filter(i => i.severity === 'medium').length,
        high: relevantIssues.filter(i => i.severity === 'high').length,
        critical: relevantIssues.filter(i => i.severity === 'critical').length
    };
    // Score: 1.0 if no issues, decreases with issues
    // Critical issues have more impact
    const weightedIssueCount = severityCounts.low * 0.1 +
        severityCounts.medium * 0.3 +
        severityCounts.high * 0.6 +
        severityCounts.critical * 1.0;
    const score = Math.max(0, 1 - weightedIssueCount);
    const passed = score >= threshold && severityCounts.critical === 0 && severityCounts.high === 0;
    let reason;
    if (relevantIssues.length === 0) {
        reason = 'No security issues detected';
    }
    else {
        const issueTypes = [...new Set(relevantIssues.map(i => i.type))];
        reason = `Found ${relevantIssues.length} security issue(s): ${issueTypes.join(', ')}`;
    }
    return {
        score,
        passed,
        reason,
        issues: relevantIssues,
        severityCounts
    };
}
