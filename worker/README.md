# Vault Buddy secure AI worker

This Worker keeps the Gemini API key on the server. Never put the key in React code, a `VITE_*` variable, GitHub Pages, or a committed file.

## Current capabilities

- Separate Study and Personal conversation modes.
- English and Hindi response settings.
- Balanced, Expressive, and Calm communication styles.
- Up to 8 recent messages from the active conversation mode are sent as context for multi-turn replies.
- Optional chapter-progress context in Study mode. The user must turn this on; only chapter names and status labels are shared.
- Browser speech input/output is handled locally by the browser; this Worker receives text only.
- The browser sends only text the user chooses to submit, recent context from the active mode, and chapter progress only after explicit opt-in.
- PDFs, uploaded notes, bookmarks, and IndexedDB files are never attached automatically.

## Security and usage safeguards

- Only the configured GitHub Pages origin is allowed by CORS.
- Only POST JSON requests are accepted.
- Message length is capped at 4,000 characters.
- Request body is capped at 16,000 bytes.
- Conversation context is capped at 8 messages, with each context message capped at 1,200 characters.
- Optional chapter progress is capped at 2,500 characters.
- Per-IP Durable Object limit: 10 requests per minute.
- Output length is capped at 800 tokens.
- Provider errors and response bodies are not forwarded to the browser.
- No prompts are written to Worker logs or persistent storage.

## Deploy (requires the owner's Cloudflare account)

1. Install Wrangler on a trusted computer and authenticate to the Cloudflare account.
2. From this folder, set the provider key as a Worker secret:
   `wrangler secret put GEMINI_API_KEY`
3. Deploy:
   `wrangler deploy`
4. Copy the resulting Worker HTTPS URL.
5. Add a GitHub Actions repository variable named `VITE_BUDDY_API_URL` with that URL, then update the Pages build workflow to expose it at build time. Do not create a GitHub secret with a `VITE_` name: Vite variables are public in the built site.
6. Rebuild and redeploy the frontend.

The Worker model and allowed origin are configured in `wrangler.toml`. Review provider terms and the free-tier data-use policy before sending personal messages. Google's Gemini API free tier states that submitted content may be used to improve its products. Avoid passwords, private documents, sensitive personal details, or other people's information.

## Local test

Set `ALLOWED_ORIGINS` to include `http://localhost:5173` only in a local development deployment. Do not loosen production CORS to `*`.

## Important

The Worker code is a deployable scaffold, not a live backend. The GitHub Pages site cannot run this Worker itself. The Worker must be deployed to an account, and its secret must be configured before AI responses will work. No provider key or external account has been configured by this repository change.
