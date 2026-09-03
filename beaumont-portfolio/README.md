# The Beaumont Portfolio — website

A one-page marketing site for The Beaumont Portfolio: social media management,
video production and website builds.

Plain HTML, CSS and JavaScript. No build step, no framework, no dependencies —
open `index.html` in a browser and it works.

```
beaumont-portfolio/
├── index.html      all the copy and structure
├── styles.css      the whole design
├── script.js       scroll effects + the enquiry form
└── assets/img/     placeholder artwork (SVG)
```

## Run it locally

Double-click `index.html`, or serve the folder if you'd rather:

```bash
cd beaumont-portfolio
python3 -m http.server 8000     # then open http://localhost:8000
```

## Where enquiries go

Everything points at **thebeaumontportfolio@gmail.com**.

Out of the box the quote form opens the visitor's email app with every field
already filled in — they just press send. That works everywhere with zero setup,
but it does rely on the visitor having an email app configured.

**To have enquiries arrive in the inbox directly instead**, sign up for a free
form-forwarding service and paste the endpoint into the top of `script.js`:

```js
var CONFIG = {
  EMAIL: 'thebeaumontportfolio@gmail.com',
  ENDPOINT: 'https://formspree.io/f/xxxxxxxx'   // ← paste it here
};
```

Either of these works with the form as written:

| Service | Endpoint to paste |
| --- | --- |
| [Formspree](https://formspree.io) | `https://formspree.io/f/xxxxxxxx` |
| [FormSubmit](https://formsubmit.co) | `https://formsubmit.co/ajax/thebeaumontportfolio@gmail.com` |

With an endpoint set, the visitor never leaves the page — they get a thank-you
message, and if the request fails they're shown the email address as a fallback.
The form also carries a hidden honeypot field to soak up spam bots.

To change the address the site uses, edit `CONFIG.EMAIL` in `script.js` **and**
the `mailto:` links in `index.html` (there are four).

## Swapping in real images

`assets/img/*.svg` are abstract placeholders. Replace them with real photos or
video stills — keep the same filenames and everything keeps working, or point the
`src` attributes at new files. `.jpg` and `.webp` are both fine.

| File | Used for | Good size |
| --- | --- | --- |
| `banner-wide.svg` | hero background + mid-page band | 2000 × 1300, landscape |
| `hero-frame.svg` | the floating frame in the hero | 1600 × 1100, landscape |
| `studio-tall.svg` | the tall image in the intro | 1000 × 1400, portrait |
| `work-social.svg` | work card 1 | portrait |
| `work-video.svg` | work card 2 | landscape |
| `work-web.svg` | work card 3 | landscape |
| `work-brand.svg` | intro inset + work card 4 | square |

Images used for parallax are scaled slightly larger than their frame so they have
room to move — that's the `data-scale` attribute, don't remove it.

### Before you launch

The **Work** section uses placeholder artwork and describes projects by sector
rather than by name. Swap in real work and real client names once you have
permission to use them. Nothing on the site currently claims a client,
a testimonial or a statistic, so there's nothing to walk back — but do read
through the **promises** section (no lock-in, one point of contact, you own
everything, straight answers) and the "reply within one working day" line in the
quote section, and make sure you're happy committing to all of them.

## Publishing it

Any static host will do — it's just three files and a folder.

- **GitHub Pages** — push, then Settings → Pages → deploy from branch, folder `/beaumont-portfolio`
- **Netlify / Vercel / Cloudflare Pages** — drag the folder in, or connect the repo
- **Any web host** — upload the folder contents to `public_html`

## How the scroll effects work

All in `script.js`, all vanilla:

- **Parallax** — anything with `data-parallax data-speed="0.1"` drifts as it crosses
  the screen. Add `data-scale="1.18"` for images so they over-fill their frame and
  never show an edge. Positive speeds drift down, negative drift up.
- **Pinned services** — the services section sticks to the screen while the three
  cards slide sideways, driven by scroll position. Turns into a normal vertical
  stack below 820px.
- **Reveals** — `data-reveal` fades an element up when it enters the viewport;
  `data-delay="2"` staggers it.
- **Marquee** — the ribbon drifts on its own and speeds up and skews with the
  scroll, then parks itself when it's off-screen.
- **Headline** — the hero title is split into words that rise in on load.

Everything above is switched off automatically for visitors who have
`prefers-reduced-motion` turned on, and the site is fully usable with JavaScript
disabled apart from the form (which then needs the email address in the footer).
