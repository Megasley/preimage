import { getSiteUrl, isEmailConfigured } from '@/lib/auth/config'

export async function sendMagicLinkEmail(email: string, token: string): Promise<void> {
  const verifyUrl = `${getSiteUrl()}/auth/verify?token=${encodeURIComponent(token)}`
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.AUTH_EMAIL_FROM?.trim()

  if (!apiKey || !from) {
    console.info('[preimage-auth] Magic link (dev mode, configure RESEND_API_KEY to send email):')
    console.info(`  To: ${email}`)
    console.info(`  Link: ${verifyUrl}`)
    return
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Sign in to Preimage',
      html: `<p>Click to save your Preimage progress across devices:</p><p><a href="${verifyUrl}">Sign in to Preimage</a></p><p>This link expires in 15 minutes.</p>`,
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Failed to send email: ${response.status} ${body}`)
  }
}

export function emailDeliveryConfigured(): boolean {
  return isEmailConfigured()
}
