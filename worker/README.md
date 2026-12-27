# Ranked leaderboard relay

Run commands from this repository. Node 24 and npm are sufficient. The Worker imports the game's pure simulation and registry from the parent directory. Deploy from the full checkout. No browser modules or new application dependencies are needed.

1. Run `npm ci` at the root. Configure `worker/wrangler.toml` with one exact client origin (scheme, host and port, no path or trailing slash), a GitHub owner/repository and an existing writable data branch. Create the leaderboard branch in GitHub first. Prefer a dedicated data repository. Each accepted board change creates a commit under `leaderboard/br-5.3/<stageId>.json`. The API creates missing files.
2. Create a fine-grained GitHub token limited to that repository with Contents read/write. Keep it out of the client, command line arguments, repository and Vite environment. Configure rate limits on the Worker, particularly POST /submit. Origin checks are browser policy, not user authentication. Names are public aliases. Replay verification cannot prove that a human supplied the inputs.
3. From a terminal with Cloudflare access run

```sh
cd worker
npx wrangler@4 login
npx wrangler@4 secret put GITHUB_TOKEN
npx wrangler@4 deploy
```

Paste the token at the hidden prompt. For local testing use a disposable repository and an ignored worker/.dev.vars file with the same secret name. Set ALLOWED_ORIGIN to the exact local Vite origin when using `npx wrangler@4 dev`. Restore the production origin before deploying.

4. Set only the public relay URL in the client build environment. For example, from the root run `VITE_LEADERBOARD_URL=https://your-relay.example npm run build`. For development use `VITE_LEADERBOARD_URL=http://localhost:8787 npm run dev`. Without this setting the client stays local. Use a separate origin for the relay so the browser sends the Origin header on GET.
5. Check a GET using `curl -H 'Origin: https://reubengre.github.io' https://your-relay.example/leaderboard/morning-rush-01`. Submit a ranked run from Results, inspect the data branch and reload the stage card. Size the Cloudflare CPU budget for replay verification up to 36,000 ticks. Measure on the target plan before accepting public traffic.

GET returns stageId, rulesetVersion and entries. POST /submit accepts JSON containing stageId, playerName, score, timeTicks, exitType, rulesetVersion and replay. It rejects malformed or modified runs and re-simulates from spawn. Requests are limited to 64 KiB. Replies contain the updated board even when the submitted score places below fifth. Only first place retains the input stream. Ties prefer fewer ticks, then insertion order. The relay retries conflicting SHA writes. Failures return a status without exposing GitHub response bodies or credentials.
