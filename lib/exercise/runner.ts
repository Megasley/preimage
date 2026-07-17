import type { ExecutionResult } from '@/lib/exercise/types'

/**
 * Runs learner code inside a bundled module Web Worker (lib/exercise/sandbox.worker.ts)
 * so it cannot block the UI thread or access the DOM. The worker injects real
 * crypto helpers (SHA-256, RIPEMD-160, secp256k1) and captures console.log output.
 */
let workerInstance: Worker | null = null

function getWorker(): Worker {
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./sandbox.worker.ts', import.meta.url))
  }
  return workerInstance
}

export function runInWorker(code: string, timeoutMs = 15000): Promise<ExecutionResult> {
  return new Promise((resolve) => {
    const worker = getWorker()

    const timeout = setTimeout(() => {
      worker.onmessage = null
      // A hung worker can't be reused, so replace it and the next run starts clean.
      worker.terminate()
      workerInstance = null
      resolve({ success: false, error: 'Execution timed out. Check for infinite loops.', logs: [] })
    }, timeoutMs)

    worker.onmessage = (event: MessageEvent<ExecutionResult>) => {
      clearTimeout(timeout)
      resolve(event.data)
    }

    worker.postMessage({ code })
  })
}

/** Terminate the shared worker (useful in tests or hot reload). */
export function terminateWorker(): void {
  if (workerInstance) {
    workerInstance.terminate()
    workerInstance = null
  }
}
