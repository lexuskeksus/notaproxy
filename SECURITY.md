# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in NotAProxy, please report it responsibly by opening a private security advisory on GitHub or contacting the repository maintainers directly. Do not open a public issue with exploit details.

## Scope

NotAProxy runs client-side with simulated terminals (no arbitrary OS shell execution on the host). Content validation (`npm run validate:content`) enforces strict Zod schemas on all educational content.
