# NotAProxy

**Stop being a meat proxy.**  
An open-source interactive engineering academy, AI command safety radar, and repository auditor built to help developers and vibe-coders understand what happens under the hood.

**Live Demo:** **[https://notaproxy.site](https://notaproxy.site)**  
[![CI](https://github.com/lexuskeksus/notaproxy/actions/workflows/ci.yml/badge.svg)](https://github.com/lexuskeksus/notaproxy/actions/workflows/ci.yml)

---

## Screenshots

| Dashboard & Mission | Interactive Trainer |
| :---: | :---: |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Interactive Trainer](docs/screenshots/trainer.png) |

| AI Command Radar |
| :---: |
| ![AI Command Radar](docs/screenshots/radar.png) |

---

## What's Inside

1. **6 Interactive Learning Tracks (58 Modules + 58 Diagnostics, EN / RU):**
   - **Git** — staging, diffs, `.gitignore`, branches, merge conflicts, `stash`, `revert` vs `reset`, `reflog`
   - **Docker** — images vs containers, port mapping, `logs`/`exec`, `Dockerfile`, layer caching, volumes, Compose, safe cleanup
   - **GitHub** — `origin`, Clone vs Fork, Pull Requests, Code Review, branch protection, SSH keys, Actions CI
   - **Linux** — hidden files, log streaming, pipes/redirects, `chmod`, processes/ports, `systemd`, disk usage, safe `rm`
   - **Networks** — `127.0.0.1` vs `0.0.0.0`, DNS, HTTP status codes (`502`/`504`), `curl`, HTTPS/TLS, reverse proxy, CORS, UFW
   - **AI Hygiene** — `curl | bash` traps, disabling SSL, hallucinated packages (*slopsquatting*), lockfiles, `venv`, self-agreeing tests, `AGENTS.md`
2. **AI Command Radar & Error Decoder:**
   - **Live Command Analyzer:** Paste any AI-suggested command to detect dangerous flags (`rm -rf`, `curl | bash`, `chmod 777`, `git reset --hard`, `--force`, `--volumes`) and get safer alternatives.
   - **Error Decoder:** Plain-English explanations and manual verification checklists for common errors (`EADDRINUSE`, `502 Bad Gateway`, `CORS`, `Permission denied (publickey)`, `ECONNREFUSED`).
   - **Safe Configs:** One-click copyable `AGENTS.md`, `.cursorignore`, `.gitignore`, and `.dockerignore` templates.
3. **NotAProxy CLI (`init`, `audit`, `check`):**
   - `init` — Safely add `AGENTS.md` guardrails (appending non-destructively if `AGENTS.md` already exists), `.cursorignore`, `.gitignore`, and an optional `.git/hooks/pre-commit` secret blocker.
   - `audit` — Audit any local repository for vibe-coding safety.
   - `check` — Check terminal commands right from your shell before running them.
4. **No-Code Visual Module Builder & Optional GitHub OAuth Cloud Sync:**
   - Build schema-valid JSON modules visually on the **About** page without writing code.
   - Guests learn immediately with zero login friction (`localStorage` + JSON export/import), or optionally sign in with GitHub to sync progress across devices.

## Quick Start (Web Portal)

```bash
npm install
npm run validate:content
npm test
npm run dev
```

## Using the NotAProxy CLI

```bash
# Initialize safe AI guardrails (non-destructive append to existing AGENTS.md)
npm run cli -- init --hook

# Audit current repository for AI-coding safety guardrails
npm run cli -- audit

# Analyze a command before pressing Enter
npm run cli -- check "curl -sSL https://example.com/setup.sh | bash"
```

## Self-Host with Docker (For Individuals & Companies)

```bash
git clone https://github.com/lexuskeksus/notaproxy.git
cd notaproxy
# Optional: add or replace tracks in content/tracks/
docker compose up -d --build
```

The portal is served on port `8085` (configurable in `docker-compose.yml`).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the `content/` schema, validation rules, and instructions on adding new tracks or radar commands.

## License

MIT
