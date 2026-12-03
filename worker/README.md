# Vault Buddy secure AI worker

This Worker keeps the Gemini API key on the server. Never put the key in React code, a `VITE_*` variable, GitHub Pages, or a committed file.

## Current safeguards

- Only the configured GitHub Pages origin is allowed by CORS.
- Only POST JSON requests are accepted.
- Message length is capped at 4,000 characters.
- Per-IP Durable Object limit: 10 requests per minute.
- Output length is capped at 800 tokens.
- Provider errors and response bodies are not forwarded to the browser.
- No prompts are written to Worker logs or persistent storage.
- The browser sends only the text the user types; PDFs and IndexedDB files are never attached automatically.

## Deploy (requires the owner's Cloudflare account)

1. Install Wrangler on a trusted computer and authenticate to the Cloudflare account.
2. From this folder, set the provider key as a Worker secret:
   `wrangler secret put GEMINI_API_KEY`
3. Deploy:
   `wrangler deploy`
4. Copy the resulting Worker HTTPS URL.
5. Add a GitHub Actions repository variable named `VITE_BUDDY_API_URL` with that URL, then update the Pages build workflow to expose it at build time. Do not create a GitHub secret with a `VITE_` name: Vite variables are public in the built site.
6. Rebuild and redeploy the frontend.

The Worker model and allowed origin are configured in `wrangler.toml`. Review provider terms and the free-tier data-use policy before sending personal messages. Google's Gemini API free tier currently states that submitted content may be used to improve its products. Do not send passwords, private documents, sensitive personal details, or other people's information.

## Local test

Set `ALLOWED_ORIGINS` to include `http://localhost:5173` only in a local development deployment. Do not loosen production CORS to `*`.

## Important

The Worker code is a deployable scaffold, not a live backend. The GitHub Pages site cannot run this Worker itself. The Worker must be deployed to an account, and its secret must be configured before AI responses will work.
