/**
 * Execution handles for async eval and composite runs.
 *
 * An `Execution` is a lightweight view into a (possibly still-running)
 * eval on the backend (for single evals) or a background promise inside
 * the calling process (for composite evals, which the backend runs
 * synchronously).
 */
const STATUS_MAP = {
    pending: 'pending',
    PENDING: 'pending',
    processing: 'processing',
    PROCESSING: 'processing',
    running: 'processing',
    completed: 'completed',
    COMPLETED: 'completed',
    failed: 'failed',
    FAILED: 'failed',
};
export function normalizeStatus(raw) {
    if (!raw)
        return 'pending';
    return STATUS_MAP[raw] ?? raw.toLowerCase();
}
export class ExecutionError extends Error {
    constructor(executionId, message) {
        super(message ?? `Execution ${executionId} failed`);
        this.name = 'ExecutionError';
        this.executionId = executionId;
    }
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * Handle to an in-flight or completed eval execution.
 *
 * For single evals, `id` is a server-side UUID resumable from any process
 * via `Evaluator.getExecution`. For composite evals, `id` is a client-side
 * UUID — the execution lives in a background Promise inside the calling
 * process, so the handle must be kept alive by the caller.
 */
export class Execution {
    constructor(init) {
        this.id = init.id;
        this.kind = init.kind;
        this.status = init.status ?? 'pending';
        this.result = init.result ?? null;
        this.errorMessage = init.errorMessage ?? null;
        this.errorLocalizer = init.errorLocalizer ?? null;
        this._refresher = init.refresher ?? null;
    }
    /** Internal: swap in a fresh refresher (used by Evaluator.getExecution). */
    _setRefresher(fn) {
        this._refresher = fn;
    }
    isDone() {
        return this.status === 'completed' || this.status === 'failed';
    }
    async refresh() {
        if (!this._refresher)
            return this;
        const updated = await this._refresher();
        this.status = updated.status;
        this.result = updated.result;
        this.errorMessage = updated.errorMessage;
        this.errorLocalizer = updated.errorLocalizer;
        return this;
    }
    async wait(opts = {}) {
        const timeout = (opts.timeout ?? 300) * 1000;
        const pollInterval = (opts.pollInterval ?? 2) * 1000;
        const raiseOnFailure = opts.raiseOnFailure ?? true;
        if (this.isDone()) {
            if (this.status === 'failed' && raiseOnFailure) {
                throw new ExecutionError(this.id, this.errorMessage ?? undefined);
            }
            return this;
        }
        const deadline = Date.now() + timeout;
        while (true) {
            await sleep(pollInterval);
            await this.refresh();
            if (this.isDone())
                break;
            if (Date.now() > deadline) {
                throw new Error(`Execution ${this.id} did not complete within ${opts.timeout ?? 300}s ` +
                    `(last status: ${this.status})`);
            }
        }
        if (this.status === 'failed' && raiseOnFailure) {
            throw new ExecutionError(this.id, this.errorMessage ?? undefined);
        }
        return this;
    }
}
