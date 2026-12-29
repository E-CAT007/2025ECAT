# ECAT Mitra AI Study Tutor — secure free setup

This upgrade preserves the ECAT website and adds a secure AI tutor for WBBSE, WBCHSE, CBSE and CISCE (ICSE/ISC), with Bengali, English and Hindi replies, live web sources and abuse controls.

## The free stack

- **AI model:** Google Gemma 4 26B A4B through Cloudflare Workers AI. Cloudflare Free has a limited daily Neurons allowance; it is not unlimited.
- **Worker host:** Cloudflare Workers Free.
- **Web search:** Tavily Search API. Its free Researcher plan currently provides a monthly credit allowance and is described as suitable for customer-facing use. Free terms and quotas can change; keep pay-as-you-go disabled if the service must remain free.
- **Bot protection:** Cloudflare Turnstile, on the free plan.
- **Rate limiting:** Cloudflare native Workers Rate Limiting binding in `wrangler.toml`.

## Step 1 — Deploy the Cloudflare Worker using Wrangler

The Worker uses both a Workers AI binding and a native Rate Limiting binding. Cloudflare documents that this binding is configured through Wrangler CLI 4.36.0 or later, not as a simple dashboard toggle.

1. Create a free account at https://dash.cloudflare.com/.
2. Install Node.js LTS from https://nodejs.org/ if it is not already installed.
3. Download the ECAT branch ZIP: https://github.com/E-CAT007/2025ECAT/archive/refs/heads/mitra-ai-study-tutor.zip and extract it.
4. Open Windows Terminal or PowerShell.
5. Install Wrangler: `npm install --global wrangler`.
6. Check `wrangler --version`; it must be 4.36.0 or later.
7. Change directory into the extracted `mitra-worker` folder.
8. Run `wrangler login` and approve the Cloudflare connection in your browser.
9. Run `wrangler deploy`.

The supplied `wrangler.toml` defines Worker `ecat-mitra-api`, the Workers AI binding `AI`, the allowed ECAT website origin, and the native Rate Limiting binding `MITRA_RATE_LIMITER` (120 requests per IP per 60 seconds).

The Worker fails closed if the rate-limiter binding or Turnstile secret is missing. Cloudflare's native limiter is approximate and per Cloudflare location; requests can briefly exceed the threshold. The key is based on IP address, so students sharing one school or coaching-centre network also share an allowance. The higher allowance reduces accidental blocking but is not a strict global limit.
## Step 2 — Create a free Turnstile widget

1. Open https://dash.cloudflare.com/ and select **Turnstile**.
2. Add a widget for the hostname `e-cat007.github.io`.
3. Choose Managed or Invisible mode.
4. Use the action `mitra-chat`; the website and Worker both verify this action.
5. Copy the **site key** into `TURNSTILE_SITE_KEY` in `assets/mitra-ai.js`. The site key is public and may appear in JavaScript.
6. Add the **secret key** in Cloudflare as a Worker Secret, not a plain variable. In the `mitra-worker` folder run `wrangler secret put TURNSTILE_SECRET_KEY` and paste the secret only into the terminal prompt.
7. Never put the Turnstile secret in GitHub or public HTML.

## Step 3 — Create a free Tavily search key

1. Open https://tavily.com/ and create an account.
2. Choose the free Researcher plan and create an API key.
3. In the `mitra-worker` folder run `wrangler secret put TAVILY_API_KEY`.
4. Paste the Tavily key only into the terminal prompt. Wrangler stores it as a Cloudflare Worker Secret.
5. Keep pay-as-you-go disabled if you need to stay within the free allowance.

The Worker uses Tavily basic search, asks for up to five results, and displays clickable source links. When no sources are returned, Mitra must say live search was unavailable instead of inventing citations.

## Step 4 — Test the Worker

Open the Cloudflare-provided URL:
- `https://YOUR-WORKER-SUBDOMAIN.workers.dev/health`

Expected JSON:
`{"ok":true,"service":"ECAT Mitra"}`

The chat endpoint is:
`https://YOUR-WORKER-SUBDOMAIN.workers.dev/chat`

The `/chat` endpoint requires the exact ECAT website Origin, the rate-limiter binding, JSON content type, a bounded request body, a valid Turnstile token, and Workers AI availability.

## Step 5 — Connect the website

1. Open `assets/mitra-ai.js`.
2. Set `MITRA_API_ENDPOINT` to the exact Cloudflare `/chat` URL.
3. Set `TURNSTILE_SITE_KEY` to the public widget site key.
4. Commit to the `mitra-ai-study-tutor` branch and test there first.
5. Test a basic academic question, a board-specific question, a current-affairs question, a fee question, abusive text, a missing token and an invalid token.
6. Merge only after reviewing test results.

Do not share API secrets in this chat, GitHub, screenshots or public files.

## Mitra behaviour

- Welcome students warmly and teach patiently.
- Adapt explanations to board, class, subject and language.
- Teach from the basics; show steps for Maths and Science.
- Help with grammar, exam answers, projects, homework and study planning.
- Use live search results where available and display clickable sources.
- Prefer official board, government and university sources for changing facts.
- Never invent fee amounts. Fees are discussed only after counselling.
- Explain that students with genuine financial need, including poor or financially weaker backgrounds, may receive free support after assessment. This is not a blanket promise.
- Explain ECAT's student-first, not-for-profit educational mission and its aim to be the best local coaching and guidance destination in Danrpur and Puinan. Do not claim ECAT is independently verified as number one.
- Give a formal warning to abusive users and do not engage with abusive content.
- Never request passwords, identity numbers or private personal information.

## Security notes

- Public GitHub repositories are readable by everyone. Never commit provider secrets.
- CORS and Origin checks are not user authentication. Turnstile, rate limits, request-size limits and secret storage reduce abuse but do not make an internet service invulnerable.
- The Worker stores no conversation database by default. Requests are processed by Cloudflare Workers AI and Tavily to generate answers; do not invite students to submit sensitive information.
- Quota exhaustion should show a polite temporary-unavailable message, not trigger a paid upgrade.
- Cloudflare native rate limiting is approximate and per Cloudflare location. It uses the request IP, so many students sharing one Wi-Fi network share one allowance. The current allowance is 120 per minute; monitor 429 responses and adjust it if a genuine class is affected. Cloudflare notes that IP-based keys can affect users behind shared networks.
- The public site key may be visible; the Turnstile secret and Tavily API key must remain in Worker Secrets.

## Provider references

- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Google Gemma 4 on Workers AI: https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/
- Cloudflare Workers Rate Limiting: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limiting/
- Cloudflare Turnstile: https://developers.cloudflare.com/turnstile/
- Tavily Search API: https://docs.tavily.com/documentation/api-reference/endpoint/search
- Tavily pricing: https://tavily.com/pricing
