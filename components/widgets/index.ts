import type { ComponentType } from 'react'
import { ChannelStateWidget } from '@/components/widgets/ChannelStateWidget'
import { HtlcFlowWidget } from '@/components/widgets/HtlcFlowWidget'
import { RoutingWidget } from '@/components/widgets/RoutingWidget'

export const WIDGET_BY_SLUG: Record<string, ComponentType> = {
  'commitment-revocation': ChannelStateWidget,
  htlcs: HtlcFlowWidget,
  routing: RoutingWidget,
}

export function getChapterWidget(slug: string): ComponentType | null {
  return WIDGET_BY_SLUG[slug] ?? null
}
