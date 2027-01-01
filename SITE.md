# Profile website

Use Node 24 (24.15 or newer) and `npm ci`. Start Nuxt with `npm run dev`.

`npm run generate && npm test` builds and verifies the static site. Publish the **contents of `dist/`**, not the source checkout, at the root of profile.weepingdogel.vip. Preserve the `_nuxt/` directory and serve directory indexes for `/tools/` and `/donate/`.

- `app/data/profile.json` — biography, links, repositories, skills, devices and GitHub cards.
- `app/pages/index.vue` — homepage and scoped, reduced-motion-aware GSAP animation.
- `app/pages/tools.vue` and `app/utils/toolkit.js` — tool panels and browser-only logic. Exchange rates are fetched only when Currency opens.
- `/tools/?tool=currency` — Frankfurter and CoinGecko daily observations are matched by UTC date. Data is cached in memory for ten minutes. These are reference rates, not trading quotes.
- `/tools/?tool=text` — input and keys stay in the browser. The classical ciphers are educational, not suitable for sensitive data. Only the selected tool is placed in the URL.
- `public/skills/` — local SVG logos from [Devicon 2.18.0](https://github.com/devicons/devicon/tree/v2.18.0), with the original license. File names use lowercase alphanumerics from the skill name.
- `public/avatar.webp` — optimized snapshot of the Gravatar in the Open Graph metadata.
- `public/donate/weixin.jpg` — original WeChat Pay code, served unchanged.

GitHub cards, stars and the visit counter are live third-party images; statistics may be unavailable when providers are offline. The profile README, `assets/` and `PictureBay/` are separate from the Nuxt site.
