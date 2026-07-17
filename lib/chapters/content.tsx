import type { ComponentType } from 'react'
import MoneyAndBitcoinChapter from '@/content/chapters/money-and-bitcoin.mdx'
import HashingChapter from '@/content/chapters/01-hashing.mdx'
import KeysSignaturesChapter from '@/content/chapters/keys-signatures.mdx'
import BitcoinArchitectureChapter from '@/content/chapters/bitcoin-architecture.mdx'
import BitcoinCoreChapter from '@/content/chapters/bitcoin-core.mdx'
import NodeInteractionChapter from '@/content/chapters/node-interaction.mdx'
import UtxoModelChapter from '@/content/chapters/utxo-model.mdx'
import TransactionsChapter from '@/content/chapters/transactions.mdx'
import BlocksBlockchainChapter from '@/content/chapters/blocks-blockchain.mdx'
import MiningRewardsChapter from '@/content/chapters/mining-rewards.mdx'
import BlockSizeChapter from '@/content/chapters/block-size.mdx'
import ScriptBasicsChapter from '@/content/chapters/script-basics.mdx'
import CoreRpcScriptsChapter from '@/content/chapters/core-rpc-scripts.mdx'
import LightningArchitectureChapter from '@/content/chapters/lightning-architecture.mdx'
import PaymentChannelsChapter from '@/content/chapters/payment-channels.mdx'
import CommitmentRevocationChapter from '@/content/chapters/commitment-revocation.mdx'
import HtlcsChapter from '@/content/chapters/htlcs.mdx'
import RoutingChapter from '@/content/chapters/routing.mdx'
import LiquidityChapter from '@/content/chapters/liquidity.mdx'
import InvoicesChapter from '@/content/chapters/invoices.mdx'
import LightningPaymentsChapter from '@/content/chapters/lightning-payments.mdx'
import LightningPracticalChapter from '@/content/chapters/lightning-practical.mdx'
import DeveloperToolsChapter from '@/content/chapters/developer-tools.mdx'
import WalletsIntegrationsChapter from '@/content/chapters/wallets-integrations.mdx'
import ApisPaymentFlowsChapter from '@/content/chapters/apis-payment-flows.mdx'
import LnInfrastructureChapter from '@/content/chapters/ln-infrastructure.mdx'
import BuildLightningAppChapter from '@/content/chapters/build-lightning-app.mdx'
import OpenSourceGitChapter from '@/content/chapters/open-source-git.mdx'
import CommunityEcosystemChapter from '@/content/chapters/community-ecosystem.mdx'

export const CHAPTER_CONTENT: Record<string, ComponentType> = {
  'money-and-bitcoin': MoneyAndBitcoinChapter,
  '01-hashing': HashingChapter,
  'keys-signatures': KeysSignaturesChapter,
  'bitcoin-architecture': BitcoinArchitectureChapter,
  'bitcoin-core': BitcoinCoreChapter,
  'node-interaction': NodeInteractionChapter,
  'utxo-model': UtxoModelChapter,
  transactions: TransactionsChapter,
  'blocks-blockchain': BlocksBlockchainChapter,
  'mining-rewards': MiningRewardsChapter,
  'block-size': BlockSizeChapter,
  'script-basics': ScriptBasicsChapter,
  'core-rpc-scripts': CoreRpcScriptsChapter,
  'lightning-architecture': LightningArchitectureChapter,
  'payment-channels': PaymentChannelsChapter,
  'commitment-revocation': CommitmentRevocationChapter,
  htlcs: HtlcsChapter,
  routing: RoutingChapter,
  liquidity: LiquidityChapter,
  invoices: InvoicesChapter,
  'lightning-payments': LightningPaymentsChapter,
  'lightning-practical': LightningPracticalChapter,
  'developer-tools': DeveloperToolsChapter,
  'wallets-integrations': WalletsIntegrationsChapter,
  'apis-payment-flows': ApisPaymentFlowsChapter,
  'ln-infrastructure': LnInfrastructureChapter,
  'build-lightning-app': BuildLightningAppChapter,
  'open-source-git': OpenSourceGitChapter,
  'community-ecosystem': CommunityEcosystemChapter,
}

export function getChapterContent(slug: string): ComponentType | null {
  return CHAPTER_CONTENT[slug] ?? null
}

export function hasChapterContent(slug: string): boolean {
  return slug in CHAPTER_CONTENT
}
