# Adding screenshots and trailers

## Screenshots
Drop them into the project's folder here, for example `last-call/`:

    last-call/01-bar.png
    last-call/02-stage.jpg

- Any file name works. They show in alphabetical order, and the first one is the cover.
- `.jpg .jpeg .png .webp .gif`, ideally 16:9 (e.g. 1920×1080) and under ~500 KB each.
- Short `.mp4` / `.webm` clips in the same folder show up in the viewer too.

## Trailer links
Open `src/data/projects.ts` and paste the link into that project's `trailer` field:

    trailer: 'https://youtu.be/XXXXXXXXXXX',

- YouTube links play right on the page.
- Direct `.mp4` / `.webm` links play on the page.
- Any other link shows a "Watch trailer" button that opens in a new tab.

The page updates by itself while `npm run dev` is running. Rebuild before deploying.
