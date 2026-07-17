# Security

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security problems.

Email the maintainers (or use GitHub private vulnerability reporting if enabled on the repo) with:

- A short description of the issue
- Steps to reproduce
- Impact (auth bypass, data exposure, etc.)

We will acknowledge reports as soon as we can and coordinate a fix before any public disclosure.

## Secrets

Never commit `.env.local`, API keys, database passwords, or OAuth client secrets. Rotate any credential that may have been shared or committed by mistake.
