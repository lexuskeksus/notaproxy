# Contributing to NotAProxy

We welcome new tracks, modules, exercises, diagnostic questions, and translations!

## Content-as-Code Architecture

All educational content lives in `content/tracks/<track-id>/`:

```text
content/
  tracks/
    git/
      track.json        # Track metadata, title (ru/en), icon, status, modules order
      modules/
        01-repo-status.json
        ...
      diagnostics.json  # Diagnostic assessment questions for this track
    docker/
      track.json
      modules/
        ...
      diagnostics.json
```

### Supported Exercise Types

Each module contains short theory (`theory`), an AI-trap callout (`aiTrap`), and 3–5 interactive steps (`steps`):

1. **`consequence`** — Choose what actually happens if you run a command (great for breaking blind copy-paste habits).
2. **`builder`** — Assemble a valid command from safe, clickable tokens (beginner-friendly).
3. **`terminal`** — Type a command in the simulated terminal and watch the visual state update (`git` repo/index/branches or `docker` images/containers/volumes).

### Validating Your Changes

Before opening a Pull Request, run:

```bash
npm run validate:content
npm test
npm run build
```

## Using NotAProxy Internally (For Companies)

1. Fork this repository.
2. Replace or extend the folders inside `content/tracks/` with your internal engineering onboarding, workflows, or policies.
3. Run `npm run validate:content` to verify all schemas.
4. Deploy anywhere with `docker compose up -d --build`.
