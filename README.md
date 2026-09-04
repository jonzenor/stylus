# stylus

Personal [Stylus](https://add0n.com/stylus.html) userstyles (and one userscript) that carry the [Catppuccin](https://catppuccin.com/) palette into sites I spend time in. Everything here is mine to break; nothing is an official Catppuccin port unless the table says so.

## Install everything at once

1. Download [`import.json`](https://github.com/jonzenor/stylus/releases/download/all-userstyles-export/import.json). It is rebuilt by GitHub Actions on every push to `main`, so it always holds the current version of every style in this repo plus the recommended Stylus settings.
2. Open Stylus's **Manage** page. In the sidebar under **Backup**, click **Import** and pick the file.

Every imported style carries its `@updateURL`, so after this one-time seed they keep themselves current through Stylus's normal update check. Re-import the same file later to pick up styles added since; Stylus will ask about the ones already installed, and "keep" preserves any flavor or accent you changed.

The Okta shell **userscript** cannot ride along in a Stylus backup. Install it separately through Violentmonkey from the table below.

The file is built by [`scripts/stylus-import/main.ts`](scripts/stylus-import/main.ts), the same approach as [catppuccin/userstyles](https://github.com/catppuccin/userstyles). [`overrides.json`](scripts/stylus-import/overrides.json) next to it sets the accent, flavor, and checkbox values each style imports with, so a fresh machine lands on the exact settings I use rather than the styles' defaults. Edit that file to change them; the styles themselves are not touched. Run it locally with `deno task stylus-import`; output lands in `dist/`, which is git-ignored.

## Install one at a time

Click a link below with the Stylus extension installed and it will offer to install the style. Zen and Firefox need the **raw** link; a `file://` path will not work.

| Site | Install | Flavors | Notes |
| --- | --- | --- | --- |
| Salesforce (Lightning, NPSP) | [catppuccin.user.less](https://github.com/jonzenor/stylus/raw/main/styles/salesforce/catppuccin.user.less) | all four + accent | Red header stripe on prod, mauve on sandboxes. [README](styles/salesforce/README.md) |
| Okta end-user dashboard | [catppuccin.user.less](https://github.com/jonzenor/stylus/raw/main/styles/okta/catppuccin.user.less) | all four + accent | **Also install the userscript below** for the navigation shell. [README](styles/okta/README.md) |
| Okta shell (userscript) | [okta-shell-catppuccin.user.js](https://github.com/jonzenor/stylus/raw/main/styles/okta/okta-shell-catppuccin.user.js) | — | Violentmonkey / Tampermonkey. Themes the shadow-DOM nav that CSS cannot reach. |
| ESV Bible (esv.org) | [catppuccin.user.less](https://github.com/jonzenor/stylus/raw/main/styles/esv/catppuccin.user.less) | all four + accent | Works on top of any of the site's White/Sepia/Black themes. [README](styles/esv/README.md) |
| LearnScripture.net | [catppuccin.user.less](https://github.com/jonzenor/stylus/raw/main/styles/learnscripture/catppuccin.user.less) | all four + accent | Works on top of any of the site's Calm/Bubblegum/Space themes. [README](styles/learnscripture/README.md) |
| YNAB | [catppuccin.user.less](https://github.com/jonzenor/stylus/raw/main/styles/ynab/catppuccin.user.less) | all four + accent | Mirror of upstream [PR #2310](https://github.com/catppuccin/userstyles/pull/2310); switch to the upstream link once it merges. |
| Digital.ai Agility | [catppuccin-mocha.user.css](https://github.com/jonzenor/stylus/raw/main/styles/agility/catppuccin-mocha.user.css) | Mocha + accent | Vanilla CSS. |
| status.claude.com | [catppuccin-mocha.user.css](https://github.com/jonzenor/stylus/raw/main/styles/claude-status/catppuccin-mocha.user.css) | Mocha + accent | Vanilla CSS. |

Each style's `@updateURL` points back at this repo, so Stylus picks up changes on its normal update check after a push.

## Setting up a new computer

1. Install Stylus (and Violentmonkey if you use Okta).
2. Either click through the table above, **or** turn on Stylus sync: Stylus → Options → Sync, pick Dropbox / Google Drive / OneDrive / WebDAV. Sync carries every installed style *and* its per-style settings (flavor, accent, checkboxes) to every machine signed into the same account, so the table only has to be clicked once, ever.

## Layout

```
styles/<site>/catppuccin.user.less      Less, imports the catppuccin userstyles lib
styles/<site>/catppuccin-mocha.user.css Vanilla CSS, Mocha only (older styles)
styles/<site>/*.user.js                 Companion userscript when CSS alone can't reach
styles/<site>/README.md                 Why the style is written the way it is
```

The Less styles follow the [catppuccin/userstyles](https://github.com/catppuccin/userstyles) `styles/<site>/` convention so any of them could be upstreamed by copy. The vanilla ones predate that and were never meant to be.

## History

These lived in [`jonzenor/lcars`](https://github.com/jonzenor/lcars) under `Stylus/` until September 2026 and were split out with their history intact. Old `lcars` install URLs no longer update; reinstall from the table above.
