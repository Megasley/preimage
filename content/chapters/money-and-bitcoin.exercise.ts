import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const MONEY_FORMS = {
  barter: { portable: 2, divisible: 2, durable: 3, scarce: 4, censorshipResistant: 8 },
  commodity: { portable: 5, divisible: 6, durable: 9, scarce: 7, censorshipResistant: 6 },
  representative: { portable: 8, divisible: 8, durable: 5, scarce: 3, censorshipResistant: 4 },
  fiat: { portable: 9, divisible: 10, durable: 4, scarce: 2, censorshipResistant: 2 },
  bitcoin: { portable: 10, divisible: 10, durable: 10, scarce: 9, censorshipResistant: 9 },
} as const

export type MoneyForm = keyof typeof MONEY_FORMS
export type MoneyProperty = keyof (typeof MONEY_FORMS)['fiat']

export const EXPECTED_EVOLUTION: MoneyForm[] = [
  'barter',
  'commodity',
  'representative',
  'fiat',
  'bitcoin',
]

export function scoreForm(form: MoneyForm): number {
  return Object.values(MONEY_FORMS[form]).reduce((sum, n) => sum + n, 0)
}

export function propertiesWhereBitcoinBeatsFiat(minGap = 3): MoneyProperty[] {
  const props = Object.keys(MONEY_FORMS.bitcoin) as MoneyProperty[]
  return props.filter(
    (prop) => MONEY_FORMS.bitcoin[prop] - MONEY_FORMS.fiat[prop] >= minGap
  )
}

export function weakestProperty(form: MoneyForm): MoneyProperty {
  const entries = Object.entries(MONEY_FORMS[form]) as [MoneyProperty, number][]
  return entries.sort((a, b) => a[1] - b[1])[0][0]
}

export type MoneyChapterResult = {
  evolutionOrder?: string[]
  scores?: { fiat?: number; bitcoin?: number }
  bitcoinBeatsFiatOn?: string[]
  weakestFiatProperty?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates the money evolution exercise. */
export function validateMoneyAndBitcoin(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message:
        'Return an object with evolutionOrder, scores, bitcoinBeatsFiatOn, and weakestFiatProperty.',
    }
  }

  const result = executionResult as MoneyChapterResult
  const { evolutionOrder, scores, bitcoinBeatsFiatOn, weakestFiatProperty } = result

  if (!Array.isArray(evolutionOrder) || evolutionOrder.length === 0) {
    return {
      passed: false,
      message: 'Return evolutionOrder, an array from barter through bitcoin.',
    }
  }

  if (!arraysEqual(evolutionOrder, EXPECTED_EVOLUTION)) {
    return {
      passed: false,
      message:
        'evolutionOrder should be: barter → commodity → representative → fiat → bitcoin.',
    }
  }

  if (!isRecord(scores)) {
    return { passed: false, message: 'Return scores with fiat and bitcoin totals.' }
  }

  const expectedFiat = scoreForm('fiat')
  const expectedBitcoin = scoreForm('bitcoin')

  if (scores.fiat !== expectedFiat) {
    return {
      passed: false,
      message: `scores.fiat should be ${expectedFiat}, sum every property rating for fiat.`,
    }
  }

  if (scores.bitcoin !== expectedBitcoin) {
    return {
      passed: false,
      message: `scores.bitcoin should be ${expectedBitcoin}, sum every property rating for bitcoin.`,
    }
  }

  if (!Array.isArray(bitcoinBeatsFiatOn) || bitcoinBeatsFiatOn.length === 0) {
    return {
      passed: false,
      message:
        'Return bitcoinBeatsFiatOn, properties where Bitcoin scores at least 3 points higher than fiat.',
    }
  }

  const expectedWins = propertiesWhereBitcoinBeatsFiat()
  const winsSet = new Set(bitcoinBeatsFiatOn)
  const missing = expectedWins.filter((p) => !winsSet.has(p))
  if (missing.length > 0) {
    return {
      passed: false,
      message: `bitcoinBeatsFiatOn is missing: ${missing.join(', ')}. Compare each property score.`,
    }
  }

  if (weakestFiatProperty !== weakestProperty('fiat')) {
    return {
      passed: false,
      message: `weakestFiatProperty should be "${weakestProperty('fiat')}", fiat's lowest-rated property.`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You mapped the evolution of money and showed where Bitcoin improves on fiat.',
  }
}

export const moneyAndBitcoinExercise: ExerciseConfig = {
  id: 'ch01-money-and-bitcoin',
  chapterSlug: 'money-and-bitcoin',
  starterCode: `// Rate each form of money 1–10 on classic properties (data provided, do not edit).
const forms = {
  barter: { portable: 2, divisible: 2, durable: 3, scarce: 4, censorshipResistant: 8 },
  commodity: { portable: 5, divisible: 6, durable: 9, scarce: 7, censorshipResistant: 6 },
  representative: { portable: 8, divisible: 8, durable: 5, scarce: 3, censorshipResistant: 4 },
  fiat: { portable: 9, divisible: 10, durable: 4, scarce: 2, censorshipResistant: 2 },
  bitcoin: { portable: 10, divisible: 10, durable: 10, scarce: 9, censorshipResistant: 9 },
}

function total(name) {
  return Object.values(forms[name]).reduce((sum, n) => sum + n, 0)
}

function bitcoinBeatsFiat(minGap = 3) {
  const wins = []
  for (const prop of Object.keys(forms.bitcoin)) {
    if (forms.bitcoin[prop] - forms.fiat[prop] >= minGap) wins.push(prop)
  }
  return wins
}

function weakestProperty(name) {
  const entries = Object.entries(forms[name])
  entries.sort((a, b) => a[1] - b[1])
  return entries[0][0]
}

// TODO: fill in the correct historical order (5 stages)
const evolutionOrder = []

return {
  evolutionOrder,
  scores: { fiat: total("fiat"), bitcoin: total("bitcoin") },
  bitcoinBeatsFiatOn: bitcoinBeatsFiat(),
  weakestFiatProperty: weakestProperty("fiat"),
}`,
  validator: validateMoneyAndBitcoin,
  hints: [
    'Money evolved to solve barter friction: start with direct swap, then scarce commodities, then paper claims on gold, then government fiat, then decentralized digital assets.',
    'evolutionOrder should list five strings in order: "barter", "commodity", "representative", "fiat", "bitcoin". Use total("fiat") and total("bitcoin") for scores, bitcoinBeatsFiatOn comes from the helper with default gap 3.',
    'Full solution: evolutionOrder = ["barter", "commodity", "representative", "fiat", "bitcoin"]; return { evolutionOrder, scores: { fiat: total("fiat"), bitcoin: total("bitcoin") }, bitcoinBeatsFiatOn: bitcoinBeatsFiat(), weakestFiatProperty: weakestProperty("fiat") }.',
  ],
  xpValue: 80,
  referenceSolution: {
    note: 'Fill evolutionOrder with the historical sequence, then reuse the helpers for scores and comparisons. No need to re-score properties by hand.',
    code: `const forms = {
  barter: { portable: 2, divisible: 2, durable: 3, scarce: 4, censorshipResistant: 8 },
  commodity: { portable: 5, divisible: 6, durable: 9, scarce: 7, censorshipResistant: 6 },
  representative: { portable: 8, divisible: 8, durable: 5, scarce: 3, censorshipResistant: 4 },
  fiat: { portable: 9, divisible: 10, durable: 4, scarce: 2, censorshipResistant: 2 },
  bitcoin: { portable: 10, divisible: 10, durable: 10, scarce: 9, censorshipResistant: 9 },
}

function total(name) {
  return Object.values(forms[name]).reduce((sum, n) => sum + n, 0)
}

function bitcoinBeatsFiat(minGap = 3) {
  const wins = []
  for (const prop of Object.keys(forms.bitcoin)) {
    if (forms.bitcoin[prop] - forms.fiat[prop] >= minGap) wins.push(prop)
  }
  return wins
}

function weakestProperty(name) {
  const entries = Object.entries(forms[name])
  entries.sort((a, b) => a[1] - b[1])
  return entries[0][0]
}

const evolutionOrder = ["barter", "commodity", "representative", "fiat", "bitcoin"]

return {
  evolutionOrder,
  scores: { fiat: total("fiat"), bitcoin: total("bitcoin") },
  bitcoinBeatsFiatOn: bitcoinBeatsFiat(),
  weakestFiatProperty: weakestProperty("fiat"),
}`,
  },
}
