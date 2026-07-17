import { chapter1Exercise } from '@/content/chapters/01-hashing.exercise'
import { moneyAndBitcoinExercise } from '@/content/chapters/money-and-bitcoin.exercise'
import { keysSignaturesExercise } from '@/content/chapters/keys-signatures.exercise'
import { bitcoinArchitectureExercise } from '@/content/chapters/bitcoin-architecture.exercise'
import { bitcoinCoreExercise } from '@/content/chapters/bitcoin-core.exercise'
import { nodeInteractionExercise } from '@/content/chapters/node-interaction.exercise'
import { utxoModelExercise } from '@/content/chapters/utxo-model.exercise'
import { transactionsExercise } from '@/content/chapters/transactions.exercise'
import { blocksBlockchainExercise } from '@/content/chapters/blocks-blockchain.exercise'
import { miningRewardsExercise } from '@/content/chapters/mining-rewards.exercise'
import { blockSizeExercise } from '@/content/chapters/block-size.exercise'
import { scriptBasicsExercise } from '@/content/chapters/script-basics.exercise'
import { coreRpcScriptsExercise } from '@/content/chapters/core-rpc-scripts.exercise'
import { lightningArchitectureExercise } from '@/content/chapters/lightning-architecture.exercise'
import { paymentChannelsExercise } from '@/content/chapters/payment-channels.exercise'
import { commitmentRevocationExercise } from '@/content/chapters/commitment-revocation.exercise'
import { htlcsExercise } from '@/content/chapters/htlcs.exercise'
import { routingExercise } from '@/content/chapters/routing.exercise'
import { liquidityExercise } from '@/content/chapters/liquidity.exercise'
import { invoicesExercise } from '@/content/chapters/invoices.exercise'
import { lightningPaymentsExercise } from '@/content/chapters/lightning-payments.exercise'
import { lightningPracticalExercise } from '@/content/chapters/lightning-practical.exercise'
import { developerToolsExercise } from '@/content/chapters/developer-tools.exercise'
import { walletsIntegrationsExercise } from '@/content/chapters/wallets-integrations.exercise'
import { apisPaymentFlowsExercise } from '@/content/chapters/apis-payment-flows.exercise'
import { lnInfrastructureExercise } from '@/content/chapters/ln-infrastructure.exercise'
import { buildLightningAppExercise } from '@/content/chapters/build-lightning-app.exercise'
import { openSourceGitExercise } from '@/content/chapters/open-source-git.exercise'
import { communityEcosystemExercise } from '@/content/chapters/community-ecosystem.exercise'
import type { ExerciseConfig } from '@/lib/exercise/types'

/** Client-safe exercise lookup. Validators stay on the client bundle. */
export const EXERCISE_BY_SLUG: Record<string, ExerciseConfig> = {
  'money-and-bitcoin': moneyAndBitcoinExercise,
  '01-hashing': chapter1Exercise,
  'keys-signatures': keysSignaturesExercise,
  'bitcoin-architecture': bitcoinArchitectureExercise,
  'bitcoin-core': bitcoinCoreExercise,
  'node-interaction': nodeInteractionExercise,
  'utxo-model': utxoModelExercise,
  transactions: transactionsExercise,
  'blocks-blockchain': blocksBlockchainExercise,
  'mining-rewards': miningRewardsExercise,
  'block-size': blockSizeExercise,
  'script-basics': scriptBasicsExercise,
  'core-rpc-scripts': coreRpcScriptsExercise,
  'lightning-architecture': lightningArchitectureExercise,
  'payment-channels': paymentChannelsExercise,
  'commitment-revocation': commitmentRevocationExercise,
  htlcs: htlcsExercise,
  routing: routingExercise,
  liquidity: liquidityExercise,
  invoices: invoicesExercise,
  'lightning-payments': lightningPaymentsExercise,
  'lightning-practical': lightningPracticalExercise,
  'developer-tools': developerToolsExercise,
  'wallets-integrations': walletsIntegrationsExercise,
  'apis-payment-flows': apisPaymentFlowsExercise,
  'ln-infrastructure': lnInfrastructureExercise,
  'build-lightning-app': buildLightningAppExercise,
  'open-source-git': openSourceGitExercise,
  'community-ecosystem': communityEcosystemExercise,
}

export function getExercise(slug: string): ExerciseConfig | undefined {
  return EXERCISE_BY_SLUG[slug]
}

export function hasExercise(slug: string): boolean {
  return slug in EXERCISE_BY_SLUG
}
