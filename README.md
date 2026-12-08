# jonathantheofilas.github.io

Personal portfolio, built as a pixel card table. Every project is a card in a
fanned hand: click it, drag it onto the table or press Enter to play it, drag
cards to reorder them, sort the hand by rank or suit, or click the pile to
shuffle. The page opens with a shuffle, deals the hand, and turns cards face up
as you scroll.

The design system is written up in [DESIGN.md](DESIGN.md).

```bash
npm i
npm run dev        # local dev at http://localhost:5173
npm run build      # typecheck and production build to dist/
npm run preview    # serve the built site
```

Deploys to GitHub Pages from `main` via `.github/workflows/deploy.yml`
(Node 22, `npm ci && npm run build`, publishes `dist/`).

## Adding a project

Append one object to [`src/content/projects.ts`](src/content/projects.ts):

```ts
{
  id: "my-new-thing",                    // unique slug
  name: "My new thing",                  // detail panel heading
  short: "New thing",                    // printed on the hand card, under 10 letters
  blurb: "One or two plain sentences.",  // detail panel body
  tags: ["Rust", "WASM"],
  suit: "systems",                       // "systems" | "cloud" | "data" | "reality"
  rank: "7",                             // "A" | "K" | "Q" | "J" | "10" ... "2"
  repo: "https://github.com/you/thing",  // optional "Read the code" button
  demo: "https://thing.example",         // optional "Open the demo" button
}
```

The card is dealt into the hand automatically, with its fan position, drag,
sort, keyboard support and detail panel. Pick a rank no other card in the same
suit uses. Also add a matching `<li>` to the static fallback in
[`index.html`](index.html), which crawlers and visitors without JavaScript see.

Everything else (hero copy, experience, about, skills, contact links) lives in
[`src/content/site.ts`](src/content/site.ts).

## How it's put together

| Piece | Where |
| --- | --- |
| Hero table: hand, drag, sort, shuffle, play area | `src/components/Table.tsx`, `src/styles/table.css` |
| Card faces and backs, 3D flip | `src/components/Card.tsx`, `src/styles/card.css` |
| Deal and play flights (WAAPI FLIP) | `src/lib/flight.ts` |
| Loading shuffle | `src/components/Loader.tsx`, `src/styles/loader.css` |
| Dithered felt background (WebGL): smoke on blue, swaying velvet on red, ripples on green | `src/lib/feltShader.ts`, mounted by `src/components/Felt.tsx` |
| 404 page (its own Vite entry, same tokens, felt and table colour) | `404.html`, `src/notfound.ts`, `src/styles/notfound.css` |
| Pixel icons and poker chips | `src/components/PixelIcon.tsx`, `src/components/Chip.tsx` |
| Experience, about, skills, contact, footer | `src/sections/Sections.tsx`, `src/styles/sections.css` |
| Motion switch | `src/lib/motion.tsx`, set early by the inline script in `index.html` |
| Scroll reveals | `useReveal` in `src/App.tsx` |
| Design tokens | `src/styles/tokens.css` |
| Table colour (blue, red, green) | `src/components/FeltPicker.tsx`, `src/lib/felt.ts`, `[data-felt]` blocks in `tokens.css` |
| Social preview | `public/og-image.png`, drawn from `public/og-image.svg` (re-render the PNG at 1200x630 after editing the SVG) |

## Accessibility and motion

- The hand is a list of buttons. Arrows and Home/End move focus, Shift+arrow
  moves a card, Enter plays it and Escape sends it back. Dragging always has a
  click and a keyboard equivalent.
- The motion switch in the nav pauses all animation and is remembered between
  visits. With it off, or with `prefers-reduced-motion`, there is no loader or
  deal, cards start face up and the background stops.
- Without JavaScript the static fallback in `index.html` lists every project,
  the work history and the contact links.
