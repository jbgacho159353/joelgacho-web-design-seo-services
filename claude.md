# Claude Code — JG DigitalHub Website
Joel B. Gacho · jgdigitalhub.com
One service: custom AI chatbots. Plain HTML, CSS and vanilla JS on Netlify.

## Structure

```
index.html              One-page homepage (all sections)
blog.html, blog/*.html  Blog index and posts
css/style.css           Edit this one. Pages load style.min.css
js/main.js              Theme, menu, scroll reveal, FAQ, contact form
demo/*.html             Sample websites for Our Projects (made-up businesses, noindex)
css/demo.css, js/demo-chat.js  Styles and chat for demo/ only
js/offer.js             Launch offer: on/off, slots left, discount
js/tanya.js             Tanya, the Voiceflow chatbot, with Calendly booking (every page except demo/)
netlify.toml            Redirects (old /services pages), headers, CSP
sitemap.xml, llms.txt   Update when pages or prices change
```

## Rules

- Keep colors, fonts, logo and the dark/light toggle. Use the CSS variables on `:root`, never raw colors.
- Never invent testimonials, results, statistics or guarantees.
- Ask Joel before pushing or deploying.

## Common edits

- **Tanya (Voiceflow):** the Voiceflow project ID and the Calendly extension are in `js/tanya.js`. Raise `tanya.js?v=N` in every page after edits.
  Voiceflow shows its own chat button. `data-open-chat` on any element also opens the chat.
- **Prices (Philippine pesos):** setup ₱15,000 / ₱18,000 / ₱25,000, monthly ₱4,500 / ₱4,500 / ₱5,000, plus the add-ons in `.addons`. Change them in `index.html` (cards and their `data-setup`, example chat, FAQ, description tags and JSON-LD),
  `blog/ai-chatbot-cost-small-business.html` (also its 3-month totals), `llms.txt` and the Voiceflow knowledge base. Keep them all the same.
- **Launch offer:** on/off, slots left and discount are at the top of `js/offer.js`. Raise `offer.js?v=N` in `index.html` after edits. Description tags and JSON-LD keep the regular prices.
- **FAQ:** change the visible answer and the matching `FAQPage` JSON-LD entry together.
- **Results section:** exists in `index.html` with `hidden`. Remove `hidden` once there are real results.
- **CSS:** edit `css/style.css`, run `npm run build:css`, raise `style.min.css?v=N` in every page.
- **JS:** raise `main.js?v=N` in every page (JS and CSS are cached for a year).

- **Our Projects (sample websites):** chat answers are in the script at the bottom of each `demo/*.html` (format explained in `js/demo-chat.js`).
  Keep the "sample website" bar. Raise `demo.css?v=N` and `demo-chat.js?v=N` in the three demo pages after edits.
  If a demo's look changes, retake its `assets/demo-*.webp` picture (1200x800, plus a 640 version).
- **Background video:** `assets/hero-chat-at-night.mp4` plus its `.webp` picture, in `#hero`. Phones show only the picture. Section pictures use `.section__bg`.

## Homepage sections

`#hero`, comparison, `#features`, `#platforms`, `#industries`, `#how-it-works`, `#projects`, results (hidden),
`#pricing`, `#demo`, `#faq`, `#about`, `#blog`, `#contact`.

The contact form posts to Web3Forms. Its domain, `*.voiceflow.com` and the two Calendly addresses must stay in the CSP in `netlify.toml`.
