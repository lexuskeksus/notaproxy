# NotAProxy

**Stop being a meat proxy.**  
An open-source, interactive engineering academy and simulator designed to help developers and vibe-coders actually understand what happens under the hood when working with Git, Docker, Linux, and Networks.

## Why NotAProxy?

AI coding assistants are incredible, but blindly copy-pasting commands between a chat window and a terminal turns developers into a "meat proxy". NotAProxy provides:

- **Guided Interactive Trainers:** Safe, browser-based simulators with visual state (Git staging/commit graph, Docker images/containers/layers) so beginners aren't intimidated by a blank terminal.
- **Anti-Vibe-Coding Traps:** Every module highlights common AI-suggested commands that can break your repo or production environment—and explains *why*.
- **Diagnostics Mode:** Quick skill assessment that marks familiar topics and recommends where to start.
- **Bilingual (EN / RU):** Built with internationalization from day one.
- **Content-as-Code:** Tracks, modules, exercises, and diagnostics live in `content/` as validated JSON files. Companies and contributors can add courses or customize the curriculum without touching the UI code.
- **Local-First Progress:** Zero login friction. Progress is stored in the browser with JSON export/import.

## Quick Start (Local Development)

```bash
npm install
npm run validate:content
npm run dev
```

## Run with Docker

```bash
docker compose up -d --build
```

The app will be served on port `8080` (configurable in `docker-compose.yml`).

## Adding Content / Self-Hosting for Companies

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the `content/` schema, validation rules, and instructions on adding new tracks or questions.

## License

MIT
