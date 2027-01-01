# Fork notes

## Pass 4: ColdLight tokens

Status: implemented on `feat/coldlight-tokens`.

### Where the tokens come from

`EonsofStupid/coldlight` is the official ColdLight repo. It was empty at the start of Pass 4. The implemented DTCG graph lived in `coldlight-ui` (`src/lib/design/tokens`). DesignStudio documents `@coldlight/tokens` as planned, not shipped.

Pass 4 therefore:

1. Seeded `coldlight` `main` with that DTCG graph and a generated CSS/SCSS/TS build.
2. Opened a ColdLight PR that adds the media token set (ADR 0005).
3. Vendored the generated build from that PR branch into `src/themes/coldlight/`.

### Why vendor instead of a package dependency

A git or npm dependency on a private, unpublished package would make `npm ci` depend on GitHub auth and on a moving PR branch. Vendoring the generated CSS/SCSS/JSON keeps the jellyfin-web build self-contained, pins an exact commit, and keeps the upstream rebase surface small. `src/themes/coldlight/SOURCE.md` records the pin.

When the ColdLight media-token PR merges, refresh the vendored files from `coldlight` `main` and update the pin.

### Mapping

- MUI: `src/themes/coldlight/index.ts` maps tokens into a `coldlight` color scheme.
- Legacy CSS: `src/themes/coldlight/theme.scss` feeds the same tokens into `_base/theme` variables and a few media surfaces (glass, OSD, TV focus).
- Player sliders: `src/elements/emby-slider/emby-slider.scss` now reads `--jf-palette-primary-main`, so ColdLight indigo replaces the hardcoded Jellyfin cyan. Dark and the other upstream themes keep their own primary colour.
- Display settings lists **ColdLight**, and it is the default for users with no saved theme. `src/config.json` cannot carry a `FORK:` comment because it is JSON; the theme list change is recorded here.
- Upstream themes stay in the list and keep their own stylesheets.

### Pass 5

Home, browse, and player layout are out of scope here. Pass 4 only swaps the token and theme layer.
