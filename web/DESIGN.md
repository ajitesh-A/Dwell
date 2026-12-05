---
name: Dwell Editorial
description: "A freight ledger printed like a fashion quarterly — warm paper, ink, hairlines, one deep-plum accent."
colors:
  paper: "#fbf9f6"
  paper-deep: "#f3efe9"
  ink: "#191612"
  ink-soft: "rgba(25, 22, 18, 0.66)"
  ink-faint: "rgba(25, 22, 18, 0.6)"
  grey-2: "#e4e0d8"
  plum: "#6a2153"
  plum-deep: "#4e1638"
  rule: "rgba(25, 22, 18, 0.16)"
  rule-strong: "rgba(25, 22, 18, 0.34)"
  paper-on-ink: "rgba(251, 249, 246, 0.85)"
  paper-on-ink-muted: "rgba(251, 249, 246, 0.72)"
typography:
  display:
    fontFamily: "Bodoni Moda, Spectral, Georgia, serif"
    fontSize: "clamp(2.9rem, 7.4vw, 7rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Bodoni Moda, Spectral, Georgia, serif"
    fontSize: "clamp(2rem, 4.4vw, 3.6rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Bodoni Moda, Spectral, Georgia, serif"
    fontSize: "clamp(1.65rem, 3.6vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Spectral, Georgia, serif"
    fontSize: "1.02rem"
    fontWeight: 300
    lineHeight: 1.75
  label:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.22em"
  action:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.18em"
  figure:
    fontFamily: "Bodoni Moda, serif"
    fontSize: "clamp(2.4rem, 5vw, 4.2rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "lining-nums tabular-nums"
rounded:
  none: "0px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "64px"
  section: "96px"
  section-lg: "128px"
  section-xl: "144px"
components:
  button-primary:
    backgroundColor: "{colors.plum}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "16px 25.6px"
  button-primary-hover:
    backgroundColor: "{colors.plum-deep}"
    textColor: "{colors.paper}"
  link-inline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 0 2px"
  nav-masthead:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "20px 24px"
  field:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "11.2px 0"
  card-manifest:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "20px"
    width: "336px"
  running-head:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "0 0 16px"
  display-heading:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "0"
  service-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "36px 0"
  figure-ledger:
    backgroundColor: "transparent"
    textColor: "{colors.plum}"
    typography: "{typography.figure}"
    padding: "0"
---

# Design System: Dwell Editorial

## Overview

**Creative North Star: "The Freight Quarterly"**

The editorial home is a freight ledger printed like a fashion quarterly: a warm-paper magazine spread about money that quietly leaks, not a dark SaaS hero. Structure is drawn with hairlines, margins, and running heads; imagery is generated from paper, ink, and one plum line rather than photographed. The page is unhurried and expensive-looking because it withholds — no card grids, no gradients, no second accent, no interface chrome competing with the type.

The material world is print. Bodoni Moda carries display headings and every figure; Spectral carries all prose; Archivo appears only as tracked capitals in margins and labels. Paper `#fbf9f6` is the ground, `#f3efe9` the one tonal band, ink `#191612` the type. Deep plum `#6a2153` is the only chroma, and its rarity is the point. Motion behaves like a printed page being handled: slow light, lines that draw themselves, figures that count while the page holds, a thumbnail that follows the cursor and then retires.

**Scope.** This file documents the editorial world mounted at `/` through `src/app/(editorial)/`. The rest of the product — dashboard, approvals, documents, brokers, facilities, drivers, admin, auth, legal — is a separate incumbent teal/plum app world defined in `globals.css` and `src/app/(app)/`. Editorial tokens, type stacks, and motion do not apply to those surfaces, and app tokens do not leak into `/`.

**Key Characteristics:**
- Paper ground, ink type, hairline rules — no dark mode on this surface.
- One accent: deep plum, reserved for figures, one italic phrase per heading, the primary action, route lines, status labels, the wordmark dot, and the services hover.
- Square corners everywhere; circles belong only to diagram stops and ticker separators.
- Bodoni display / Spectral prose / Archivo caps — three voices, no substitutions.
- Generated imagery only: WebGL light-field, SVG route plate, canvas-drawn service thumbnails.
- Every animated moment has a static, readable reduced-motion equivalent.
- Fixture data, sample voices, and preview-only forms are labeled where they appear.

**Verified state at documentation:** production build green; ESLint 0 errors (one pre-existing warning in `CountUp.tsx`); Vitest 4/4; headless-Chrome smoke 49/49; `impeccable detect` returned `[]`. The finish review disposition was "ship after fixes," and those fixes are in the shipped code: ink-faint contrast, an 11px minimum for the main caps labels, keyboard focus rings on fields, the mobile claim strip in the hero, a de-plummed header action, the corrected `sm` nav breakpoint, a `100svh` pinned ledger, and canvas visibility retirement. The About strip's four 9.6px captions are the remaining exception, recorded under Typography.

## Colors

A warm neutral paper system with a single deep-plum accent; contrast comes from ink weight and tonal paper shifts, never from a second hue.

### Primary
- **Deep Plum** (`#6a2153`, 10.2:1 on paper): the only chromatic token. It marks figures and money, one italic phrase per display heading, the primary action plate, route lines and stops in the SVG plate, status labels, the wordmark's terminal dot, and the services row's hover state. The build adds the last two small uses beyond the brief's list; both stay within the accent's budget.
- **Deep Plum Ink** (`#4e1638`): pressed/hover state of the primary action only. Never a text color, never a panel fill.

### Neutral
- **Paper** (`#fbf9f6`): the page ground and the text color on ink. Never replaced by pure white.
- **Paper Deep** (`#f3efe9`): the single tonal band — pinned ledger, route-plate ground, success panel, generated plate paper. It separates by temperature, not by shadow.
- **Ink** (`#191612`): headings, body at full strength, primary labels.
- **Soft Ink** (`rgba(25, 22, 18, 0.66)`): secondary prose, standfirsts, nav links, captions. Measures 5.7:1 on paper.
- **Faint Ink** (`rgba(25, 22, 18, 0.6)`): 11px caps metadata only — running-head right labels, figure labels, captions, footer-adjacent notes. Measures 4.6:1 on paper and 4.5:1 on paper-deep; do not use it for prose.
- **Grey 2** (`#e4e0d8`): custom scrollbar thumb on fine pointers.
- **Hairline** (`rgba(25, 22, 18, 0.16)`): every section rule, row divider, and frame at rest.
- **Strong Hairline** (`rgba(25, 22, 18, 0.34)`): field underlines and the one emphasized ledger rule.
- **Paper on Ink** (`rgba(251, 249, 246, 0.85)`): footer links and the footer wordmark's paper. **Paper on Ink Muted** (`rgba(251, 249, 246, 0.72)`): the footer tagline — the readable floor for footer text. The build's 45%-paper footer metadata falls below AA and is carried drift, not a token.
- **Mauve** (`#b4a7af`): the footer wordmark's terminal dot only, inherited from the brand palette; decorative, never text.

### Named Rules
**The One Plum Rule.** Plum is a figure voice, not a surface voice. It may set numerals and money, one italic phrase inside a display heading, the single primary action, route lines and stops, status labels, the wordmark dot, and the services hover. It never sets body copy, never fills a section, never becomes a second accent, and never appears twice in the same quiet paragraph.

**The Ink-Faint Rule.** Secondary prose is Soft Ink; Faint Ink is only for 11px tracked caps. If a reader needs the words at paragraph length, the tone is ink-soft, not ink-faint.

**The Paper-Only Rule.** This surface is light-only (`color-scheme: light`). There is no dark editorial theme; browser chrome, selection, caret, and scrollbars are themed from paper, grey, and plum instead.

## Typography

**Display Font:** Bodoni Moda (with Spectral, Georgia, serif fallback)
**Body Font:** Spectral (weights 300/400/500, with Georgia, serif fallback)
**Label Font:** Archivo (tracked caps, with ui-sans-serif fallback)

**Character:** A high-contrast didone against a low-contrast serif, separated by a geometric caps voice. Bodoni is the magazine cover; Spectral is the article; Archivo is the folio line. The pairing reads expensive because the display face is used sparingly and the body face is genuinely readable.

### Hierarchy
- **Display** (Bodoni 500, clamp `2.9rem`–`7rem`, line-height `1.02`, tracking `-0.015em`): hero headline only, masked into three rising lines. Italic phrases inside display set at weight 460 and take plum.
- **Headline** (Bodoni 500, clamp `2rem`–`3.6rem`, line-height `1.02`): mechanism statements and the About heading; the inquiry heading runs larger at clamp `2.6rem`–`4.6rem`.
- **Title** (Bodoni 500, clamp `1.65rem`–`3rem`, line-height `1.02`): services-index rows. Voice pull-quotes use a smaller italic display at clamp `1.45rem`–`1.9rem`.
- **Body** (Spectral 300, `1.02rem`–`1.12rem`, line-height `1.7`–`1.8`): prose at 40–58ch, with the About column allowed to run to the grid width; card and hero microcopy steps down to `0.78rem`–`0.83rem`, never lower.
- **Label** (Archivo 500, `0.6875rem` / 11px, tracking `0.22em`, uppercase): running heads, metadata, figure labels, nav, footer columns. Eleven pixels is the floor. The About strip's four captions ship at `0.6rem` (9.6px); that is carried drift, not a scale step — new caps labels stay at 11px.
- **Action** (Archivo 600, `0.75rem` / 12px, tracking `0.18em`, uppercase): the primary plum plate only.
- **Figure** (Bodoni 500, `lining-nums tabular-nums`, tracking `-0.02em`): money, times, counts, and section numerals, from `0.78rem` row indices to clamp `2.4rem`–`4.2rem` ledger figures.

### Named Rules
**The Running-Head Rule.** Each section opens with a hairline rule and two Archivo caps labels: a numbered section name on the left (`01 — The practice`, `02 — Services`, …) and a short qualifier on the right. They are folio lines, not kickers: they label sequence and provenance in the margin, and they never repeat the heading's words.

**The Two-Voice Rule.** Bodoni is display and figures only; Spectral is all prose; Archivo is caps labels and the primary action only. Never set a paragraph in Bodoni or a wordmark in Archivo.

**The Italic Phrase Rule.** A display heading gets exactly one italic plum phrase — "stopped hour", "quietly expire", "pilot". The phrase carries the emotional turn; the rest of the heading stays ink.

## Layout

The page is a single centered `max-w-7xl` (80rem / 1280px) column with `24px` gutters on mobile and `40px` from `md` (768px). Sections begin with `96px` top padding on mobile and `128px` from `md` (the mechanism uses `144px`); the pinned band adds another `96px`/`144px`. Separation is generous and vertical; the page never uses cards to create structure.

The hero is one full small-viewport (`100svh`, minimum `640px`) with the copy block pinned to the bottom: headline, 40ch standfirst, actions, and a mobile-only claim strip. From `md` the copy grid becomes `minmax(0,1fr) 21rem`, placing the manifest card to the right; `lg` opens the gap to `96px`. A wire ticker sits on the hero's bottom edge.

Section rhythm: hairline head with `16px` underline padding, then `24px`–`80px` before content, scaled to the section's weight. Mechanism statements use a 12-column grid: even statements occupy columns 1–8, odd statements columns 5–12, so the eye zig-zags down the page. The About spread is `1.02fr / 1fr`; the inquiry is `1.05fr / 0.95fr`. The services index is an edge-to-edge row list inside the column, not a card grid.

The pinned ledger is the one full-bleed tonal band: `100svh` minimum, bordered top and bottom, paper-deep, with four figures on a 4-column desktop grid and 2 columns on mobile.

Breakpoints are `sm` 640px (masthead section links appear, mobile "Pilot" link hides), `md` 768px (manifest card, multi-column spreads, services notes, voices, footer split), and `lg` 1024px (hero gap). The WebGL services thumbnail requires a fine pointer and at least `768px`; below that the row list is the interaction.

### Named Rules
**The Margin-First Rule.** Build structure with the column, gutters, running heads, and hairlines. If a new block needs a border, a fill, and a radius to read as a unit, it is the wrong block for this world.

**The Full-Height Band Rule.** Only the pinned ledger gets a full `100svh` tonal band. Do not promote ordinary sections into full-screen panels; the hold is a single authored moment.

## Elevation & Depth

The system is flat. Depth comes from paper temperature (`#fbf9f6` → `#f3efe9`) and 1px ink rules, not from shadow. The page has no stacked surfaces and no ambient elevation; the single lifted object is the manifest card.

### Shadow Vocabulary
- **Manifest Lift** (`box-shadow: 0 40px 80px -50px rgba(25, 22, 18, 0.45)`): the hero manifest card only, separating it from the moving light-field. The card also uses `backdrop-filter: blur(2px)` and an 85%-paper fill; both are legibility moves over the canvas, not glass decoration.
- **Ticker Scrim** (`background: rgba(251, 249, 246, 0.7)` + `backdrop-filter: blur(3px)`): the wire band's read surface over the hero. The label cell is solid paper.

### Named Rules
**The Flat Page Rule.** On paper, no shadow. The only shadow on the page belongs to the manifest card over the WebGL hero. If a new surface needs a drop shadow to separate, use paper-deep and a hairline instead.

## Shapes

Square corners are the form language: buttons, fields, cards, plates, and bands all have `0` radius. Structure is a 1px hairline, not a rounded container. Fields are underline-only. The primary action is a flat rectangular plate.

Circles appear only where the content is circular: route stops and the hub in the SVG plate, the 1px ticker separators, and the custom scrollbar thumb (`8px` radius). The About spread's drop cap is the one curved typographic form: Bodoni, float left, `4.6em`, plum, line-height `0.78`.

### Named Rules
**The Square-Corner Rule.** No rounded cards, pills, or soft input boxes on this surface. If a corner needs softening to work, the layout is carrying too much weight.

## Components

### Masthead
A transparent, absolute header over the hero, `z-40`, in the same 80rem column. Left: the Bodoni wordmark "Dwell." with a plum terminal dot. Center-right: three Archivo caps links (How it works, Services, About) with the hairline link underline. Right: "Open dashboard" in semibold ink-soft, deliberately de-plummed so the hero action stays the only plum CTA. Below `sm`, the section links hide and a single "Pilot" anchor takes their place; the dashboard link remains.

### Hero
Full-viewport paper stage with a slow WebGL dawn light-field (domain-warped noise, one diagonal band, film grain, low contrast so ink type sits on it) and three parallax layers: canvas sinks and scales, copy lifts and fades to 15%, manifest card rises. Headline lines are masked and rise with a `0.09` stagger; standfirst and actions fade in behind them. No WebGL: the paper ground and type remain. Reduced motion: one static frame and no parallax or entrance.

### Manifest Card
An `ed-frame` paper plate, 21rem wide on desktop, 85% paper with a 2px blur and the single soft shadow. Contents: "Sample claim" + "RC-77412", hairline, Sycamore Distribution / Plainfield, IN — dock 14, a four-row `<dl>` (Arrived 09:42, Released 16:00, On site 6h 18m, Free time 2h 00m), the cited clause ("$50 per hour after two free hours, billed in tenths." — p.2), the `$215.00` plum figure, and the plum status line "Awaiting a human · nothing sent". Mobile gets a compact strip with the same sample claim number and amount instead of the card.

### Wire Ticker
A bottom-edge band with a solid paper label cell ("The wire · fixture data", plum) and a 60-second linear marquee of fixture dwell events, each separated by a 1px plum dot. Pauses on hover; stops and resets under reduced motion. The track is `aria-hidden`; the label carries the fixture disclosure.

### Mechanism
Four numbered statements in an alternating 12-column rhythm. The plum numeral is a figure, the heading is Bodoni, the body is 58ch Spectral. A hairline grows above each statement on mobile; the statements rise in a stagger. The statement set is followed by the pinned ledger.

### Pinned Ledger
A `100svh` paper-deep band, bordered top and bottom, held while scroll scrubs four figures from zero: `$2,180` detention value, `10` dwell events, `7` claims drafted, `34%` share captured. The figures are plum Bodoni with tabular numerals; labels are 11px caps. A note below states the figures come from the shipped fixture ledger, are sample data, and match the dashboard. Under reduced motion the counters render final values and the band does not pin.

### Services Index
Four full-width rows separated by hairlines: plum figure index, Bodoni title, Archivo caps note on the right (hidden below `md`), 54ch Spectral body below. Hover moves the title `6px` right and turns the title and index plum. On a fine pointer at `md` and up, a fixed WebGL canvas fades in a 360×250 plate that follows the cursor with RGB shift, ripple, and a 3px SDF rounded mask; each row has a canvas-generated texture (rate-con fragment with circled clause, clock arcs, ledger fragment, approval stamp), all drawn from paper, ink, and plum. The plate retires immediately on `pointerleave` and on scroll, clearing the frame and setting `visibility: hidden`. Coarse pointers, small screens, WebGL failure, and reduced motion get the row list alone.

### Route Plate
An 800×500 SVG schematic in an `ed-frame` paper-deep plate: a 12×8 hairline grid, a Plainfield, IN hub, and nine curved plum routes to fixture facilities. Routes draw themselves with stroke-dashoffset under scroll; stops pop in with a `back to scale` ease; labels fade last. The plate is labeled "Fig. 2 — Where the clock stops", "Schematic · fixture facilities", "NOT TO SCALE", with a figcaption "A ledger drawn as a map / Nine stops · one hub". It is exposed as a single `role="img"` with a descriptive label.

### Voices
Three pull-quotes on a 3-column desktop grid, separated by left hairlines. Each has a "Voice 01" caps label, a Bodoni italic quote, and a role/fleet line under a hairline. The section header states "Sample voices — not customer testimonials" in plum, and a closing note repeats that the voices are illustrative and that customer results will be published only with consent.

### Inquiry
A split spread: plum italic "pilot" in the heading, a 46ch standfirst, three bullet promises ("Ten to a hundred power units."; "A person approves every claim; sending is separate."; "Your rate cons never train a model."), and the form. Fields are underline-only Spectral inputs with Archivo caps labels; errors are `0.8rem` plum text with `role="alert"` and `aria-describedby`. The submit plate says "Request a pilot call". Microcopy under it: "Frontend preview only: the form validates in your browser and submits nowhere. No account is created." Success replaces the form with a paper-deep panel (`role="status"`): "Received locally", "Thank you — and an honest note.", and a strong "not sent anywhere", plus the dashboard action and "Edit the form".

### Colophon Footer
Ink ground, paper type. The oversized Bodoni wordmark carries a mauve dot, followed by the tagline "Every stopped hour, accounted for — measured against the contract, drafted for a person, sent by a person." Two link columns (Product, Company) use paper at 85%; column headings and the bottom line use muted paper. The bottom line reads "© 2026 Dwell · Dev preview — fixture data only" and "Set in Bodoni Moda &amp; Spectral · Printed on digital paper".

### Honesty Labels
These are components, not footnotes. Keep the exact wording and keep each label in the same frame as the thing it qualifies:
- Ticker: "The wire · fixture data".
- Manifest: "Sample claim" / "RC-77412" / "Awaiting a human · nothing sent".
- Ledger: "Fig. 1 — fixture data" and the note that the figures are sample data, not customer results.
- Voices: "Sample voices — not customer testimonials" plus the illustrative-voices note.
- Inquiry: "the form validates in your browser and submits nowhere" and "Received locally".
- Footer: "Dev preview — fixture data only".

### Named Rules
**The Shown-Not-Claimed Rule.** Every synthetic number, quote, or form outcome carries its status at the point of display, in 11px caps or an adjacent italic note. No figure appears without its fixture provenance; no voice appears without the testimonial disclaimer; no form success implies a transmission.

**The Human Hand Rule.** Copy and color keep the human gate visible: approval is a person's decision, sending is a separate confirmed step, and the arithmetic is deterministic. Plum status lines say "Awaiting a human" or "nothing sent"; the model reads and drafts but never computes final money.

## Do's and Don'ts

### Do:
- **Do** keep plum inside the One Plum Rule: figures, one italic display phrase per heading, the primary action, route lines, status labels, the wordmark dot, and the services hover.
- **Do** build structure from the 80rem column, `24px`/`40px` gutters, `1px` hairlines, and paper-deep tonal shifts.
- **Do** set prose in Spectral at 40–58ch (64ch for closing notes) and display in Bodoni at line-height `1.02`; use Archivo caps at `0.6875rem` / 11px minimum with `0.22em` tracking.
- **Do** use `lining-nums tabular-nums` for every money, time, and count.
- **Do** label fixture figures, sample voices, and preview-only forms at the point of display, using the exact labels above.
- **Do** give every animation a reduced-motion no-op that leaves the content fully readable and visible.
- **Do** retire the services plate on pointer leave and scroll; clear the frame and set `visibility: hidden`.
- **Do** keep the editorial world scoped to `/`; the `(app)` screens keep their own incumbent system.

### Don't:
- **Don't** apply editorial paper, Bodoni/Spectral/Archivo, plum, or Lenis/GSAP motion to dashboard, approvals, documents, brokers, facilities, drivers, admin, auth, or legal screens.
- **Don't** add a second accent, gradient text, glass decoration, cards-within-cards, or rounded containers; there is no dark editorial theme.
- **Don't** use plum as a large fill, a body-text color, or a second button color; the primary action is the only plum plate.
- **Don't** set body copy in Bodoni or prose in Archivo, and don't use Faint Ink below 11px or for paragraphs.
- **Don't** add hard offset shadows, sparklines, progress rings, or icon-plus-heading cards; depth is paper temperature and hairlines.
- **Don't** fabricate customer results, testimonials, logos, or pricing; don't imply that anything is sent, auto-approved, or computed by the model.
- **Don't** run the WebGL plate on coarse pointers or under `768px`, and don't let a frame survive after the cursor leaves.
- **Don't** let motion gate content: no entrance may leave text hidden if scripts fail, and reduced motion must show the final state.
