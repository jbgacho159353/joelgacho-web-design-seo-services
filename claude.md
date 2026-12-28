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
js/tanya.js             "Chat with Tanya" button + Voiceflow connection
netlify.toml            Redirects (old /services pages), headers, CSP
sitemap.xml, llms.txt   Update when pages or prices change
```

## Rules

- Keep colors, fonts, logo and the dark/light toggle. Use the CSS variables on `:root`, never raw colors.
- Never invent testimonials, results, statistics or guarantees.
- Ask Joel before pushing or deploying.

## Common edits

- **Connect Tanya (Voiceflow):** paste the project ID into `PROJECT_ID` at the top of `js/tanya.js`,
  then raise `tanya.js?v=N` in every page. Until then the button shows a "not online" panel.
- **Prices:** search `$500` (chatbot only), `$1,000` (website + chatbot, up to 5 pages) and `$300` (monthly, both), plus the add-on prices in `.addons`, in `index.html` (pricing cards, FAQ and the JSON-LD in `<head>`),
  the demo answers in `#demo`, `blog/ai-chatbot-cost-small-business.html` (also its $1,400 and $1,900 totals),
  `llms.txt` and the Voiceflow knowledge base. Keep them all the same.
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

The contact form posts to Web3Forms. Its domain and `*.voiceflow.com` must stay in the CSP in `netlify.toml`.
