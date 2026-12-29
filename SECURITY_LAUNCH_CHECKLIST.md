# ECAT — Free Security, Mitra & Search Launch Checklist

A public website cannot be made literally hacker-proof. This checklist reduces the attack surface, makes unauthorised changes harder, protects provider keys and improves recovery.

## GitHub account and repository — owner action required

1. Turn on a passkey or two-factor authentication for the GitHub account. Save recovery codes offline.
2. Review authorised OAuth Apps, GitHub Apps, SSH keys, personal access tokens and collaborators. Remove unused access.
3. In repository Settings → Rules → Rulesets, create a branch ruleset for `main`:
   - Require a pull request before merging.
   - Require the ECAT Website Quality & Security Checks status.
   - Require CodeQL status after its first successful run is recorded.
   - Block force pushes and branch deletion.
   - Do not add unnecessary bypass users. Approvals can be optional for a single-owner project while pull requests and status checks remain required.
4. In Settings → Code security and analysis, enable Dependabot alerts, security updates, dependency graph, secret scanning and push protection where offered.
5. Enable private vulnerability reporting under repository Security settings if available.
6. Keep production changes reviewed via pull requests. Never commit API keys, passwords, student records or service tokens.

The connected GitHub access can read the public repository and some settings, but cannot enable every owner-level switch. Confirm these items in GitHub's website.

## Cloudflare — owner action required for Mitra

1. Create a free Cloudflare account at https://dash.cloudflare.com/.
2. Install Node.js LTS and Wrangler CLI 4.36.0 or later (`npm install --global wrangler`).
3. Download the branch ZIP, open its `mitra-worker` folder in a terminal, run `wrangler login`, then `wrangler deploy`.
4. The supplied `wrangler.toml` declares Worker `ecat-mitra-api`, Workers AI binding `AI`, and native Rate Limiting binding `MITRA_RATE_LIMITER` (120 requests per IP per 60 seconds). This binding is configured with Wrangler, not a simple dashboard toggle.
5. Create a free Turnstile widget for hostname `e-cat007.github.io`, using Managed or Invisible mode and action `mitra-chat`.
6. Store the Turnstile secret as Worker Secret `TURNSTILE_SECRET_KEY` using `wrangler secret put TURNSTILE_SECRET_KEY`. Never put the secret in GitHub.
7. Create a Tavily account on its free Researcher plan and store the API key as Worker Secret `TAVILY_API_KEY` using `wrangler secret put TAVILY_API_KEY`. Do not commit it or paste it into chat. Keep pay-as-you-go disabled if you intend to stay on the free plan.
8. Add the public Turnstile site key to `TURNSTILE_SITE_KEY` in `assets/mitra-ai.js`. A site key is public; the secret is not.
9. Deploy and test `/health`, then test a normal study question, a current-news question, abusive text and a missing/invalid Turnstile token.
10. Set the exact Worker `/chat` URL in `MITRA_API_ENDPOINT` in `assets/mitra-ai.js`. Test the branch before merging.

Cloudflare's native per-IP limiter is approximate and per Cloudflare location. Students on one shared Wi-Fi connection share an allowance; the configured limit is 120 per minute to reduce accidental blocking. See Cloudflare's Rate Limiting documentation.
## HTTP security headers

GitHub Pages supports HTTPS but ignores a repository `_headers` file. The prepared `_headers` file becomes active only if the site is served through a platform such as Cloudflare Pages that supports custom response headers. The homepage meta CSP is browser-level protection for the current GitHub Pages host; meta CSP cannot provide every HTTP-only header (for example, frame-ancestors).

Do not change hosting or DNS without preserving the official current address. A custom domain makes a Cloudflare Pages migration more straightforward but is optional and requires domain ownership/configuration.

## Search visibility — owner action required

1. Open Google Search Console: https://search.google.com/search-console
2. Add URL-prefix property `https://e-cat007.github.io/2025ECAT/`.
3. Verify ownership using the HTML meta tag method. Add the exact verification token Search Console provides; do not invent one.
4. Submit `https://e-cat007.github.io/2025ECAT/sitemap.xml` directly in Search Console.
5. Use URL Inspection and request indexing for the homepage, About ECAT, Boards & Classes and ECAT Centres pages.
6. Add the same property to Bing Webmaster Tools: https://www.bing.com/webmasters/. Import from verified Search Console if offered, then submit the sitemap.
7. Keep the Google Business Profile accurate: exact organisation name, centre details, current phone numbers, hours, photos and genuine reviews. Do not buy reviews or offer incentives.
8. Check indexing and search terms monthly. Search engines do not guarantee indexing, ranking or a first-page position.

**Important GitHub Pages detail:** This is a project site under `/2025ECAT/`. Google reads `robots.txt` only from the host root (`https://e-cat007.github.io/robots.txt`), not from `/2025ECAT/robots.txt`. The project-folder `robots.txt` is retained as an auxiliary file, but do not rely on it for Google crawler rules. To publish an effective host-level robots file without replacing this site, the account owner would need to create the separate user-site repository `E-CAT007.github.io` and publish the root `robots.txt` there, with the sitemap URL pointing to `/2025ECAT/sitemap.xml`. That repository does not currently exist.
## Free stack planned

- GitHub Pages: current static hosting.
- GitHub Actions: site checks, CodeQL and Dependabot automation.
- Cloudflare Workers AI: Google Gemma 4 with a limited free daily allowance.
- Cloudflare rate limiting and Turnstile: request-abuse controls.
- Tavily: free monthly web-search credit plan intended for customer-facing use.
- Google Search Console and Bing Webmaster Tools: free search monitoring and sitemap submission.

Free quotas and provider terms can change. The site must handle quota exhaustion safely and must not promise unlimited free AI.

## Current verified status — 29 December 2026

### Completed in `main`
- GitHub Pages now stages and deploys only an explicit allowlist of public website pages and assets.
- The Pages artifact excludes Worker source, repository setup/security notes, CI scripts, the copyright notice and other non-site files.
- The obsolete `a.html` and `B.html` login-demo pages have been removed from the current branch. Their old contents may still exist in earlier public Git history; this change does not rewrite repository history.
- The website language switcher now builds its translated hero title with safe DOM text nodes instead of assigning translated strings to `innerHTML`.
- CI verifies the allowlisted Pages staging directory and JavaScript syntax.
- CodeQL and website quality/security workflows passed on the merged commit.
- GitHub Actions are updated to checkout v7, configure-pages v6, upload-pages-artifact v5 and deploy-pages v5.
- Dependabot weekly updates for GitHub Actions are configured.

### Still requires the repository owner's action
- Enable account passkey or two-factor authentication and store recovery codes safely.
- Protect `main` with a ruleset: require pull requests, require the website-quality and CodeQL checks, and block force pushes and branch deletion. As of this review, GitHub reports `main` as unprotected.
- In Settings → Security & analysis, verify/enable Dependabot alerts, secret-scanning alerts and push protection. The Dependabot update configuration is present, but these separate security-alert settings were not accessible for verification from the connected GitHub integration.
- Review collaborators, OAuth/GitHub Apps, SSH keys and personal access tokens.
- Mitra's AI API is not yet live: the website's `MITRA_API_ENDPOINT` and `TURNSTILE_SITE_KEY` remain blank. Deploy/configure the Worker and Turnstile secrets before attempting live API security tests.
- GitHub Pages does not apply this repository's `_headers` file as HTTP response headers. Use a host/CDN that supports response headers if those protections are required.
- Complete authorised live browser/device testing and an independent penetration test before describing ECAT as fully security-audited.

### Important copy-protection limitation
The source repository remains public. GitHub Pages serves a static website, so the HTML, CSS, JavaScript and media needed by a visitor's browser can be viewed or saved. A copyright notice and an allowlisted build reduce accidental exposure and clarify ownership, but cannot technically prevent copying. Keeping the repository private may require a GitHub plan that supports private-repository Pages; even then, the public browser-delivered frontend remains inspectable. Keep genuinely sensitive business logic and provider secrets on a private server, never in browser code or the public repository.

No AI provider secret was found in the reviewed current source files. This source review is not a guarantee that no secret exists in old Git history, other branches, external services or unreviewed files.
