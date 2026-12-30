# ECAT Mitra — Cloudflare deployment and activation

Mitra is the ECAT **website information assistant**. It can explain ECAT's classes, boards, learning centres, admissions, fees policy, batches and official contact routes. It does not replace ECAT teachers or solve school-subject questions; those requests are handed to the teaching team.

The Worker source is in the mitra-worker folder. It is deliberately excluded from the GitHub Pages public website output.

## What is already prepared

- A Cloudflare Worker named ecat-mitra-api with Workers AI binding AI.
- Native Cloudflare rate limiting at 120 requests per IP per minute.
- Exact-origin protection for https://e-cat007.github.io.
- Server-side Turnstile verification, request-body limits, context allow-lists, unverified quoted history, personal-data filtering and abuse controls.
- A GitHub Actions workflow that deploys the Worker, uploads its provider secrets, receives the deployed workers.dev URL, updates the frontend endpoint and adds only that exact origin to the homepage CSP.
- Automated Worker tests and website/browser tests.

The Worker is **not active on the public website** until the owner completes the setup below and runs the deployment workflow.

## 1. Create a Cloudflare Turnstile widget

1. Open the Cloudflare dashboard: https://dash.cloudflare.com/
2. Go to Turnstile and create a widget.
3. Add the exact hostname e-cat007.github.io.
4. Use Managed or Invisible mode.
5. Keep the action name mitra-chat.
6. Copy the public **site key**. This key is expected to appear in website JavaScript; it is not a secret.
7. Copy the private **secret key**. Do not put it in the repository, website source, screenshots or chat.

The Worker checks the Turnstile hostname and action, so the widget must be configured for the public GitHub Pages hostname and the mitra-chat action.

## 2. Create a scoped Cloudflare API token

1. In Cloudflare, open Account API Tokens and create a token using the **Edit Cloudflare Workers** permission template.
2. Scope it to the Cloudflare account where the Worker will run.
3. Copy the token and the Cloudflare Account ID.

Do not use a Global API Key. Do not paste the token into the repository or chat.

## 3. Store values in GitHub Actions

Open the ECAT repository on GitHub, then go to **Settings → Secrets and variables → Actions**.

Create these repository **Secrets**:

| Secret name | Value |
|---|---|
| CLOUDFLARE_API_TOKEN | The scoped Cloudflare API token |
| CLOUDFLARE_ACCOUNT_ID | The Cloudflare account ID |
| TURNSTILE_SECRET_KEY | The private Turnstile secret key |
| TAVILY_API_KEY | The Tavily Search API key |

Create this repository **Variable** (not secret):

| Variable name | Value |
|---|---|
| TURNSTILE_SITE_KEY | The public Turnstile site key |

Keep Tavily usage/billing limits configured in the Tavily dashboard to match your budget. The Worker can operate without a search key, but current-source lookup will not work.

## 4. Run the automated deployment

1. Open the repository's **Actions** tab.
2. Select **Deploy ECAT Mitra Worker**.
3. Click **Run workflow** and select the main branch.
4. The workflow checks that all five values are present.
5. It deploys the mitra-worker folder using Cloudflare's official Wrangler GitHub Action and uploads TURNSTILE_SECRET_KEY and TAVILY_API_KEY as Cloudflare Worker Secrets.
6. After deployment, it takes the Worker URL returned by Wrangler, sets the frontend MITRA_API_ENDPOINT to its exact /chat URL, sets the public Turnstile site key, and adds only the Worker's origin to the homepage connect-src CSP.
7. It commits those two public frontend configuration changes to main. The normal website quality checks and GitHub Pages deployment then run automatically.

If values are missing or Cloudflare deployment fails, the workflow stops rather than inserting a guessed URL or opening a wildcard CSP permission.

## 5. Verify after activation

The Worker URL printed in the deployment run should answer:

- https://YOUR-WORKER-SUBDOMAIN.workers.dev/health — GET should return a small JSON health response.
- https://YOUR-WORKER-SUBDOMAIN.workers.dev/chat — POST only; a browser chat request must include the exact ECAT origin, JSON content type and a valid Turnstile token.

After the GitHub Pages workflow succeeds, open the ECAT website and test:

- ECAT class, board, centre, admission and contact questions.
- Fee questions (Mitra must not invent fees).
- Requests for school-subject explanations (Mitra should direct the student to the teaching team).
- Bengali, English and Hindi replies.
- Missing/invalid Turnstile tokens and rate-limit responses.
- Search-source links when Tavily returns results.

Check the Deploy ECAT Mitra Worker, ECAT Website Quality & Security Checks and Deploy static content to Pages workflows.

## Security reminders

- Never commit API tokens, Turnstile secret keys or Tavily keys.
- The Turnstile site key is public; the Turnstile secret and Tavily key are private Worker secrets.
- Keep the exact hostname check and exact CSP origin. Do not add *.workers.dev.
- Do not collect student passwords, identity numbers, private home addresses or unnecessary personal details.
- CORS and Origin checks are not authentication. Turnstile, rate limits and request validation reduce abuse but do not make a public API invulnerable.
- Cloudflare rate limiting is approximate and per Cloudflare location. Students sharing a network may share an IP-based allowance.
- Review Cloudflare Workers AI and Tavily quotas/pricing in their dashboards; no unlimited or permanently free service is promised.

## Official deployment references

- Cloudflare GitHub Actions: https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/
- Wrangler Action: https://github.com/cloudflare/wrangler-action
- Cloudflare Worker secrets: https://developers.cloudflare.com/workers/configuration/secrets/
- Cloudflare Turnstile: https://developers.cloudflare.com/turnstile/
