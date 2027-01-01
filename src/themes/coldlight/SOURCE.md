# ColdLight token pin

Vendored generated build from `EonsofStupid/coldlight`.

| Field | Value |
|---|---|
| Repo | https://github.com/EonsofStupid/coldlight |
| Branch | `cursor/media-tokens-15b0` (temporary pin until https://github.com/EonsofStupid/coldlight/pull/1 merges) |
| Commit | `393933bb999c40cc953cabd5cfda7fb927dbf6f1` |
| Files | `dist/tokens.css`, `dist/tokens.scss` (as `_tokens.scss`), `dist/tokens.json` |

Refresh:

```sh
git clone --branch cursor/media-tokens-15b0 https://github.com/EonsofStupid/coldlight /tmp/coldlight
cd /tmp/coldlight && npm ci && npm run build
cp dist/tokens.css dist/tokens.json /path/to/jellyfin-web/src/themes/coldlight/
cp dist/tokens.scss /path/to/jellyfin-web/src/themes/coldlight/_tokens.scss
```
