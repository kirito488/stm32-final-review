import { setTimeout as sleep } from "timers/promises";
/**
 * ThreadPoolExecutor-equivalent that blocks on submit() when the work queue is full.
 */
export class BoundedExecutor {
    constructor(bound, maxWorkers) {
        this.workers = new Set();
        this.queue = [];
        this.isShutdown = false;
        this.semaphore = bound + maxWorkers;
        this.maxWorkers = maxWorkers;
    }
    async submit(fn, ...args) {
        if (this.isShutdown) {
            throw new Error("Executor has been shutdown");
        }
        await this.acquireSemaphore();
        return new Promise((resolve, reject) => {
            const task = async () => {
                try {
                    resolve(await fn(...args));
                }
                catch (err) {
                    reject(err);
                }
                finally {
                    this.releaseSemaphore();
                }
            };
            if (this.workers.size < this.maxWorkers) {
                this.startWorker(task);
            }
            else {
                this.queue.push(task);
            }
        });
    }
    async shutdown(wait = true) {
        this.isShutdown = true;
        if (wait) {
            await Promise.all(Array.from(this.workers));
        }
    }
    async acquireSemaphore() {
        while (this.semaphore <= 0) {
            await sleep(1);
        }
        this.semaphore--;
    }
    releaseSemaphore() {
        this.semaphore++;
    }
    startWorker(task) {
        const workerPromise = this.runWorker(task);
        this.workers.add(workerPromise);
        workerPromise.finally(() => this.workers.delete(workerPromise));
    }
    async runWorker(initialTask) {
        let currentTask = initialTask;
        while (currentTask && !this.isShutdown) {
            await currentTask();
            currentTask = this.queue.shift();
        }
    }
}
