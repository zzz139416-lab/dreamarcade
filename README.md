# 🎮 DreamArcade

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

**Describe the game you dream of. Get a playable game.**

DreamArcade turns one sentence into a finished, self-contained HTML5 game and lets you play it
right in the browser. No install, no build step, no server: the model writes a single HTML file,
which is hardened and run inside a sandboxed iframe.

- **One sentence in, one playable game out.** Text models on [Pollinations](https://gen.pollinations.ai) write the game.
- **You pay from your own Pollinations balance.** Sign in with the `polli-connect` button, pick a budget, revoke any time. No app key, no shared quota.
- **Sandboxed by default.** Generated code runs in an `<iframe sandbox>` with a strict CSP: no network, no storage, nothing to escape into.
- **Share a game, not a prompt.** The Share button packs the generated game into the URL fragment
  (`#g=…`, deflated), so a link replays that exact game with no model call and no server state.
- **Bring it home.** Download the generated game as a single `.html` file and share it.

**Live:** https://zzz139416-lab.github.io/dreamarcade/

The Pollinations connect button is vendored in `vendor/polli-connect.js` (built from
`@pollinations/ui@0.1.0-alpha.20`, MIT, from the [pollinations/pollinations](https://github.com/pollinations/pollinations)
monorepo) so the app keeps working where a CDN is slow or blocked.

## Run it locally

```bash
# any static server works
python3 -m http.server 8080
# then open http://localhost:8080
```

Sign in with Pollinations to generate a game. Every game is one streamed chat-completion call to
`https://gen.pollinations.ai/v1/chat/completions`.

## How it works

1. You describe a game idea.
2. The app asks a Pollinations text model for one self-contained HTML document (inline CSS/JS,
   canvas or DOM graphics, keyboard + touch controls, start overlay, score, win/lose, restart).
3. The reply is stripped of any markdown fences, a restrictive `Content-Security-Policy` and a
   viewport reset are injected, and the result is rendered in a sandboxed iframe.
4. A share link carries the finished game in the URL fragment (deflate + base64url), so anyone who
   opens it plays the same game without spending pollen or calling a model.
4. Download it, remix it, or describe a new dream.

## Models

| Option | Model | Why |
| --- | --- | --- |
| Fast | `deepseek/deepseek-v4.1-flash-1017` | Cheap and quick, good for small arcade games |
| Balanced | `openai/gpt-6-luna` | More polish for the same idea |
| Best code | `openai/gpt-5.3-codex` | Most reliable single-file game code, costs more |

## Files

- `index.html` — the whole app: UI, prompt, streaming client, HTML hardening, sandboxed runner.

## License

MIT
