/**
 * Type definitions for AutoEval pipeline.
 * @module local/autoeval/types
 */
// Shared internal C5 boundary. Never trust Object.isFrozen on caller objects:
// only records produced here may bypass capture. Own non-enumerable fields are
// included, so a supplied false verdict cannot disappear during a spread.
const boundaryRecords = new WeakSet();
// Retain the original container kind without inspecting caller objects again.
const iterableCaptures = new WeakSet();
// Records whose graph holds scanner callbacks. Only callback-allowed captures may
// reuse them; a data-only capture re-captures and rejects the callbacks by type,
// without calling them.
const callbackRecords = new WeakSet();
// Keep trusted reasons private: escaped errors and their diagnostics are mutable.
// Identity lookups never inspect a rejected value's prototype or properties.
const boundaryErrors = new WeakMap();
class BoundaryError extends Error {
}
function createBoundaryError(code) {
    const error = new BoundaryError(code);
    // The escaped error exposes its constructor; only this private factory may
    // register a reason, not a caller invoking that constructor themselves.
    boundaryErrors.set(error, code);
    return error;
}
// Internal only: not re-exported by the public entry points.
export function isIterableCapture(value) {
    return typeof value === 'object' && value !== null && iterableCaptures.has(value);
}
export function snapshotBoundary(value, code, allowCallbacks = false) {
    const active = new Set();
    const copies = new Map();
    const capture = (source, depth, reason) => {
        try {
            if (source === null || source === undefined || typeof source === 'string' ||
                typeof source === 'boolean' || typeof source === 'number')
                return source;
            // Only scanner callbacks are opaque capabilities; their return values
            // cross a separate data boundary. They are never interpreted as data.
            if (allowCallbacks && typeof source === 'function')
                return source;
            if (typeof source !== 'object' || depth > 64 || active.has(source))
                throw createBoundaryError(reason);
            if (boundaryRecords.has(source) || (allowCallbacks && callbackRecords.has(source)))
                return source;
            if (copies.has(source))
                return copies.get(source);
            active.add(source);
            let owned;
            let isNonArrayIterable = false;
            if (Array.isArray(source)) {
                // Array slots, not a caller-supplied iterator, define the evidence.
                // Read length once, including for array proxies, without coercion.
                const length = source.length;
                if (typeof length !== 'number' || !Number.isSafeInteger(length) ||
                    length < 0 || length > 0xffffffff)
                    throw createBoundaryError(reason);
                owned = new Array(length);
                for (let index = 0; index < length; index++) {
                    // Densify holes to undefined so downstream every/map/some
                    // cannot skip missing evidence or use an inherited slot.
                    const member = Object.prototype.hasOwnProperty.call(source, index) ? source[index] : undefined;
                    owned[index] = capture(member, depth + 1, reason);
                }
            }
            else {
                const iterator = source[Symbol.iterator];
                if (iterator !== undefined) {
                    if (typeof iterator !== 'function')
                        throw createBoundaryError(reason);
                    // Deliberately supported non-array iterables keep their contract.
                    // Read their iterator property once and capture each yield once.
                    owned = Array.from({ [Symbol.iterator]: () => iterator.call(source) }, item => capture(item, depth + 1, reason));
                    isNonArrayIterable = true;
                }
                else {
                    const proto = Object.getPrototypeOf(source);
                    if (proto !== Object.prototype && proto !== null)
                        throw createBoundaryError(reason);
                    owned = Object.create(null);
                    for (const key of Object.getOwnPropertyNames(source)) {
                        const fieldReason = key === 'customPatterns' ? 'INVALID_SECURITY_PATTERN' : reason;
                        let member;
                        try {
                            member = source[key];
                        }
                        catch {
                            throw createBoundaryError(fieldReason);
                        }
                        owned[key] = capture(member, depth + 1, fieldReason);
                    }
                }
            }
            active.delete(source);
            Object.freeze(owned);
            if (isNonArrayIterable)
                iterableCaptures.add(owned);
            copies.set(source, owned);
            const members = Array.isArray(owned) ? owned : Object.values(owned);
            const bearsCallbacks = members.some(member => typeof member === 'function' ||
                (typeof member === 'object' && member !== null && callbackRecords.has(member)));
            (bearsCallbacks ? callbackRecords : boundaryRecords).add(owned);
            return owned;
        }
        catch (error) {
            const trustedReason = typeof error === 'object' && error !== null
                ? boundaryErrors.get(error) : undefined;
            // Preserve nested reasons, but never re-emit a caller-retained instance.
            throw createBoundaryError(trustedReason ?? reason);
        }
    };
    return capture(value, 0, code);
}
/**
 * Code language detection patterns
 */
export const CODE_LANGUAGE_PATTERNS = {
    javascript: [
        /\bconst\s+\w+\s*=/,
        /\blet\s+\w+\s*=/,
        /\bfunction\s+\w+\s*\(/,
        /=>\s*\{/,
        /\bconsole\.log\(/,
        /\brequire\s*\(/,
        /\bmodule\.exports/,
    ],
    typescript: [
        /:\s*(?:string|number|boolean|any)\b/,
        /\binterface\s+\w+/,
        /\btype\s+\w+\s*=/,
        /<\w+(?:,\s*\w+)*>/,
    ],
    python: [
        /\bdef\s+\w+\s*\(/,
        /\bclass\s+\w+.*:/,
        /\bimport\s+\w+/,
        /\bfrom\s+\w+\s+import/,
        /\bif\s+__name__\s*==\s*['"]__main__['"]/,
        /:\s*$/m,
    ],
    java: [
        /\bpublic\s+class\s+\w+/,
        /\bprivate\s+\w+\s+\w+/,
        /\bSystem\.out\.println/,
        /\bvoid\s+main\s*\(/,
    ],
    sql: [
        /\bSELECT\s+.+\s+FROM\b/i,
        /\bINSERT\s+INTO\b/i,
        /\bUPDATE\s+.+\s+SET\b/i,
        /\bDELETE\s+FROM\b/i,
        /\bCREATE\s+TABLE\b/i,
    ],
    html: [
        /<html\b/i,
        /<div\b/i,
        /<span\b/i,
        /<script\b/i,
        /<style\b/i,
    ],
    css: [
        /\{[^}]*:\s*[^}]+;[^}]*\}/,
        /\.\w+\s*\{/,
        /#\w+\s*\{/,
        /@media\s+/,
    ],
    shell: [
        /^#!/,
        /\becho\s+/,
        /\bgrep\s+/,
        /\bawk\s+/,
        /\|\s*\w+/,
    ],
};
