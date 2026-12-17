# Voss Design System — v1.0.0

Design system for the personal website of an independent infrastructure engineer: systems architecture, distributed infrastructure, technical due diligence and engineering advisory. Software, CV, bio and links on a small number of pages.

The aesthetic target is a Swiss technical manual or an architectural monograph: engineering rigor, precision, permanence. Hairlines, typographic scale and whitespace carry the hierarchy. Shadows, glows, gradients and cards are not part of the vocabulary.

| File | Role |
| --- | --- |
| `tokens.css` | Color, typography, spacing, grid, borders, radii, motion, stacking, reset, print. The only place where color values and type sizes, weights and trackings live. |
| `DESIGN_SYSTEM.md` | This document: rules, anatomy, states, do/don't. |
| `specimen.html` | Single-file kitchen sink. Every token, type level and component, with a working Light / Dark / System selector. |

"Voss", the engagement records and all figures are illustrative placeholders. Replace them; keep the structure.

---

## 1. Principles

1. **Hairlines before shadows.** Depth is a surface step or a 1px line. Never blur.
2. **One signal.** The accent marks what needs a decision: a primary action, the current section, a value out of bounds.
3. **Monospace carries data; sans carries argument.** Identifiers, figures and dates are set in mono. Prose is set in sans.
4. **Symmetry is for tables.** Pages are asymmetric: an index column that stays, content that scrolls.
5. **Motion confirms; it never performs.** Transitions answer a pointer or a state change. Nothing moves on its own.
6. **Numbers are typeset.** Every figure is tabular, carries its unit, and is dated or windowed.

---

## 2. Hard constraints

| Never | Instead |
| --- | --- |
| Gradients of any kind (backgrounds, text, glows) | Flat surfaces from `--surface-*` |
| `backdrop-filter`, translucent panels, soft drop shadows | Hairlines and surface steps; hard-edge insets (`blur 0`) only for indicator bars |
| Radii above `4px`, pill buttons (`9999px`) | `--radius-sm` 2px for controls, `--radius-md` 4px for containers |
| Centered hero with a badge, then a grid of icon cards | Asymmetric masthead; tables, lists and rows |
| Stock illustrations, server-rack photos, icons in colored circles | Inline SVG diagrams (section 9), typography, real output |
| Scroll-jacking, parallax, reveal-on-scroll | State-change transitions only (section 10) |
| Marketing vocabulary (section 12) | Plain engineering language |

---

## 3. Theming — the light/dark selector (required)

Light and dark are two complete themes driven by **selectors**, never by duplicated component CSS. Every page ships with a theme selector.

### 3.1 Selectors

| Selector | Effect | Use |
| --- | --- | --- |
| `<html data-theme="light">` | Pins the page to light | Default. Write it in the HTML. |
| `<html data-theme="dark">` | Pins the page to dark | Set by the selector control. |
| `<html>` (no attribute) | Follows `prefers-color-scheme` | The "System" option. |
| `.theme-light` on any element | Forces light inside that container | Side-by-side previews, documentation. |
| `.theme-dark` on any element | Forces dark inside that container | Side-by-side previews, documentation. |

In `tokens.css` the light block is `:root, [data-theme="light"], .theme-light`; the dark block is `[data-theme="dark"], .theme-dark` plus a `prefers-color-scheme` copy for the attribute-less case. Both set `color-scheme` so native controls and scrollbars follow.

Tokens that reference other tokens (`--rule-*`, `--focus-ring`, `--code-*`, `--diagram-*`) are declared inside every theme block. A custom property resolves on the element that declares it, so a derived token defined once on `:root` would keep its light values inside a `.theme-dark` container. Never add a derived token outside the theme blocks.

Both dark blocks are wrapped in `@media screen`, so print and PDF export always get the light theme.

### 3.2 Rules

- Components consume **semantic tokens only**. A component that works in light works in dark with zero extra CSS. If it does not, a raw value leaked in.
- Default is **light**. The stored choice wins over the default; "System" follows the OS.
- The choice is stored in `localStorage["ds-theme"]` as `light`, `dark` or `system`.
- Apply the stored choice **before first paint** with an inline script in `<head>`. No flash of the wrong theme.
- Dark discipline: no pure black, no neon, no raised grays. Canvas `#151619`, panel `#1C1E22`, recessed `#101214`. The accent lightens (`#F0864A`) and its button takes ink text; the neutral primary button becomes paper with ink text. Status colors lighten.
- Never detect the theme in JavaScript to branch styles.
- If a value changes, re-measure contrast (section 5.4) in **both** themes before merging.

### 3.3 Wiring

```html
<html data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="light dark">
  <script>
    (function () {
      var t = null; try { t = localStorage.getItem('ds-theme'); } catch (e) {}
      if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t);
      else if (t === 'system') document.documentElement.removeAttribute('data-theme');
    })();
  </script>
  <link rel="stylesheet" href="tokens.css">
</head>
```

Selector control (required in the header of every page):

```html
<div class="seg" role="group" aria-label="Color theme">
  <button class="seg-btn" type="button" data-theme-set="light" aria-pressed="true">Light</button>
  <button class="seg-btn" type="button" data-theme-set="dark" aria-pressed="false">Dark</button>
  <button class="seg-btn" type="button" data-theme-set="system" aria-pressed="false">System</button>
</div>
```

```js
function applyTheme(mode) {
  var root = document.documentElement;
  if (mode === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', mode);
  try { localStorage.setItem('ds-theme', mode); } catch (e) {}
  document.querySelectorAll('[data-theme-set]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === mode));
  });
}
document.querySelectorAll('[data-theme-set]').forEach(function (b) {
  b.addEventListener('click', function () { applyTheme(b.getAttribute('data-theme-set')); });
});
```

The control: 28px tall, monospace labels, 1px hairline frame, 2px radius. Hover: `--surface-subtle` background and ink text. Pressed option: `--surface-primary` fill with `--text-on-primary`. Focus-visible: the standard 2px outline with 2px offset. Below 768px it collapses to one button that cycles Light → Dark → System and shows the current choice.

---

## 4. Token architecture

| Tier | Names | Who uses it |
| --- | --- | --- |
| Primitives | `--n-*`, `--signal-*`, `--ok/warn/error-*` | Only semantic tokens. Never a component. |
| Semantic | `--surface-*`, `--border-*`, `--text-*`, `--accent-*`, `--status-*`, `--code-*`, `--diagram-*` | Components. The only tier that changes per theme. |

Naming: `--category-role[-state]`. States are `-hover`, `-active`, `-surface` (a tinted surface made from a color). Component-local variables use a double prefix (`--_bg`, `--_fg`) and are set by variant classes.

Adding a token: add the primitive only if a new color is truly needed, add the semantic alias in **both** theme blocks, document the role in section 5, add a row to the specimen's color table.

---

## 5. Color

### 5.1 Surfaces

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--surface-canvas` | `#F4F4F1` | `#151619` | Page background (warm alabaster) |
| `--surface-panel` | `#FCFCFA` | `#1C1E22` | Raised sheet: tables, inputs, code heads, dialogs |
| `--surface-subtle` | `#EBEBE7` | `#101214` | Recessed well: table heads, code, hover rows, disabled |
| `--surface-primary` | `#16181D` | `#EDEDEA` | Neutral solid fill: primary button, selected checkbox |
| `--surface-primary-hover` / `-active` | `#2B2F37` / `#3B404A` | `#D8D9D5` / `#C4C5C1` | Pointer and pressed feedback |

### 5.2 Text and borders (contrast on `--surface-canvas`)

| Token | Light | Dark | Light | Dark | Use |
| --- | --- | --- | --- | --- | --- |
| `--text-primary` | `#16181D` | `#EDEDEA` | 16.1:1 | 15.4:1 | Body, headings, figures |
| `--text-secondary` | `#3E444D` | `#B9BCC2` | 8.9:1 | 9.5:1 | Leads, summaries, subtitles |
| `--text-muted` | `#5C626C` | `#8D929B` | 5.6:1 | 5.8:1 | Labels, captions, hints, timestamps |
| `--border-strong` | `#82827A` | `#6A707A` | 3.5:1 | 3.6:1 | Interactive boundaries (≥ 3.2:1 on every surface) |
| `--border-hairline` | `#D9D9D3` | `#2A2D33` | 1.3:1 | 1.3:1 | Decorative separators and frames |

### 5.3 Accent and status

| Token | Light | Dark | Rule |
| --- | --- | --- | --- |
| `--accent-primary` | `#C0431A` (4.7:1) | `#F0864A` (7.1:1) | Signal vermilion. Primary accent action, current section, critical mark, the one highlighted diagram path |
| `--accent-hover` / `-active` | `#A53914` / `#8C2F11` | `#F79B6A` / `#E87A3C` | Pointer and pressed feedback |
| `--accent-strong` | `#A53914` | `#F0864A` | Accent-colored **text** on `--surface-subtle` or any tint (5.5:1 light) |
| `--accent-surface` | `#F6EAE4` | `#312826` | Selected rows. Never put `--accent-primary` text on it in light mode (4.4:1); use `--accent-strong`. Muted text on it passes in both themes (5.2:1 / 4.6:1) |
| `--text-on-accent` | `#FCFCFA` (5.0:1) | `#151619` (7.1:1) | Text on accent fills |
| `--status-ok` | `#1A7548` (5.2:1) | `#58C08A` (8.0:1) | Operational, within target |
| `--status-warn` | `#866100` (5.1:1) | `#E2B04A` (9.1:1) | Degraded, approaching a limit |
| `--status-error` | `#B3261E` (5.9:1) | `#F27C74` (6.8:1) | Failed, out of bounds, validation |
| `--status-neutral` | `#5C626C` | `#8D929B` | Idle, archived, not applicable |
| `--status-*-surface` | `#EEF4EF` `#F5F3EB` `#F8EFED` | `#212B2A` `#2C2A25` `#2D2629` | Tinted surfaces; same-color label ≥ 5.1:1 on them |

Usage rules:

1. **Accent budget.** Accent has five roles and no others: the brand mark; wayfinding (section indices such as `02 /`, list numerals); one active or selected indicator per view (current nav item, selected row); one highlighted element per table, figure or diagram; and the label and bar of a NOTE callout. A filled accent control (`btn--accent`) appears at most once per site. The accent asks for attention; `--status-error` reports a failure. Specimen furniture that demonstrates a token is exempt.
2. **Status never travels alone.** Always a word (`OK`, `CRIT`) or a shape with the color.
3. **Healthy is gray.** Idle and archived states use `--status-neutral`.
4. **Hairline vs strong.** A hairline separates content. A strong border marks something you can interact with.
5. **No new hues.** Tags, method-like labels and types are monochrome.

### 5.4 Contrast gates (merge checklist)

| Pairing | Minimum |
| --- | --- |
| `--text-primary`, `--text-secondary` on any surface | 7:1 (AAA) |
| `--text-muted`, labels, status and accent text on canvas/panel/subtle | 4.5:1 |
| Same-color label on its `--status-*-surface`, and `--text-muted` on `--accent-surface` | 4.5:1 |
| Text on `--accent-primary`, `--surface-primary` fills | 4.5:1 |
| `--border-strong`, focus ring, checkbox/radio boundaries on canvas, panel and subtle | 3:1 |

---

## 6. Typography

| Token | Stack | Weights | Role |
| --- | --- | --- | --- |
| `--font-sans` | `"Archivo", "Helvetica Neue", Helvetica, Arial, sans-serif` | 400 / 500 / 600 | Argument: headings, body, buttons, labels |
| `--font-mono` | `"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` | 400 / 500 / 600 | Data: indices, tables, specs, timestamps, code |

Both families are SIL OFL 1.1 and available from Google Fonts and Fontsource. The specimen loads them from Google Fonts for convenience; **self-host the WOFF2 files in production** with `font-display: swap`.

### 6.1 Scale (×1.25 above body, ×8/7 below)

| Token | Size | Line-height | Tracking | Weight | Use |
| --- | --- | --- | --- | --- | --- |
| `display` | 48px | 1.02 | −0.022em | 600 | Masthead, once per page |
| `h1` | 32px | 1.10 | −0.016em | 600 | Page title |
| `h2` | 25px | 1.20 | −0.010em | 600 | Section title |
| `h3` | 20px | 1.30 | −0.006em | 600 | Engagement title, sub-section |
| `body-lg` | 20px | 1.55 | −0.004em | 400 | Lead paragraph |
| `body` | 16px | 1.60 | 0 | 400 | Default |
| `body-sm` | 14px | 1.50 | 0 | 400 | Table cells, summaries, form labels |
| `mono-label` | 12px | 1.40 | +0.06em | 500 | Uppercase labels, table heads, status, indices |
| `mono-code` | 13px | 1.65 | 0 | 400 | Code, figures, identifiers |

Below 768px the top three levels step down one step: display 32, h1 25, h2 20. `mono-code` at 13px is an optical step: monospace runs larger than sans at the same size.

### 6.2 Rules

- `font-variant-numeric: tabular-nums` on every table, metric and monospace label (set globally on `table` and `.mono`).
- Monospace carries anything a machine wrote or reads: IDs, regions, dates, percentages, commands. Sans carries prose.
- Headings are sentence case. Labels are uppercased by CSS, never typed in caps.
- Body measure 60–68 characters (`--measure-body`). Never justify.
- Minimum type size is 12px.
- Weights: 400 body, 500 UI, 600 headings and emphasis. There is no 700.
- Mono labels use one tracking value, `--type-mono-label-ls`. Never write a letter-spacing for a label by hand.
- Component CSS takes sizes and weights from the scale tokens. The only numeric literals in the component layer are line-heights of single-line controls and sub-4px optical adjustments.

---

## 7. Layout, grid and spacing

### 7.1 Grid

| Breakpoint | Range | Columns | Gutter | Margin | Max width |
| --- | --- | --- | --- | --- | --- |
| sm | < 768px | 4 | 16px | 20px | fluid |
| md | 768–1023px | 8 | 20px | 24px | fluid |
| lg / xl | ≥ 1024px | 12 | 24px | 32px | 1280px |

`.grid` is a 12-column grid; `.col-1` … `.col-12` span columns. Under 1024px spans above 8 collapse to 8; under 768px spans above 4 collapse to 4. Every grid child uses `minmax(0, 1fr)`. Custom properties cannot be used inside `@media`; `--bp-*` are reference values, write the literals.

### 7.2 Section pattern (split)

The default page rhythm. The index column (3 of 12) is sticky and holds `02 /`, a kicker, the title and a short description; content occupies the remaining 9 columns. Under 1024px the columns stack and the index is no longer sticky. The stacked header variant (8.9) is for dense pages.

### 7.3 Spacing

`--space-1` … `--space-24` on a 4px unit (4 → 96px). Layout uses even steps (8px multiples). Odd steps are for icon padding and inline alignment only.

| Element | Padding |
| --- | --- |
| Control (button, input) | 0 16px, height 40px (sm 32, lg 48) |
| Table cell | 12 × 16px (compact 8 × 12px) |
| Code body | 16px |
| Panel | 24px |
| Section | 48px above, 64px below |
| Page gutter | equals `--grid-margin` |

---

## 8. Components

Conventions for every component: `1px` borders, `--radius-sm`, transition on `background-color`, `border-color`, `color` at `--dur-base` with `--ease-out`. Focus-visible is always `2px solid --text-primary`, offset `2px` (offset `−2px` where the control is flush with a bar). Disabled is `--surface-subtle` background, `--border-hairline`, `--text-muted` text, `cursor: not-allowed`, no hover change.

In the specimen, `data-state="hover|focus|active|disabled"` renders a state statically. It is documentation only.

### 8.1 Navigation

```html
<header class="nav"> <div class="container nav-inner">
  <a class="nav-brand">VOSS</a>
  <nav class="nav-links"> <a class="nav-link" aria-current="page">Writing</a> … </nav>
  <div class="nav-actions"> <span class="nav-status"><span class="status status--ok"></span> Available · Q2 2027</span> [theme selector] <button class="btn btn--ghost btn--sm">CV (PDF)</button> <a class="btn btn--primary btn--sm">Book a call</a> </div>
</div> </header>
```

| Part | Spec |
| --- | --- |
| Bar | 56px, `--surface-canvas`, hairline bottom, sticky |
| Link | 14/500 `--text-secondary`; hover → ink + 2px `--border-strong` bar; current (`aria-current`) → ink + 2px `--accent-primary` bar; focus → outline offset −2px |
| Brand | Monospace 14/600 with a 10px accent square; underline on hover |
| Status | Monospace 12px with a 6px status mark. Availability or version. Hidden under 768px |
| Actions | One ghost and one primary (ink). The primary is the site's single conversion |
| Below 1200px | Compact bar: no brand suffix, no status, no ghost action |
| Below 1024px | Links move behind a 32px "Menu" button (`aria-expanded`, `aria-controls`). The panel opens under the bar, full width |
| Below 768px | The theme selector becomes one button that cycles Light → Dark → System |
| Below 480px | The primary action moves into the menu panel |

### 8.2 Theme selector

Segmented control defined in section 3.3. Required in the header. States: default, hover, focus-visible, pressed. It is the only control on the site allowed to be filled with `--surface-primary` without being a call to action.

### 8.3 Buttons

| Variant | Default | Hover | Active | Use |
| --- | --- | --- | --- | --- |
| `btn--primary` | `--surface-primary` fill (ink) | `--surface-primary-hover` | `-active` + 1px down | Default action: contact, download |
| `btn--accent` | `--accent-primary` fill, `--text-on-accent` | `--accent-hover` | `--accent-active` + 1px down | One decisive action per site (start an engagement) |
| `btn--secondary` | panel fill, `--border-strong` | subtle fill, ink border | subtle fill, ink border + 1px down | Secondary navigation |
| `btn--ghost` | transparent, no border | subtle fill | primary fill, `--text-on-primary` | Cancel, row actions |

Spec: height 40 (sm 32, lg 48), padding 0 16 (sm 0 12, lg 0 24), 14/500, radius 2px, inline-flex, gap 8px. Labels are verb + object, sentence case, at most three words. An arrow (`→`) may follow the label and shifts 2px on hover.

### 8.4 Links

Always underlined: 1px, offset 0.2em, color `--text-muted`. Hover → `--accent-hover` text and underline; active → `--accent-active`. Variants: `link--arrow` (2px shift on hover), `link--external` (↗ in an inline-block span so it is not underlined), `link--muted`. Navigation bars and the footer are the only places links are not underlined by default; they underline on hover.

### 8.5 Data table

```html
<div class="table-wrap"> <table class="table"> <caption>Production estate · snapshot 2026-12-17</caption> … </table> </div>
```

| Part | Spec |
| --- | --- |
| Wrap | Hairline border, radius 4px, panel background, `overflow-x: auto` |
| Caption | `mono-label`, `--text-secondary`; always states what and when |
| Head | `mono-label` on `--surface-subtle`, `--border-strong` bottom rule, no wrap |
| Cell | 14px, padding 12 × 16 (compact 8 × 12), vertical-align top, hairline rows |
| Numbers | `.cell-num`: right-aligned, `mono-code`, `tabular-nums`, unit included, no wrap |
| Monospace cells | `.cell-mono`: IDs, kinds, dates |
| Hover row | `--surface-subtle` |
| Selected row | `.is-selected`: `--accent-surface`. The 3px inset `--accent-primary` bar is painted by the row's first cell, so it survives a sticky first column |
| Sticky column | `.cell-sticky`: `position: sticky; left: 0`, inherits row background |
| Footer | `mono-code` on subtle, `--border-strong` top rule, totals or the one exception |
| Width | `min-width` 720px inside the scrolling wrap |

Use a table whenever data has more than two attributes. Never convert a table into cards for mobile; let it scroll.

### 8.6 Spec list

`<dl class="spec">` of `dt/dd` pairs. Label column 200px (140px in `.spec--2col`), `mono-label`. Rows: 12px vertical padding, hairline separators, `--border-strong` top rule. Values 14px with `tabular-nums`; figures and identifiers in `.mono`. Use for scopes, SLAs, hardware matrices, CV entries — anything key → value where the value may be a sentence.

### 8.7 Code block

```html
<figure class="code"> <figcaption class="code-head"> <span class="code-lang">HCL</span> <span class="code-file">infra/modules/network/variables.tf</span> <button class="code-copy">Copy</button> </figcaption> <pre><code>…</code></pre> </figure>
```

Hairline border, radius 4px. Head 36px on panel with hairline bottom; language in `--accent-strong`; filename in `mono-label` weight 400. Body on `--surface-subtle`, `mono-code`, padding 16px, horizontal scroll, `tab-size: 2`, no ligatures. Highlighting is muted: `.tok-c` comment `--code-comment` italic, `.tok-k` keyword `--text-primary` 600, `.tok-s` string `--status-ok`, `.tok-l` literal `--code-literal`, `.tok-f` function `--text-secondary`. Copy button 24px; shows "Copied" in `--status-ok` for 1.5s.

### 8.8 Callout

```html
<aside class="callout callout--note" role="note"> <p class="callout-label">Note</p> <div class="callout-body">…</div> </aside>
```

3px left bar, 120px label column, padding 12 × 16, flat surface. `note` → `--accent-strong` bar and label on `--surface-subtle`; `constraint` → ink; `warning` → `--status-error` on `--status-error-surface`. Labels are uppercased by CSS. Two per page at most. Under 640px the label stacks above the body.

### 8.9 Section header (stacked)

Index column 64px (`02 /`, `mono-code`, `--accent-primary`), title `h2` (`.sec-head--display` for `h1` size), subtitle `body` in `--text-secondary` ≤ 56ch. `--border-strong` top rule, 16px padding above. Use the split pattern (7.2) for most pages and this one inside dense content.

### 8.10 Engagement row

```html
<ol class="engagements"> <li class="engagement"> <a class="engagement-link" href="…"> <span class="engagement-id">E-041</span> <div> <h3 class="engagement-title">…</h3> <p class="engagement-summary">…</p> </div> <dl class="engagement-meta"> <div><dt>Outcome</dt><dd>p99 410 → 255 ms</dd></div> … </dl> </a> </li> </ol>
```

Three columns: 72px ID, title and summary, 280px meta grid. Row padding 20 × 12, hairline between rows, `--border-strong` top rule. The whole row is one link: hover → `--surface-subtle` and a 2px accent underline on the title; focus → outline offset −2px. Meta pairs are Client, Scope, Period, Outcome with `mono-label` keys. Under 1024px the meta drops under the summary; under 640px everything stacks. Case studies are rows, never image cards.

### 8.11 Form controls

| Part | Spec |
| --- | --- |
| Label | 14/500 ink, above the input, always visible. Optional fields marked `(optional)` in `mono-label` muted. No placeholder-as-label |
| Input | 40px, padding 0 12px, `--border-strong`, radius 2px, panel background. Hover → ink border. Focus → outline + ink border. Invalid (`aria-invalid="true"`) → `--status-error` border; outline turns error on focus. Disabled → subtle background, hairline border |
| Placeholder | `--text-muted`; never the only label |
| Hint | `mono-label` 400 muted, below |
| Error | 14/500 `--status-error` with a 6px square; says what to do; `role="alert"` |
| Select | Native select, `appearance: none`, inline SVG chevron 12px right |
| Checkbox / radio | 16px, native input visually hidden but focusable, `.check-box` drawn by CSS; checked → primary fill with paper check; radio → accent ring and dot; focus ring on the box |
| Actions | Primary submit, secondary, disabled example; terms or confidentiality note in `mono-label` on the same row |

Validate on blur and on submit; never while typing. One error per field. Fields side by side in a `.field-row` align to the top (`align-content: start`), so a hint under one field does not push its input out of line with its neighbour.

### 8.12 Status and tag

`.status`: 6px square + `mono-label` in the status color. Vocabulary: `OK`, `WARN`, `CRIT`, `IDLE`, and the long forms `OPERATIONAL`, `DEGRADED`, `OUT OF BOUNDS`. Map: ok → `--status-ok`, warn/degraded → `--status-warn`, crit/out of bounds → `--status-error`, idle → `--status-neutral`.

`.tag`: 24px, padding 0 8px, hairline border, radius 2px, `mono-label` 400. Variants: `tag--solid` (reference, primary), `tag--accent` (current). Tags label things; they are never interactive.

### 8.13 Rules, keys and inline code

`hr.rule` hairline; `hr.rule--strong` for the opening of a new part. `kbd` 12px monospace with a 2px bottom border. Inline code (`.code-inline`, `prose code`) on `--surface-subtle` with a hairline.

### 8.14 Footer

```html
<footer class="footer"> <div class="container"> <div class="footer-inner"> <div> <p class="footer-brand">Voss</p> <p class="footer-text">…</p> </div> <nav class="footer-nav" aria-label="Contact"> <h3>Contact</h3> <ul>…</ul> </nav> <nav class="footer-nav" aria-label="Elsewhere">…</nav> </div> <div class="footer-bottom"> <span>© 2026 …</span> <span>Colophon</span> </div> </div> </footer>
```

| Part | Spec |
| --- | --- |
| Opening rule | `--border-strong` across the full width; 40px above, 48px below |
| Grid | 12 columns: identity block spans 6, each nav spans 3 (4 on tablets, full width below 768px) |
| Identity | Name 16/600; one sentence, 14px `--text-secondary`, ≤ 34ch: what you do, for whom, where |
| Nav columns | `mono-label` heading (`Contact`, `Elsewhere`); links 14px `--text-secondary`, ink with an accent underline on hover. At most two columns on a personal site |
| Bottom row | Hairline above; `mono-label` 400: copyright and legal links on the left, colophon on the right; wraps |
| Links | Real `mailto:` and `https:` targets so they print. External links carry ↗ in an inline-block span |

### 8.15 Long-form prose

`.prose` is the article container: `body` size, line-height 1.65, measure 60–68 characters (`--measure-body`).

| Element | Spec |
| --- | --- |
| Title block | `h1`; a `mono-label` byline 8px below (date · reading time · topic); a `body-lg` lead in `--text-secondary` 20px below that |
| `h2` | 40px above, 16px padding, `--border-strong` rule above it (the only rule inside an article), 12px below |
| `h3` | 32px above, 12px below |
| Paragraphs | 16px apart. No drop caps, no first-line indents, never justified |
| Lists | `ul` disc, `ol` decimal, markers in muted monospace, 4px between items |
| Blockquote | 3px `--border-strong` bar, 16px left padding, `--text-secondary`. Used for a sentence pulled out of the argument, never for decoration |
| Figure | A compact table in `.table-wrap`, or an inline SVG diagram. `figcaption` as `mono-label` 8px below, numbered and dated (`Table 1 · … · Q4 2026`) |
| Code | Inline `.code-inline`; blocks use the code block (8.7) |
| Notes | `hr` with a `--rule-strong`, then an `h2` titled "Notes" with an `ol` |
| Links | `.link` always. Never a bare URL in text |

### 8.16 Print

The CV, every case note and every article must print from the browser without a stylesheet of their own. The rules live in `tokens.css` (section 11) and the component layer.

| Rule | Spec |
| --- | --- |
| Theme | Always light. Dark blocks are `@media screen`, so a visitor who chose dark still prints ink on paper |
| Hidden | Header, menu, theme control, buttons, copy controls, motion demos, anything with `.no-print` |
| Links | `a[href^="http"]` print the URL in monospace after the text. In-page links and buttons print as plain text |
| Breaks | `tr`, `img`, `figure`, `pre`, `blockquote`, `svg` and engagement rows never split; `h1`–`h3` never end a page |
| Layout | Single column: `.section-grid { display: block }`, the index above its content, no page gutter. `@page` margin 16 × 14 mm; body 10.5pt, tables 9.5pt |
| Rules | `--border-hairline` and `--border-strong` are darkened for paper so a 1px line survives a laser printer |
| Sticky things | The table's sticky column and the section index become static |

Check a page with Print Preview before it ships. The specimen's Print section lists the same rules.

---

## 9. SVG diagram rules

Diagrams are inline SVG so they inherit tokens and re-theme automatically.

| Rule | Value |
| --- | --- |
| Canvas | Figure on `--surface-panel` with hairline; `viewBox` multiples of 20; `width: 100%`, `min-width: 720px`, horizontal scroll |
| Stroke | 1px everywhere. Never vary width to encode meaning; use style and color |
| Corners | Node `rx = 2`. Group `rx = 0`. Lines are orthogonal with 90° elbows. No curves, no diagonals |
| Arrowheads | Open "V", 8 × 8 marker, 1px stroke, `orient="auto-start-reverse"`, tip touches the node edge. One `<marker>` per color (`arr-ink`, `arr-muted`, `arr-accent`) |
| Line styles | Solid ink = synchronous. Dashed `4 3` muted = standby or asynchronous. Dashed accent = the one highlighted path |
| Fills | Node `--surface-panel`; standby components `--surface-subtle` with muted stroke; group `--surface-subtle` with dashed muted stroke. To emphasize a node without spending the accent, fill it with `--surface-primary` and set its labels in `--text-on-primary` |
| Accent budget | One element per diagram: the highlighted path. Node titles stay ink |
| Labels | `--font-mono` 12px, tabular. Title weight 500 ink at `x + 12, y + 17`; second line `--text-muted` at `x + 31`; group label uppercase +0.06em at bottom-left; path labels centered above their line. Text never rotates |
| Spacing | Nodes 40px tall, ≥ 120px wide; 36px between stacked nodes; ≥ 20px padding inside groups; labels never cross a line |
| Access | `<title>` and `<desc>` on the root; the diagram is `role="img"` |

---

## 10. Motion

| Token | Value | For |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Everything |
| `--dur-fast` | 100ms | Color, border, opacity, table rows |
| `--dur-base` | 140ms | Backgrounds, underlines, icons |
| `--dur-slow` | 180ms | Position (the maximum allowed) |

Allowed: hover and press feedback, focus ring, the active navigation bar, link underlines, checkbox fill, the 2px arrow shift. All transitions declare the properties they animate; `transition: all` is not used.

Not allowed: scroll-linked animation, parallax, reveal-on-scroll, looping or bouncing decoration. Under `prefers-reduced-motion: reduce` all three durations resolve to 0ms and a global rule zeroes any remaining transition.

---

## 11. Accessibility checklist

- Contrast gates in 5.4 hold in both themes; the numbers are in the specimen's color table.
- Every interactive element has a visible `:focus-visible` ring (2px, offset 2px). Never `outline: none` without a replacement.
- State is written in words next to any color.
- Forms: visible labels, `aria-describedby` for hints, `aria-invalid` + `role="alert"` for errors, fieldsets with legends for groups.
- Tables have a `<caption>` (visually hidden when a heading already names them) and every column header carries `scope="col"`. Numeric columns are right-aligned and tabular; identifiers are monospace and never wrap.
- Engagement rows are single links with a descriptive title; the meta is real text, not an image.
- Touch targets are at least 32px (`btn--sm`; `seg-btn` 28px with 8px spacing in the bar).
- The theme selector is a `role="group"` of buttons with `aria-pressed`.
- `prefers-reduced-motion` is honored without opt-in.

---

## 12. Copywriting

### 12.1 Voice

First person singular. Present tense for the practice, past tense for outcomes. Short sentences. Every claim carries a figure, a date or a client type. No adjectives that the evidence does not support.

### 12.2 Never

unlock, supercharge, seamless, next-gen, empower, cutting-edge, elevate, transform, AI-powered, robust, leverage, revolutionary, passionate, guru, ninja, "rockstar", exclamation marks, rhetorical questions in headings.

### 12.3 Prefer

| Write | Not |
| --- | --- |
| I designed / I reviewed / I found | We offer solutions in… |
| 99.97% over 11 months, to 2026-10 | highly available |
| Technical due diligence | tech DD (in headings) |
| p99 255 ms | blazing fast |
| Book a call | Let's connect / Touch base |
| Read the notes | Learn more |
| failed | errored out |
| Figures from production telemetry | world-class |

### 12.4 Numbers and formatting

| Kind | Format | Example |
| --- | --- | --- |
| Counts | Thousands separator | 1,410 ms |
| Percentages | Two decimals for availability, one for error rates, one for cost deltas | 99.97%, 0.02%, −44% |
| Latency | `p50`, `p99` with unit | p99 255 ms |
| Storage | Binary units with a space | 184 TiB, 1.4 PiB |
| Durations | `<code>mm:ss</code>` in tables, `31 min` in prose | 00:52 |
| Dates | ISO 8601 | 2026-12-03 |
| Periods | En dash with spaces | 2024 – 2026 |
| Identifiers | Monospace, prefix kept | `E-041`, `eu-central-1` |

Every figure states its window and its date, or it does not appear.

### 12.5 Page content

- **Bio:** three paragraphs at most. What I do, for whom, with what evidence. No skills list; the CV carries it.
- **CV:** entries as spec lists: Period, Client or employer, Role, Scope, Outcome. One outcome per entry, with a figure.
- **Case notes:** Context → Constraint → Change → Result, in that order. Result first in the row summary; the full order on the detail page.
- **Links:** descriptive text, never "click here". External links carry ↗.
- **Buttons:** verb + object, sentence case, at most three words.
- **Headings:** sentence case, nouns and verbs, no puns.

---

## 13. Integration

1. Copy `tokens.css` as-is. Lift the second `<style>` block of `specimen.html` into `components.css`.
2. Add the pre-paint script (3.3) and the selector control to every page template.
3. Self-host Archivo and IBM Plex Mono (SIL OFL 1.1). Keep the fallback stacks intact.
4. Keep the two dark blocks in `tokens.css` identical; they are duplicated so the file needs no build step.
5. Never declare a derived token outside the theme blocks (section 3.1), and never wrap the dark blocks in anything but `@media screen`.
6. When a token changes, update both theme blocks, the specimen's color table and this document in the same commit, and re-run the contrast gates.
