export function publicDisplayName(user: {
  displayName: string | null
  email: string | null
  nostrPubkey: string | null
  id: string
}): string {
  if (user.displayName?.trim()) return user.displayName.trim()
  if (user.email) return user.email.split('@')[0] ?? 'Builder'
  if (user.nostrPubkey) return `npub-${user.nostrPubkey.slice(0, 8)}`
  return `Builder-${user.id.slice(0, 8)}`
}
