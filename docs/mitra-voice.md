# Mitra voice layer

Mitra uses the browser Web Speech API by default. Reply playback is opt-in: the Read replies aloud checkbox starts unchecked. Each bot reply has its own Listen/Stop control. Mixed Bengali, Hindi and Latin-script text is divided into language runs and spoken with the best matching voice available on the device.

## Optional Studio Neural TTS (disabled by default)

The frontend hook is window.MITRA_TTS_URL. It must point to an HTTPS Worker endpoint that accepts a POST body containing a text value and language such as bn-IN, and returns an audio response such as audio/mpeg. Leave it unset to use only the zero-key browser voice. HTTP 429, network errors and invalid audio responses fall back to Web Speech automatically. The Studio hook is used only when a visitor selects one single language; bilingual replies remain on script-aware browser voices.

A future Cloudflare Worker implementation may call Azure AI Speech and cache audio by normalised text and voice using the Azure AI Speech F0 free tier. Store the Azure credential only as a Worker secret, for example:

    wrangler secret put AZURE_SPEECH_KEY

The Worker can use the configured region and voice names bn-IN-TanishaaNeural, en-IN-NeerjaNeural, and hi-IN-SwaraNeural. The region may be a non-secret Worker variable such as AZURE_SPEECH_REGION. Do not add the Azure key, bearer tokens, or any provider credential to HTML, JavaScript, GitHub Pages assets, or this repository. Configure CORS and the route on the Worker side, then set only the public HTTPS endpoint URL in the frontend. This repository does not enable or deploy that future endpoint.
