# SHIVANI Passbook — Cloudflare Pages (shgapps.pages.dev)

- `public/` — ऐप (PWA)
- `functions/` + `src/worker.js` — लाइव सिंक API

Cloudflare Pages सेटिंग: Framework preset = None, Build command = खाली, Build output directory = `public`.
फिर Settings → Bindings → D1 database → Variable name `DB` → `shivani-sync` → दोबारा Deploy।
जाँच: https://shgapps.pages.dev/sync-ping पर "db":true दिखना चाहिए।
