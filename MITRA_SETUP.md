# ECAT Mitra — Cloudflare deployment and activation

Mitra is ECAT's **instant information and advanced learning assistant**. Standard ECAT questions are answered locally in the browser without contacting Turnstile or either AI Worker. Unmatched open-ended questions can use Advanced AI; a standby Worker is tried automatically if the primary fails.

The Worker source is in the mitra-worker folder. It is deliberately excluded from the GitHub Pages public website output.

## What is already prepared

- A Cloudflare Worker named ecat-mitra-api with Workers AI binding AI.
- Native Cloudflare rate limiting at 120 requests per IP per minute.
- Exact-origin protection for https://e-cat007.github.io.
- Server-side Turnstile verification for advanced AI requests, request-body limits, context allow-lists, unverified quoted history, personal-data filtering, abuse controls and a native 120 requests per IP per minute rate limiter.
- A GitHub Actions workflow that deploys the Worker, uploads its provider secrets, receives the deployed workers.dev URL, updates the frontend endpoint and adds only that exact origin to the homepage CSP.
- Automated Worker tests and website/browser tests.

The Worker is **not active on the public website** until the owner completes the setup below and runs the deployment workflow.

## 1. Reuse the existing Cloudflare Turnstile widget

Do not create a replacement widget. The existing public site key is already set in `assets/mitra-ai.js`; a site key is designed to be visible in browser code.

Confirm in Cloudflare that the existing widget allows the hostname `e-cat007.github.io`. Set the existing widget to **Managed** mode in Cloudflare. The Mitra frontend uses `appearance: "interaction-only"` and `execution: "render"`: normal visitors are checked in the background and only see a row/checkbox if Cloudflare decides an interaction is required. The admission form loads the same public widget lazily when a parent starts using that form. The Mitra frontend sends action `mitra-chat`; the Worker accepts only a successful Siteverify response for `e-cat007.github.io` and that exact action. Do not use Invisible mode when you want Cloudflare to be able to reveal an interaction challenge.

The private secret must never be put in website source, a public file, or chat. Because the previously shared secret was exposed, rotate it in Cloudflare before using it. The deployment workflow expects the replacement in GitHub Actions as the `TURNSTILE_SECRET_KEY` repository secret and installs it as a Cloudflare Worker secret.

## 2. Configure the existing Turnstile widget for Managed mode

The repository includes a **Configure ECAT Mitra Turnstile Managed mode** GitHub Actions workflow. After these changes merge to `main`, it runs automatically and can also be run manually from the Actions tab.

The workflow reads the current widget, confirms that `e-cat007.github.io` is still an allowed hostname, updates only its mode to `managed`, and reads it back to verify the setting. It preserves the existing widget name, hostname list and optional settings. It does not create a new widget, rotate the secret or change the hostname list.

The Cloudflare API token must have **Turnstile Sites Read and Turnstile Sites Write** permissions (or the equivalent **Account Settings Read and Account Settings Write** permissions). If Cloudflare returns HTTP 403, add those permissions to the existing `CLOUDFLARE_API_TOKEN` GitHub secret and rerun the workflow.

Managed mode automatically uses a background check for ordinary low-risk visitors and may ask for a checkbox on visits Cloudflare considers higher risk. The frontend uses `appearance: "interaction-only"` and keeps the challenge row hidden until Cloudflare requests interaction. No website can promise that Cloudflare will never ask a particular visitor to interact.

## 3. Create a scoped Cloudflare API token

1. In Cloudflare, open Account API Tokens and create a token using the **Edit Cloudflare Workers** permission template.
2. Scope it to the Cloudflare account where the Worker will run.
3. Copy the token and the Cloudflare Account ID.

Do not use a Global API Key. Do not paste the token into the repository or chat.

## 4. Store values in GitHub Actions

Open the ECAT repository on GitHub, then go to **Settings → Secrets and variables → Actions**.

Create these repository **Secrets**:

| Secret name | Value |
|---|---|
| CLOUDFLARE_API_TOKEN | The scoped Cloudflare API token |
| CLOUDFLARE_ACCOUNT_ID | The Cloudflare account ID |
| TURNSTILE_SECRET_KEY | The private Turnstile secret key |
| TAVILY_API_KEY | The Tavily Search API key |

No GitHub variable is required for the public site key: it is already checked into `assets/mitra-ai.js`. The workflow can optionally accept a `TURNSTILE_SITE_KEY` repository variable to override it, but this is not necessary.

Keep Tavily usage/billing limits configured in the Tavily dashboard to match your budget. The Worker can operate without a search key, but current-source lookup will not work.

## 5. Run the automated deployment

1. Open the repository's **Actions** tab.
2. Select **Deploy ECAT Mitra Worker**.
3. Click **Run workflow** and select the main branch.
4. The workflow checks that the four required private repository secrets are present.
5. It deploys the mitra-worker folder using Cloudflare's official Wrangler GitHub Action and uploads TURNSTILE_SECRET_KEY and TAVILY_API_KEY as Cloudflare Worker Secrets.
6. After deployment, it takes the Worker URL returned by Wrangler, sets the frontend MITRA_API_ENDPOINT to its exact /chat URL, reuses the checked-in public Turnstile site key (or an optional repository-variable override), and adds only the Worker's origin to the homepage connect-src CSP.
7. It commits those two public frontend configuration changes to main. The normal website quality checks and GitHub Pages deployment then run automatically.

If values are missing or Cloudflare deployment fails, the workflow stops rather than inserting a guessed URL or opening a wildcard CSP permission.

## 6. Verify after activation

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
