# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Personal [Stylus](https://add0n.com/stylus.html) userstyles plus one companion userscript, all on the Catppuccin palette. No build, no tests. Each style is a single file under `styles/<site>/` that the browser extension installs from the **raw GitHub URL** listed in `README.md`; nothing is symlinked or installed from disk. The user's default browser is Zen (Firefox-based), so `file://` installs do not work — push first, then install from the raw URL.

Every style's `@updateURL` points at `https://github.com/jonzenor/stylus/raw/main/styles/<site>/<file>`. Bump `@version` on every change or Stylus will not pick it up. When adding a style, add a row to the install table in `README.md`.

These files were split out of `jonzenor/lcars` (`Stylus/`) in September 2026 with history preserved.

## Stylus import file

`scripts/stylus-import/main.ts` (Deno; `deno task stylus-import`) builds `dist/import.json`, a Stylus backup seeding every `styles/**/*.user.{less,css}` at once. `.github/workflows/stylus-import.yml` runs it on every push to `main` and uploads the file with `--clobber` to the release tagged `all-userstyles-export`, so the download URL in `README.md` never changes. Same design as catppuccin/userstyles, with two deliberate differences:

- The glob also takes `catppuccin-mocha.user.css` so the vanilla styles are included. `*.user.js` is skipped; Stylus backups cannot hold userscripts.
- The script slices the `==UserStyle==` block out before handing it to `usercss-meta`. That library parses whatever text it is given and trips on any `@word` in a later code comment (three of our files say "@var" in prose). Stylus itself does the same slicing; upstream just never hit it.

`scripts/stylus-import/overrides.json` maps `styles/<dir>` → `{ varName: value }` and is baked into each entry's `usercssData.vars[name].value`, which is where Stylus keeps a user's chosen setting. Select vars take the option *name* (the Less styles use lowercase `mauve`; the vanilla ones use `Mauve`), checkboxes take `"1"`/`"0"`. The script validates every override against the style's actual `@var` list and fails the build on a typo. Change the user's preferred accent there, not in the styles' `@var` defaults. `originalDigest` hashes `sourceCode` only, so vars do not affect update detection.

`dist/` and `deno.lock` are git-ignored. No commit is needed to refresh the asset; pushing a style change is enough.

## Verifying a style without installing it

Fetch a few public pages of the target site, rewrite root-relative `/static/`-style URLs to absolute, compile the `.user.less` with a local `less@4` (`npm install --prefix <scratch> less@4`; `npx` has hung), strip the `@-moz-document` wrapper from the output, inline it in a `<style>` in `<head>`, and screenshot with headless Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --screenshot=... --window-size=1280,1100 file://...`). Compile against a `test.less` that prepends the `@var` defaults (`@lightFlavor: latte;` etc.) and points the lib import at a local copy of `https://userstyles.catppuccin.com/lib/std/v1.less`. Logged-in pages redirect to sign-in when fetched anonymously and still need a look in the real browser.

## Style conventions

Convention varies by style:
- **`styles/agility/catppuccin-mocha.user.css`** — vanilla CSS (`@preprocessor default`), palette inlined as `--ctp-*` custom properties, Stylus injects the user-selected accent hex as `--accent`. **Important constraint baked into the file's comments: chained CSS custom properties (e.g. `--ctp-accent: var(--accent)`) do NOT resolve in Chrome's Stylus build — they come out empty. Always reference vars directly; never alias.**
- **`styles/salesforce/catppuccin.user.less`** — Less (`@preprocessor less`), imports catppuccin's shared lib at `https://userstyles.catppuccin.com/lib/lib.less` to get `#lib.palette()`, `#lib.css-variables()`, `#lib.defaults()`. Mirrors [catppuccin/userstyles](https://github.com/catppuccin/userstyles) `styles/<site>/` upstream convention so the file could be upstreamed by copy. Same chained-var constraint applies — see the file's header comment.

- **`styles/okta/catppuccin.user.less`** — Less, same lib convention as the salesforce style, but note the lib import now points at the **versioned** path `https://userstyles.catppuccin.com/lib/std/v1.less` (the old `lib/lib.less` is a one-line forwarder to it). Exposes `lightFlavor` + `darkFlavor` + `accentColor` selects, so only the `--ctp-*` *definitions* are emitted per color-scheme while the ruleset itself is emitted once. Ships with a companion **userscript** — see below.

- **`styles/esv/catppuccin.user.less`** — Less, same versioned-lib convention as the okta style. The easiest target in the repo: esv.org paints the whole site from ten CSS custom properties (`--bg-color`, `--text-bg-color`, `--link-color`, …) declared on `:root` and re-declared on `body.theme-sepia` / `body.theme-black`, so one token block covers ~90% of the surface. Two things worth knowing before editing it — see `styles/esv/README.md` for the full reasoning:
  - **Token selectors must carry a theme class.** The site's own overrides sit on `.theme-black` (0,1,0), so a bare `body` (0,0,1) loses. Written `body.theme-*` (0,1,1) throughout. No `!important` needed anywhere in the file.
  - **Icons are swapped per theme as whole image files**, not tinted with CSS, and their URLs are content-hashed — so they can't be re-pointed. Handled with polarity-only `filter: invert(1)`, emitted only for the mismatched flavor/site-theme combination (resolved at compile time via a `when (@f = latte)` guard, since Latte is Catppuccin's only light flavor). The upshot is the user never has to match the site's Text Settings theme to their flavor. The search field is the exception — its glyph is a `background-image` on the input, so it gets an inline SVG data URI instead of an invert.

- **`styles/learnscripture/catppuccin.user.less`** — Less, same versioned-lib convention as okta/esv. Personal style, not intended for upstreaming. LearnScripture.net paints each of its four built-in themes (Calm, Bubblegum, Bubblegum 2, Space) from ~18 custom properties on `body[data-theme=<name>]`, so the style redeclares that block on the same selectors and wins on source order — no `!important` for tokens. Three things worth knowing before editing — see `styles/learnscripture/README.md`:
  - **One token must be a literal.** `--focusOutlineColorRGB` is consumed as `rgba(var(--focusOutlineColorRGB), 1)`, so it is emitted per flavor from the Less `@accent` via `red()/green()/blue()` inside the flavor branch, on the `body[data-theme]` selectors. Everything else is `var(--ctp-*)` emitted once.
  - **The Space theme hardcodes box backgrounds at (0,2,1)** (`body[data-theme=space] .verseset`); restated as `body[data-theme] .verseset` to match specificity.
  - **Flot chart legends on /stats/ use inline styles**, so those three rules are the only `!important` in the file.
  - **The dashboard heatmap is cal-heatmap v4 with inline fills from a continuous D3 Greens ramp.** Zero-activity days come out near-white. Can't be matched or overridden per color, so data cells (`rect.graph-rect[style]`/`[fill]`) get `filter: invert(1) hue-rotate(180deg) contrast(0.75) brightness(1.1)`, emitted only for dark flavors. The `.q1`–`.q7` rules in the site CSS are v3 leftovers and do nothing.
  - Icons are FontAwesome glyphs — no polarity work needed, unlike esv.

- **`styles/ynab/catppuccin.user.less`** — a **mirror** of the style submitted upstream as catppuccin/userstyles PR #2310 (branch `feat/ynab` in the `jonzenor/userstyles` fork at `~/subspace/catppuccin-userstyles`). Header URLs are rewritten to this repo so it installs from here while the PR is open. Edits flow PR → here, never the reverse; when the PR merges, delete the mirror and point the README at upstream.
- **`styles/claude-status/catppuccin-mocha.user.css`** — vanilla CSS, Mocha only, same approach as agility. Neither vanilla style is an upstreaming candidate.

The Less and vanilla styles use different preprocessors intentionally: the agility one predates the others and uses the simpler vanilla-CSS approach; the salesforce, okta, esv, and learnscripture ones were authored against upstream's Less convention to keep an upstreaming option open. Future styles should pick whichever fits — neither is "the standard."

**Note on `color-mix()` vs Less `fade()`** (learned in the esv style): the palette's Less variables (`@yellow`, `@accent`, …) only exist inside the scope that called `#lib.palette()` — they are *not* in scope at the top level of an `@-moz-document` block. More importantly, rules emitted once outside the per-flavor media-query branches would bake a single flavor's hex if they used compile-time `fade()`. Use `color-mix(in srgb, var(--ctp-x) N%, transparent)` there so the tint tracks the live flavor. This is a `var()` in a property value, not a chained custom property, so it's safe in Chrome's Stylus build.

The salesforce style also includes a per-environment header stripe (red on prod, mauve on sandboxes) driven by `@-moz-document` URL-pattern matching — no org-specific data in the file, works for any Salesforce user.

### Shadow DOM: when a userstyle is not enough

`styles/okta/` is the first style in this repo that **cannot** be done with Stylus alone, and the reason generalizes. Okta renders its dashboard navigation shell inside a real shadow root (`attachShadow({mode:"open"})` with `:host { all: initial }`), styled by Emotion from a **JavaScript** token object — no CSS custom property to override, no `::part()` exposed. Document CSS has no path in.

So that directory ships two files: the `.user.less` for the light-DOM content area, and `okta-shell-catppuccin.user.js` (Violentmonkey/Tampermonkey) for the shell. The userscript's primary mechanism is *not* CSS injection — it intercepts `window._oktaEnduser.primaryColor` at `document-start` so the app renders itself themed, which survives class-name churn. Adopting a constructed `CSSStyleSheet` into the open shadow root is the secondary pass (constructed sheets bypass the nonce CSP).

**The general lesson for future styles:** before writing rules, check whether the target renders into a shadow root. If it does, look for (a) brand/theme values the app reads from a global at boot, then (b) `mode:"open"` + `adoptedStyleSheets`. Contrast with Salesforce, where LWC shadow roots consume `--lwc-*` custom properties — those *do* inherit across the boundary, which is why that style works as pure CSS.

Full write-up in `styles/okta/README.md`.
