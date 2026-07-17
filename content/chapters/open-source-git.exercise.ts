import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const PR_WORKFLOW = [
  'fork-or-clone',
  'create-branch',
  'implement-and-test',
  'push-branch',
  'open-pull-request',
  'address-review',
  'merge',
] as const

export type PrStep = (typeof PR_WORKFLOW)[number]

export const REVIEW_STEP = 'address-review' as const

export function isValidPrWorkflow(steps: string[]): boolean {
  return (
    steps.length === PR_WORKFLOW.length &&
    PR_WORKFLOW.every((step, i) => steps[i] === step)
  )
}

export function stepAfter(step: PrStep): PrStep | null {
  const index = PR_WORKFLOW.indexOf(step)
  return index === -1 || index === PR_WORKFLOW.length - 1
    ? null
    : PR_WORKFLOW[index + 1]
}

export type OpenSourceGitResult = {
  prWorkflow?: string[]
  firstStep?: string
  stepBeforeMerge?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates Git/PR contribution workflow ordering. */
export function validateOpenSourceGit(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with prWorkflow, firstStep, and stepBeforeMerge.',
    }
  }

  const result = executionResult as OpenSourceGitResult
  const { prWorkflow, firstStep, stepBeforeMerge } = result

  if (!Array.isArray(prWorkflow) || prWorkflow.length === 0) {
    return {
      passed: false,
      message: 'Return prWorkflow, the seven Git/PR contribution steps in order.',
    }
  }

  if (!arraysEqual(prWorkflow, [...PR_WORKFLOW])) {
    return {
      passed: false,
      message:
        'prWorkflow should be: fork-or-clone → create-branch → implement-and-test → push-branch → open-pull-request → address-review → merge.',
    }
  }

  if (firstStep !== 'fork-or-clone') {
    return {
      passed: false,
      message: 'firstStep should be "fork-or-clone", start from the upstream repository.',
    }
  }

  if (stepBeforeMerge !== REVIEW_STEP) {
    return {
      passed: false,
      message: 'stepBeforeMerge should be "address-review", never merge before review feedback.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You ordered the open-source Git and PR workflow correctly.',
  }
}

export const openSourceGitExercise: ExerciseConfig = {
  id: 'ch28-open-source-git',
  chapterSlug: 'open-source-git',
  starterCode: `// Order the seven-step open-source contribution workflow.
const steps = {
  forkOrClone: "fork-or-clone",
  createBranch: "create-branch",
  implementTest: "implement-and-test",
  pushBranch: "push-branch",
  openPr: "open-pull-request",
  addressReview: "address-review",
  merge: "merge",
}

// TODO: build prWorkflow in the correct order
const prWorkflow = []

return {
  prWorkflow,
  firstStep: prWorkflow[0],
  stepBeforeMerge: steps.addressReview,
}`,
  validator: validateOpenSourceGit,
  hints: [
    'Clone first, branch, code with tests, push, open PR, address review, then merge.',
    'prWorkflow = [steps.forkOrClone, steps.createBranch, steps.implementTest, steps.pushBranch, steps.openPr, steps.addressReview, steps.merge].',
    'Full solution: const prWorkflow = ["fork-or-clone", "create-branch", "implement-and-test", "push-branch", "open-pull-request", "address-review", "merge"]; return { prWorkflow, firstStep: prWorkflow[0], stepBeforeMerge: "address-review" }.',
  ],
  xpValue: 100,
}
