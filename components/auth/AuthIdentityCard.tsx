import type { AuthUser } from '@/lib/auth/client'
import { UserIcon } from '@/components/icons/Icons'

function truncatePubkey(pubkey: string): string {
  return `${pubkey.slice(0, 8)}…${pubkey.slice(-8)}`
}

export function AuthIdentityCard({ user }: { user: AuthUser }) {
  const label =
    user.githubUsername ??
    user.displayName ??
    user.fullName ??
    user.email ??
    (user.nostrPubkey ? `npub…${truncatePubkey(user.nostrPubkey)}` : 'Signed in')

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-accent text-xl text-white">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <UserIcon size={28} className="text-white" />
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-lg font-bold text-preimage-text">{label}</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {user.githubUsername && (
            <span className="rounded-full bg-preimage-accent-muted px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-preimage-accent">
              GitHub · @{user.githubUsername}
            </span>
          )}
          {user.email && (
            <span className="rounded-full border border-preimage-border px-2.5 py-0.5 text-caption text-preimage-muted-light">
              {user.email}
            </span>
          )}
          {user.nostrPubkey && (
            <span className="rounded-full border border-preimage-border px-2.5 py-0.5 font-mono text-caption text-preimage-muted-light">
              npub… {truncatePubkey(user.nostrPubkey)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
