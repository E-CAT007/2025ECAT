# ECAT Mitra AI Study Tutor — one-time setup

This upgrade keeps the existing ECAT website and visual design. It adds a secure AI tutor for WBBSE, WBCHSE, CBSE and CISCE (ICSE/ISC) learners, with web-search sources and Bengali, English and Hindi replies.

## How the free setup works

- **AI model:** Google Gemma 4 26B A4B through Cloudflare Workers AI.
- **Web search:** Jina Search, which returns live web pages and source URLs for the model to use.
- **Hosting:** Cloudflare Worker on the free Workers plan.
- **Private keys:** Jina's API key is stored as a Cloudflare Worker Secret. It is never put in the public website.
- **Daily AI allowance:** Cloudflare currently includes 10,000 Neurons per day at no charge on Workers Free. Requests may stop when the daily allowance is exhausted.
- **Search allowance:** Jina currently offers a free API key with 10 million tokens. Search requests consume tokens; this is a free tier, not an unlimited guarantee.

Free quotas, provider availability and terms can change. Check the providers' current dashboards before launching to students.

## Step 1 — Create a free Cloudflare account

1. Open https://dash.cloudflare.com/ and sign in.
2. Go to **Workers & Pages**.
3. Create a Worker named `ecat-mitra-api`.
4. Open its code editor and replace the starter code with `mitra-worker/src/index.js` from this repository.
5. In Worker settings, add a **Workers AI** binding:
   - Binding type: Workers AI
   - Variable name: `AI`
6. Add a plain-text variable:
   - Name: `ALLOWED_ORIGIN`
   - Value: `https://e-cat007.github.io`
7. Save and deploy the Worker.

The Worker uses model ID `@cf/google/gemma-4-26b-a4b-it`.

## Step 2 — Create a Jina free API key

1. Open https://jina.ai/api-key/ and create a free key.
2. Copy the key once.
3. In Cloudflare, open the `ecat-mitra-api` Worker → **Settings → Variables and Secrets**.
4. Add a **Secret** (not a plain-text variable):
   - Name: `JINA_API_KEY`
   - Value: paste your Jina key
5. Save and deploy again.

Do not paste the Jina key into GitHub, HTML, JavaScript, screenshots or this chat.

## Step 3 — Check the Worker

Replace `YOUR-WORKER-SUBDOMAIN` with the `workers.dev` address Cloudflare gives you.

Open:
- `https://YOUR-WORKER-SUBDOMAIN.workers.dev/health`

It should return:
`{"ok":true,"service":"ECAT Mitra"}`

The chat endpoint is:
`https://YOUR-WORKER-SUBDOMAIN.workers.dev/chat`

## Step 4 — Connect the website

1. Open `assets/mitra-ai.js` in the repository.
2. Find:
   `const MITRA_API_ENDPOINT = "";`
3. Replace the empty value with the exact Worker `/chat` URL, for example:
   `const MITRA_API_ENDPOINT = "https://ecat-mitra-api.YOUR-SUBDOMAIN.workers.dev/chat";`
4. Commit the file to the `mitra-ai-study-tutor` branch.
5. Test the branch first. When satisfied, merge it into `main`; GitHub Pages will deploy the live website.

The old ECAT Quick Help FAQ stays available until the Worker endpoint is configured. Once the endpoint is set, new chat questions and quick-question chips use the AI tutor.

## What Mitra is instructed to do

- Welcome students and teach patiently.
- Adapt explanations to selected board, class and subject.
- Explain concepts, work through Maths/Science steps, help with grammar, exam answers, projects, homework and study plans.
- Search the web and show clickable sources where search results are available.
- Prefer official board and government sources for syllabus, notices, dates, results and current information.
- Never invent fee amounts. Fees are discussed only after counselling.
- Explain that students with genuine financial need, including students from poor or financially weaker backgrounds, may receive free support after counselling/assessment. This is not an automatic promise for every student.
- Describe ECAT's student-first, not-for-profit mission and its aim to be the best local coaching and guidance destination in Danrpur and Puinan.
- Give a firm official warning to abusive users and refuse to engage with abusive messages.
- Never ask students to share passwords, identity numbers or private personal details.

## Safety and operating notes

- The Worker has basic per-IP rate limiting in memory. Before sharing the endpoint widely, add a Cloudflare dashboard **Rate Limiting** rule to `/chat`; in-memory limits alone are not account-wide abuse control.
- Conversations are not stored in a database by this Worker. Provider requests are still processed by Cloudflare Workers AI and Jina Search. Do not invite students to enter sensitive personal information.
- Jina Search is a general web search service, not Google Search. Google’s Custom Search JSON API is closed to new customers and scheduled for discontinuation on 1 January 2027. Students still get a direct **Search this topic on Google** link with each AI response.
- The assistant is educational support, not a replacement for the student's school teacher or official board notifications.
- If a source is not available or search fails, Mitra must say so rather than inventing citations.

## Provider references

- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Google Gemma 4 model on Workers AI: https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/
- Jina Search Reader: https://jina.ai/en-US/reader/
- Google Custom Search JSON API status: https://developers.google.com/custom-search/v1/overview
