# Lumina Dental Studio — website demo

A self-contained, production-quality marketing site for a **fictional** dental
practice, built to demo to a customer. No build step, no dependencies, no
framework — open `index.html` and it runs.

```
dental-demo/
├── index.html
└── assets/
    ├── css/styles.css     # design tokens, layout, all animation
    ├── js/main.js         # scroll reveals, carousel, form, nav, counters
    ├── js/three-d.js      # pointer-driven 3D tilt, depth parallax, magnetics
    └── img/               # photography
```

## Running it

Open `index.html` directly, or serve the folder:

```sh
cd dental-demo && python3 -m http.server 8000
```

## What's in it

**Sections** — hero, insurance marquee, six treatment cards, animated stat
counters, a "why us" split with real photography, a draggable before/after
smile slider, team grid, testimonial carousel, membership pricing with a
monthly/yearly toggle, FAQ accordion, booking form, and footer.

**Motion**
- Staggered scroll reveals via `IntersectionObserver` (one observer, unobserved
  after firing).
- Word-by-word hero headline reveal, built by splitting the text at runtime so
  the markup stays clean and readable without JS.
- Real 3D: the hero is a `preserve-3d` stage — the card and floating chips sit
  at different `translateZ` depths, so leaning the stage toward the cursor
  parallaxes them against each other. Service and pricing cards tilt with a
  specular glare that tracks the pointer.
- Everything eases on a **single shared `requestAnimationFrame` loop** with
  lerped values, so motion settles smoothly instead of snapping, and the loop
  parks itself when nothing is moving.
- Counters, marquee, parallax blobs, magnetic CTAs, progress bar, scroll spy.

**Accessibility**
- Full `prefers-reduced-motion` path — all animation is neutralised, not merely
  shortened.
- Keyboard-operable before/after slider (`←`/`→`/`Home`/`End`), skip link,
  focus-visible rings, labelled controls, `aria-*` on the carousel and slider.
- 3D tilt is gated behind `(hover: hover) and (pointer: fine)`, so touch
  devices never get pointer effects.

**Performance** — no libraries; images are cropped and re-encoded to WebP
(~130 KB total) with explicit `width`/`height` to avoid layout shift;
below-the-fold images are lazy-loaded; scroll handlers are rAF-throttled.

## Swapping in the customer's content

| What | Where |
|---|---|
| Brand colours | `:root` tokens at the top of `styles.css` (`--brand`, `--accent`, `--sand`, …) |
| Practice name, copy, prices | `index.html` — plain semantic markup |
| Photography | replace files in `assets/img/`, keep the aspect ratios |
| Fonts | the Google Fonts `<link>` in `<head>` + `--font-display` / `--font-body` |

## Notes before showing a client

- **Everything here is fictional.** "Lumina Dental Studio", the address,
  the `(555)` phone number, the `.example` email, the staff, reviews and prices
  are invented placeholders. Replace them all before any real deployment.
- **Photography is AI-generated** placeholder imagery, not real patients or
  staff. Swap in the practice's own photography — for the before/after slider,
  real clinical photographs are what sell it.
- The team grid uses monogram tiles rather than photos, so it stays visually
  consistent until the practice supplies headshots.
- The booking form is a front-end demo: it validates and shows a success state
  but **sends nothing anywhere**. Wire it to a real endpoint before launch.
- Prices are illustrative and labelled as such on the page.
