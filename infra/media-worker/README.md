# Media Worker

The Cloudflare Worker `latentheinzels-media` serves everything under `/media/` (the album catalog, songs, posters,
covers and the films) from the R2 bucket `latentheinzels-media`. GitHub Pages serves the rest of the site and has no
`media/` folder.

`worker.mjs` is the deployed source. Change it here first, then deploy it from here, so the next change starts from
what is live.

## What it does

- Maps `/media/<path>` to the R2 object `media/<path>` and refuses empty, `.`, `..` and control-character segments.
- `GET` and `HEAD` with byte ranges (`206`, `416`), `If-Match`, `If-None-Match`, `If-Modified-Since`,
  `If-Unmodified-Since` and `If-Range` (`304`, `412`).
- CORS for any origin (`Access-Control-Allow-Origin: *`, exposed range and validator headers), and `OPTIONS` preflight
  (`204`).
- Answers only for the three addresses below. Any other host or path gets `404`.

## Configuration

| Setting | Value |
| --- | --- |
| Worker | `latentheinzels-media` |
| Main module | `worker.mjs` (ES module) |
| Compatibility date | `2026-01-01` |
| Binding | R2 bucket `latentheinzels-media` as `ALBUMS` |
| Routes | zone `heinzel.team`: `latentheinzels.heinzel.team/media/*` and `latent-heinzels.heinzel.team/media/*`; zone `latent-heinzels.com`: `latent-heinzels.com/media/*` |

## The addresses

The site moved to `latent-heinzels.com` on 2026-12-12. Pages on `latent-heinzels.heinzel.team` answer `301` to the
same path and query on `latent-heinzels.com`, except `/media/`, which keeps answering there directly: released apps
hardcode `https://latent-heinzels.heinzel.team/media/`. `/media/` also answers on `latent-heinzels.com`.


The site moved from `latentheinzels.heinzel.team` to `latent-heinzels.heinzel.team` on 2026-11-29. Pages on the old
address answer `301` to the same path and query on the new one (a redirect rule in the zone's
`http_request_dynamic_redirect` phase that skips paths starting with `/media/`). Media keeps answering `200`/`206` on
the old address itself, because installed Heinzelmännchen apps fetch `/media/catalog.json` and
`/media/sha256/<sha>.<ext>` from the old address and refuse redirects.

The old address, its route and its redirect-rule exception may be retired once app versions that use the new address
are widely installed. Retire them together: remove `https://latentheinzels.heinzel.team` from `ORIGINS`, delete the old
`/media/*` route, and drop the `/media/` exception from the redirect rule.

## Deploy

Since 2026-12-12 it is deployed with the `cf` CLI from a scratch folder holding `worker.mjs` and a
`cloudflare.config.ts` (made by `cf migrate` from a `wrangler.jsonc` with the name, compatibility date, the R2 binding
`ALBUMS` and all three routes, `workersDev: false`), with Wrangler as a dev dependency: `cf deploy --no-provision`.
List all three routes, or the missing ones are removed. The API steps below still work.

Upload `worker.mjs` as a new version, then deploy that version, with the Cloudflare API (the `cf` CLI's account, or
the Cloudflare MCP tools):

1. `POST /accounts/{account_id}/workers/scripts/latentheinzels-media/versions`, as `multipart/form-data`:
   - a `metadata` part, `{"main_module": "worker.mjs", "compatibility_date": "2026-01-01", "bindings": [{"type": "r2_bucket", "name": "ALBUMS", "bucket_name": "latentheinzels-media"}]}`
   - and the `worker.mjs` part, as `application/javascript+module`.
2. `POST /accounts/{account_id}/workers/scripts/latentheinzels-media/deployments` with
   `{"strategy": "percentage", "versions": [{"version_id": "<new version>", "percentage": 100}]}`.
3. Check both addresses: `/media/catalog.json` answers `200` with `access-control-allow-origin: *`, and a
   `/media/sha256/<sha>.mp4` request with `Range: bytes=0-99` answers `206`.

Routes are zone settings (`/zones/{zone_id}/workers/routes`). Uploading a version does not change them.

## Versions

| Version | Date | Change |
| --- | --- | --- |
| `321bcd85-f453-4b6a-b36e-6e54c0041fe2` | 2026-11-26 | First version, old address only |
| `65cf5c9a-3edd-4c72-a2b4-64f410681a37` | 2026-11-29 | Accepts both addresses |
| `b1c14985-ce16-43ab-92a9-9815f25a64ee` | 2026-12-12 | Accepts `latent-heinzels.com` too (this source) |

To roll back, deploy an earlier version with step 2. Rolling back to `321bcd85` brings `404` back for media on the new
address, which the site's own films use.
