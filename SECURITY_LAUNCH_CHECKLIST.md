# ECAT — Security, Mitra & Search Launch Checklist

A public website cannot be made literally hacker-proof. This checklist records the controls already in place and the remaining owner-only actions.

## GitHub account and repository — owner action required

1. Enable a passkey or two-factor authentication for the GitHub account. Save recovery codes offline.
2. Review authorised OAuth Apps, GitHub Apps, SSH keys, personal access tokens and collaborators. Remove unused access.
3. Protect main with a ruleset:
   - Require a pull request before merging.
   - Require the ECAT Website Quality & Security Checks status.
   - Require CodeQL status after a successful run is recorded.
   - Block force pushes and branch deletion.
   - Keep bypass permissions minimal.
4. Enable Dependabot alerts, security updates, dependency graph, secret scanning and push protection where offered.
5. Enable private vulnerability reporting if available.
6. Never commit API keys, passwords, student records or service tokens.

The connected GitHub integration can read the public repository and selected settings, but cannot enable every owner-level switch. Confirm these items in GitHub's website.

## Cloudflare Worker — owner action required

The Worker code, tests and deployment workflow are prepared. The public site's Mitra AI connection remains disabled until the owner provides Cloudflare and Turnstile configuration through GitHub's encrypted Actions settings.

Follow MITRA_SETUP.md to:

- Reuse the existing Turnstile widget for e-cat007.github.io; the public site key is already in assets/mitra-ai.js.
- Rotate the private Turnstile secret because it was exposed in chat, then add the replacement along with the scoped Cloudflare API token, Cloudflare Account ID and Tavily API key as GitHub Actions repository Secrets.
- No public-site-key repository Variable is required; the workflow can use the checked-in public key.
- Run Actions → Deploy ECAT Mitra Worker → Run workflow on main.

The workflow deploys the Worker, uploads provider keys as Cloudflare Worker Secrets, reads the actual Worker URL from the successful deployment, then updates the website endpoint and exact CSP origin. It does not guess a workers.dev subdomain and does not open a wildcard origin.

## HTTP security headers

GitHub Pages supports HTTPS but ignores a repository _headers file. The homepage meta CSP is browser-level protection for the current GitHub Pages host; meta CSP cannot provide every HTTP-only header (for example, frame-ancestors).

Do not change hosting or DNS without preserving the official current address. A custom domain or CDN migration is optional and requires domain ownership/configuration.

## Search visibility — owner action required

1. Open Google Search Console: https://search.google.com/search-console
2. Verify URL-prefix property https://e-cat007.github.io/2025ECAT/.
3. Submit https://e-cat007.github.io/2025ECAT/sitemap.xml.
4. Use URL Inspection for the homepage, About ECAT, Boards & Classes and ECAT Centres pages.
5. Add the property to Bing Webmaster Tools: https://www.bing.com/webmasters/ and submit the sitemap.
6. Keep the Google Business Profile accurate. Use genuine reviews only.
7. Search engines do not guarantee indexing, ranking or a first-page position.

**GitHub Pages detail:** This is a project site under /2025ECAT/. Google reads robots.txt from the host root (https://e-cat007.github.io/robots.txt), not from the project folder. The current project-folder robots file is auxiliary.

## Current verified status — 30 December 2026

### Completed in main
- GitHub Pages deploys an explicit allowlist of public website pages and assets.
- The Pages artifact excludes Worker source, repository setup/security notes, CI scripts and other non-site files.
- Mitra's Worker source has bounded request bodies, allow-listed context fields, unverified quoted history, personal-data filtering, Turnstile checks, exact-origin CORS, request rate limiting and GET-only health handling.
- Automated Worker request-security tests are included in CI.
- Website checks cover social metadata, security.txt expiry, form handling, public asset staging and responsive browser flows.
- CodeQL and website quality/security checks passed on the latest verified release.
- The current site uses a WebP advertisement source; CI generates an additional 960×640 JPEG social-preview asset for older link-preview clients.

### Still requires the repository owner's action
- Protect main with a ruleset and enable account-level 2FA/passkeys.
- Review and enable the GitHub security-alert settings described above.
- Add the Cloudflare and Turnstile values to GitHub Actions settings, then run the Mitra deployment workflow.
- Complete live device testing after Mitra is connected.
- Arrange an independent penetration test before describing ECAT as fully security-audited.

## Important copy-protection limitation

The source repository remains public. GitHub Pages serves static HTML, CSS, JavaScript and media to visitors; those browser-delivered resources can be viewed or saved. Copyright notices and an allowlisted build clarify ownership and reduce accidental publication, but cannot technically prevent copying. Keep provider secrets and genuinely sensitive business logic off the public website.

No provider secret is intentionally stored in website source. This source review cannot guarantee that no credential exists in old Git history, other branches, external services or unreviewed systems.
