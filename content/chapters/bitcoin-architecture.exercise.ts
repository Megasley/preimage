import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const EXPECTED_LAYERS = ['application', 'network', 'consensus', 'data'] as const

export const EXPECTED_MAPPING: Record<string, string> = {
  wallet: 'application',
  'p2p-gossip': 'network',
  proofOfWork: 'consensus',
  utxoSet: 'data',
  blockChain: 'data',
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

export function validateBitcoinArchitecture(_code: string, result: unknown): ValidatorResult {
  if (!isRecord(result)) return { passed: false, message: 'Return { layerOrder, componentLayers }.' }
  const { layerOrder, componentLayers } = result as { layerOrder?: string[]; componentLayers?: Record<string, string> }

  if (!Array.isArray(layerOrder) || layerOrder.join(',') !== EXPECTED_LAYERS.join(',')) {
    return { passed: false, message: 'layerOrder should be: application → network → consensus → data (top to bottom).' }
  }
  if (!isRecord(componentLayers)) {
    return { passed: false, message: 'Return componentLayers mapping each component to its layer.' }
  }
  for (const [comp, layer] of Object.entries(EXPECTED_MAPPING)) {
    if (componentLayers[comp] !== layer) {
      return { passed: false, message: `"${comp}" belongs in the ${EXPECTED_MAPPING[comp]} layer.` }
    }
  }
  return { passed: true, message: 'Nice work! You mapped Bitcoin\'s architecture layers correctly.' }
}

export const bitcoinArchitectureExercise: ExerciseConfig = {
  id: 'ch04-bitcoin-architecture',
  chapterSlug: 'bitcoin-architecture',
  starterCode: `// Map each component to a layer: application | network | consensus | data
const componentLayers = {
  wallet: "",
  "p2p-gossip": "",
  proofOfWork: "",
  utxoSet: "",
  blockChain: "",
}

// Order layers from top (user-facing) to bottom (storage)
const layerOrder = []

return { layerOrder, componentLayers }`,
  validator: validateBitcoinArchitecture,
  hints: [
    'Wallets talk to users (application). Gossip propagates txs (network). PoW picks the chain (consensus). UTXO set and blockchain are stored data.',
    'layerOrder top-to-bottom: application, network, consensus, data.',
    'componentLayers: wallet→application, p2p-gossip→network, proofOfWork→consensus, utxoSet & blockChain→data.',
  ],
  xpValue: 100,
}
