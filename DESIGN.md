---
version: 1
name: Midnight Deck
description: A pixel card table at night. Every project is a playing card you can play, drag, sort and shuffle. Navy felt, cream card stock, one brass action colour and a four-colour deck.
colors:
  felt: "oklch(25% 0.058 262)"        # ~#12213d, page ground
  felt-2: "oklch(29.5% 0.064 262)"    # ~#1a2c4c, raised felt, panels
  felt-3: "oklch(34% 0.07 262)"       # ~#23375c, hover felt
  felt-deep: "oklch(19% 0.048 264)"   # ~#091329, dither shadows, footer
  felt-line: "oklch(42% 0.075 262)"   # ~#364d76, rules and slot outline
  shadow: "oklch(13% 0.04 264)"       # ~#020617, hard drop shadows
  ink: "oklch(95.5% 0.022 90)"        # ~#f6f0e0, text on felt
  ink-2: "oklch(87% 0.03 90)"         # ~#dcd4be, secondary text on felt
  muted: "oklch(78% 0.04 255)"        # ~#a7b9d1, hints and captions
  card: "oklch(95% 0.03 90)"          # ~#f6eed8, card stock
  card-2: "oklch(89.5% 0.038 88)"     # ~#e7dcc1, card stock shade
  card-ink: "oklch(24% 0.05 262)"     # ~#121f37, text on cards
  card-muted: "oklch(44% 0.045 262)"  # ~#45536c, tag outlines on cards
  back-a: "oklch(33% 0.08 262)"       # ~#1e345e, card back checker
  back-b: "oklch(28% 0.07 262)"       # ~#15284b, card back checker
  gold: "oklch(84% 0.15 84)"          # ~#f8c143, the one primary action
  gold-2: "oklch(89% 0.13 90)"        # ~#fcd76f, gold hover
  gold-deep: "oklch(62% 0.13 68)"     # ~#b97515, gold bevel, card rules
  gold-ink: "oklch(22% 0.05 262)"     # ~#0d1a32, text on gold
  suit-systems: "oklch(33% 0.075 262)" # ~#1f345c
  suit-cloud: "oklch(51% 0.16 248)"    # ~#0069bc
  suit-data: "oklch(57% 0.15 60)"      # ~#b55d00
  suit-reality: "oklch(54% 0.2 25)"    # ~#c9222b
  focus: "oklch(91% 0.17 102)"         # ~#f8e445, focus ring
typography:
  family: "Pixelify Sans, ui-monospace, monospace"
  weights: [400, 700]
  scale:
    small: "0.9375rem"
    body: "1.125rem"
    lead: "clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem)"
    title: "clamp(1.5rem, 1.3rem + 0.8vw, 2rem)"
    section: "clamp(2.5rem, 1.6rem + 3.4vw, 4.25rem)"
    display: "clamp(2.75rem, 1.2rem + 5vw, 5.75rem)"
rounded:
  art-pixel: "4px"
  corners: "two stepped notches of one art pixel (clip-path --corners)"
  corners-1: "one stepped notch (clip-path --corners-1)"
  radius: "none; nothing on the site uses border-radius"
spacing:
  3xs: "4px"
  2xs: "8px"
  xs: "12px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
  2xl: "64px"
  3xl: "96px"
  4xl: "136px"
  gutter: "clamp(16px, 4vw, 48px)"
  container: "1320px"
components:
  card: "5:7 cream stock, navy 4px edge, stepped corners, rank and suit pip top-left and bottom-right"
  card-back: "navy checker in back-a and back-b with a gold JT monogram"
  button-primary: "gold, 48px tall, 4px pixel edge drawn with box-shadow, 8px hard drop"
  button-ghost: "felt fill, ink text, same pixel edge in ink"
  chip: "procedural 16x16 poker chip in one suit tone"
  tag: "small text with a 2px pixel outline"
  loader: "riffle shuffle of ten card backs, role=status, skippable"
---

# Midnight Deck

## Overview

The site is a card table. The hero is the table itself: the name and the hire action on the left, a play area on the right, and a fanned hand of seven project cards across the foot. Playing a card (click, drag, or Enter) flies it to the slot and opens its detail beside it. The pile shuffles the hand. Sort chips order it by rank or by suit.

The mood is a late-night card room drawn in pixels: dark, warm, a little juicy in motion, and always readable. It takes the idea of a card game and leaves the look of any particular one alone. There are no CRT scanlines, no wobbling text and no casino red.

Everything below the hero keeps the same table language. Experience is seven work cards that turn face up as you scroll: on desktop the row slides across the table, on phones it is a swipeable row. About ends with the four suit aces. Skills are poker chips. Contact is a calling card.

## Colors

Colour comes from four groups, all in OKLCH so the steps stay even.

- **Felt** is the ground: five navy steps from `felt-deep` to `felt-line`. The WebGL background dithers between the four darkest with a 4x4 Bayer matrix, at quarter resolution and 15fps. Each table colour moves its own way: blue is smoke drifting across the table, red is velvet folds swaying like a curtain, green is ripples spreading across the cloth from three wandering points. With motion off each shows one still frame. The 404 page uses the same shader and follows the saved colour.
- **Table colour.** Visitors can switch the felt between blue (the default), red (hue 20) and green (hue 158) from the colour wheel in the nav. Each is a `[data-felt]` block in `tokens.css` that sets the felt steps, `shadow`, `muted`, the card backs and a bright `felt-swatch` for the wheel, at the same lightness steps as blue so every contrast pair holds. The choice is saved in localStorage (`jt-felt`) and applied before first paint; the shader re-reads its tones when it changes. Card stock, ink, gold and the suit colours stay the same on every felt.
- **Ink** sits on felt. `ink` for body and headings, `ink-2` for secondary text, `muted` for hints.
- **Card stock** is warm cream (`card`, `card-2`) with navy `card-ink`. Text on a card is always `card-ink`.
- **Brass gold** is the one action colour. It marks the primary button, the played card's name and the card rules. Do not use it for decoration.
- **The deck** has four suit colours: Systems (navy), Cloud (blue), Data (amber), Reality (red). They only appear on pips, suit icons and chips.

`focus` is a bright yellow-green kept apart from gold so a focused gold button still shows its ring.

## Typography

One face: **Pixelify Sans**, 400 and 700, from Google Fonts with a monospace fallback.

- Display (the name in the hero) uses `display`. Pixelify runs wide ("Jonathan" is about 4.9em), so the size is capped by the intro column.
- Section headings use `section`, balanced with `text-wrap: balance`.
- Body is `body` at line-height 1.5.
- No tracked capitals and no eyebrow labels above headings.
- Prose uses curly quotes and apostrophes. No em dashes and no middle dots.

## Layout

- Container max 1320px with a fluid gutter of 16 to 48px.
- Hero grid on desktop: `intro play` on the first row, `hand hand` on the second. On phones it stacks `intro`, `hand`, `play` so the hand is on the first screen; playing a card scrolls the slot into view only when it is off screen.
- Sections are separated by `3xl` to `4xl` of space. Section heads hold a heading and a one-line lede, left aligned.
- Hand card width steps with the viewport: 84px under 520px wide, 104px under 900px, then 112px or 128px depending on height. The fan accounts for its own rotation so the outer cards never spill past the gutters.

## Elevation & Depth

Depth is drawn, not blurred.

- Shadows are hard offsets in `shadow` (no blur radius), usually one or two art pixels down.
- Cards sit in a 3D chain: perspective on the slot button, a flight layer for dealing and playing, a lift layer for hover, a tilt layer that follows the pointer, and the card that flips on Y. While the pointer tilts a card in the hand or on the table (or a hand card has keyboard focus), a polychrome foil shows: stepped bands of six hues blended in `color` mode so the face keeps its lightness and text stays readable, plus a stepped glare under the pointer. Both slide with the tilt. Drop shadows sit 40 to 60px back in depth so a tilted card never dips behind its own shadow.
- The nav sits on `felt-deep` with a pixel rule. The loader covers everything and leaves by dissolving in pixel cells from the centre.

## Shapes

- The art pixel is 4 CSS pixels. Rules, outlines and button edges are multiples of it.
- Nothing is rounded. Corners are stepped with `--corners` (two notches) or `--corners-1` (one notch) as clip-paths.
- Button and tag outlines are drawn with stacked box-shadows so the notched corners read as pixels.
- Icons (gear, cloud, spark, visor, pause, play) are text grids rendered as SVG rects with `crispEdges`.

## Components

**Project card.** Cream stock, rank and pip in two corners, the suit icon in the middle and a short name under it. A visually hidden card name ("Ace of Systems") goes to screen readers. Hover lifts it, the pointer tilts it, focus draws a `focus` ring around it.

**Card back.** Navy checker and a gold JT. Used by the loader, the pile and cards that have not been revealed yet.

**Hand.** A fanned `ul` of buttons. Click or Enter plays a card. Drag it onto the slot to play it, or between cards to reorder. Arrows and Home/End move focus, Shift+arrow moves the card, Escape sends a played card back.

**Play area.** The pile (a button labelled Shuffle), the slot and the detail panel. The detail shows the project name, the card name in gold, the blurb, tags and a link to the code (or a note that it is private).

**Buttons.** Primary is gold with a gold-ink edge. Ghost is felt with an ink edge. Both are 48px tall with `touch-action: manipulation`. Hover lifts by 2px.

**Chips.** 16x16 procedural poker chips in a suit tone. They drop in on scroll.

**Table colour picker.** A 10x10 pixel colour wheel in the nav, one sector per felt, opens a native popover with three dithered felt swatches as radio buttons. Picking applies at once; outside click or Escape closes it. Positioned under the button with CSS anchor positioning where supported, at the container's right edge otherwise.

**Motion switch.** In the nav, "Pause motion" / "Play motion" with a pixel icon. It sets `data-motion` on the root and is remembered in localStorage.

**Loader.** Ten card backs riffle together. It leaves when the font is ready and at least 1.3s has passed, never later than 3.2s, and any key or click skips it. It has `role="status"`.

## Do's and Don'ts

**Do**
- Pull every colour, size and duration from `src/styles/tokens.css`.
- Keep gold for the one action that matters on screen.
- Give every drag a click and a keyboard equivalent.
- Keep text on cards in `card-ink` and text on felt in `ink`.
- Stagger groups by 30 to 50ms. Exits run at about 65% of the enter time.
- Put any hidden starting state for a reveal under `html.js[data-motion="on"]` so the page is complete without JS and with motion off.

**Don't**
- Round corners, blur shadows or add gradients to surfaces. The hover foil is the one exception, and its bands are hard-stepped.
- Add a second typeface.
- Use `transition: all`.
- Add scanlines, screen curvature or shaking text.
- Copy the layout, palette or card art of an existing card game.
- Make dragging the only way to do anything.

## Responsive Behavior

- **Under 480px:** the nav drops the Projects and Experience links; the motion button keeps its icon and hides its label (from 880px down).
- **Phones and tablets (under 1024px):** the hero stacks intro, hand, play. The work cards become one swipeable row with snap points, the next card peeking in at the edge, and each card turns over as it is swiped in. Chips run four to a row.
- **900px and up:** chips run seven to a row; hand cards grow.
- **1024px wide and 760px tall and up, with `animation-timeline: view()` support:** Experience pins for 300vh. The row of seven cards slides left as you scroll, and each card turns face up in turn; the slide finishes as the last card turns, so every card turns in view. Otherwise the cards wrap into rows (four and three on desktop) and each flips once when it enters view.
- **Reduced motion or the motion switch off:** no loader, no deal, no pin. Cards are face up, reveals are already shown and the felt shader is paused. `overflow-x: clip` on html and body keeps the page from scrolling sideways at any width.
