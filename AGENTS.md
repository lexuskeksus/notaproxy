# NotAProxy Agent Guidelines

## Safety Boundaries
- Never read, commit, or print `.env`, private keys, or API tokens.
- Never run destructive Git commands (`git reset --hard`, `git push --force`, `git clean -fd`) without explicit approval.
- Never disable TLS/SSL checks (`strict-ssl false`, `sslVerify false`).

## Verification
Before concluding any change, run:
- `npm run validate:content`
- `npm test`
- `npm run build`
