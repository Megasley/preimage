export const DUST_LIMIT_SATS = 546

export function feeRateSatVb(feeSats: number, vsize: number): number {
  if (vsize <= 0) return 0
  return Math.ceil(feeSats / vsize)
}

export function isDustOutput(valueSats: number, limit = DUST_LIMIT_SATS): boolean {
  return valueSats > 0 && valueSats < limit
}
