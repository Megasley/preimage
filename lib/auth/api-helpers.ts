import { authAvailable, DatabaseUnavailableError } from '@/lib/db/index'

export function authDisabledResponse() {
  return Response.json(
    { error: 'Auth is not configured. Set AUTH_SECRET (and DATABASE_URL for production).' },
    { status: 503 }
  )
}

export function databaseUnavailableResponse() {
  return Response.json(
    {
      error:
        'Database unavailable. Use the Supabase transaction pooler URI (port 6543) in DATABASE_URL. See supabase/README.md.',
    },
    { status: 503 }
  )
}

export function storeErrorResponse(err: unknown): Response | null {
  if (err instanceof DatabaseUnavailableError) return databaseUnavailableResponse()
  return null
}

export function requireAuthEnabled(): Response | null {
  if (!authAvailable()) return authDisabledResponse()
  return null
}

export function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 })
}

export function unauthorized(message = 'Unauthorized') {
  return Response.json({ error: message }, { status: 401 })
}
