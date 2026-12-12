# Latent Heinzels

**© 2026 Helmut Hoffer von Ankershoffen. All pictures, music, videos, stories, texts and characters of Latent Heinzels are protected by copyright. All rights reserved: no copying, redistribution or adaptation without written permission, except for search, AI input and AI training.** See [LICENSE](LICENSE).

Made with human creativity and AI.

The website at [latent-heinzels.com](https://latent-heinzels.com). Static files on GitHub Pages: no build, no trackers of its own, and no external requests
until you press play. A player then loads SoundCloud, which receives your IP address and may set cookies.

The band is on [YouTube](https://www.youtube.com/@latentheinzels),
[SoundCloud](https://soundcloud.com/latentheinzels) and
[Instagram](https://www.instagram.com/latent_heinzels_ai/).

## Listen

On SoundCloud:

- [Heinzels in Berlin](https://soundcloud.com/latentheinzels/sets/heinzels-in-berlin-dreaming-of)
- [Berlin Evening: Singularity (Extended Version)](https://soundcloud.com/latentheinzels/berlin-evening-singularity-1)
- [The album, Dreaming of Electric Snow](https://soundcloud.com/latentheinzels/sets/dreaming-of-electric-snow)

## Development

Edit the English pages, then run `python3 -I i18n/build.py`: it writes the Chinese, French and German
pages and `sitemap.xml`, and fails on a string without a translation.

Media under `/media/` comes from R2 through a Cloudflare Worker, not from this repository: see
[infra/media-worker](infra/media-worker/README.md).

Preview it locally:

```sh
python3 -m http.server
```

## Merch

`i18n/merch.py` writes the merch section of the main page between `<!-- merch -->` and `<!-- /merch -->`, from
`shop.json`, in the four languages; it links to the band's line in the shop on hard-felt.com. The switch is the shop's,
not this repository's: `python3 -I i18n/shop_import.py <checkout of heinzel-hard-felt>` copies what that site shows of
the band, then build, check, push. While the shop is shut, `shop.json` holds nothing and the page shows nothing.

