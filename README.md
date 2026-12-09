# bienenwerk.at

Single-page website for bienenwerk, built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `main`.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Where things live

- `src/pages/index.astro`: page order (Hero → Bienenhaus → Bienenluft → Workshops → Pause → Produkte → Footer/Kontakt)
- `src/components/`: one file per section, text lives directly in there
- `src/data/site.ts`: phone, e-mail, WhatsApp, Instagram, opening hours, address
- `src/styles/global.css`: brand colours, fonts, buttons
- `src/assets/photos/`: every photo on the page, named after its slot
- `public/video/`: hero loop (`hero-landscape.mp4` for desktop, `hero-portrait.mp4` for phones)

## Replacing photos

Overwrite the file in `src/assets/photos/` with the same name (JPG, ideally 2000–3000 px wide).
Astro resizes and converts them to WebP at build time, so originals can be large.

| File | Used for |
| --- | --- |
| `bienenhaus-1.jpg` | Bienenhaus, large photo |
| `bienenhaus-2.jpg`, `bienenhaus-3.jpg` | Bienenhaus, small photos |
| `bienenluft.jpg` | Bienenluft background (keep it calm, text sits on top) |
| `workshop-erlebnis.jpg`, `workshop-familien.jpg`, `workshop-werkstatt.jpg`, `workshop-verkostung.jpg` | Workshops, one per offer (4:5 portrait) |
| `natur-wirkt.jpg` | Full-width "Natur wirkt." image |
| `produkt-*.jpg` | Product cards (4:5 crop) |

## Hero video

Encoded from the source clip with ffmpeg (H.264, no audio, faststart, last second cross-faded into the first for a seamless loop):

```sh
ffmpeg -i source.mp4 -an -filter_complex "[0:v]scale=1280:720,fps=25,format=yuv420p,split[a][b];[a]trim=1:15,setpts=PTS-STARTPTS[A];[b]trim=0:1,setpts=PTS-STARTPTS[B];[A][B]xfade=transition=fade:duration=1:offset=13,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset veryslow -crf 28 -movflags +faststart public/video/hero-landscape.mp4
```

For `hero-portrait.mp4` replace `scale=1280:720` with `crop=608:1080:100:0,scale=540:960` (left part of the frame, where the bees fly).
Then grab the first frame as the poster: `ffmpeg -i public/video/hero-landscape.mp4 -frames:v 1 src/assets/video/hero-poster.jpg`.
