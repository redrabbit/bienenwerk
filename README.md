# bienenwerk.at

Website and small webshop for bienenwerk, built with [Astro](https://astro.build) and hosted on Cloudflare Workers. All pages are static; the only server code is `POST /api/checkout`.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in .cloudflare/output/
```

## Where things live

- `src/pages/index.astro`: page order (Hero → Bienenhaus → Bienenluft → Workshops → Pause → Produkte → Footer/Kontakt)
- `src/components/`: one file per section, text lives directly in there
- `src/data/site.ts`: phone, e-mail, WhatsApp, Instagram, opening hours, address
- `src/data/shop.ts`: products, prices, weights, countries, delivery rates
- `src/lib/shop.ts`: cart rules and sums, shared by the cart page and the endpoint
- `src/pages/`: `/cart`, `/thanks`, `/agb`, `/widerruf` and `api/checkout.ts`
- `src/styles/global.css`: brand colours, fonts, buttons
- `src/assets/photos/`: every photo on the page, named after its slot
- `public/video/`: hero loop (`hero-landscape.mp4` for desktop, `hero-portrait.mp4` for phones)

## Shop

Edit `src/data/shop.ts` to change products, prices (in cents) or delivery rates. Set `soldOut: true` to stop selling a product.

The cart lives in the browser. The endpoint looks everything up again in `shop.ts` and creates a Stripe Checkout page. Orders are handled in the Stripe dashboard.

`STRIPE_SECRET_KEY` is a secret in the Cloudflare dashboard. For local tests, put a **test** key in `.dev.vars` (ignored by git):

```
STRIPE_SECRET_KEY=sk_test_...
```

Use Node 22 or 24. Builds fail on Node 23.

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
| `produkt-*.jpg` | Product cards and cart (4:5 crop), chosen by `image` in `shop.ts` |

## Hero video

Encoded from the source clip with ffmpeg (H.264, no audio, faststart, last second cross-faded into the first for a seamless loop):

```sh
ffmpeg -i source.mp4 -an -filter_complex "[0:v]scale=1280:720,fps=25,format=yuv420p,split[a][b];[a]trim=1:15,setpts=PTS-STARTPTS[A];[b]trim=0:1,setpts=PTS-STARTPTS[B];[A][B]xfade=transition=fade:duration=1:offset=13,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset veryslow -crf 28 -movflags +faststart public/video/hero-landscape.mp4
```

For `hero-portrait.mp4` replace `scale=1280:720` with `crop=608:1080:100:0,scale=540:960` (left part of the frame, where the bees fly).
Then grab the first frame as the poster: `ffmpeg -i public/video/hero-landscape.mp4 -frames:v 1 src/assets/video/hero-poster.jpg`.
