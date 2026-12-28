# bienenwerk.at

Website and small webshop for bienenwerk, built with [Astro](https://astro.build) and hosted on Cloudflare Workers. All pages are static; the only server code is `GET /api/products` and `POST /api/checkout`.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in .cloudflare/output/
```

## Where things live

- `src/pages/index.astro`: page order (Hero → Bienenhaus → Bienenluft → Workshops → Pause → Produkte → Footer/Kontakt)
- `src/components/`: one file per section, text lives directly in there
- `src/data/site.ts`: contact details (phone and WhatsApp, e-mail, Instagram, address) and the navigation
- `src/data/shop.ts`: shop settings: product cards, delivery prices by destination and weight, maximum quantity
- `src/lib/cart.ts`: cart (localStorage), loaded products and the calculation of delivery and total
- `src/lib/stripe.ts`: reads and checks products from Stripe, server only
- `src/components/ShopPanel.astro`: the side panel with products and cart
- `src/pages/`: `/thanks`, `/rechtliches` (Impressum, privacy, terms, withdrawal, warranty) and the two endpoints in `api/`
- `src/styles/global.css`: brand colours, fonts, buttons
- `src/assets/photos/`: every photo on the page, named after its slot
- `public/video/`: hero loop (`hero-landscape.mp4` for desktop, `hero-portrait.mp4` for phones)

## Shop

Products live in Stripe. Each size is its own product with a name, description, image, default price (EUR, one-time) and this metadata:

| Key | Example | |
| --- | --- | --- |
| `category` | `Honig` | required, the card on the home page |
| `product` | `Blütenhonig` | required, sizes with the same value share one entry |
| `variant` | `500 g` | optional, text on the size button |
| `shipping_weight` | `750` | required, whole grams including the jar, without the box |

The page loads them from `/api/products`, which keeps its answer for five minutes (on `workers.dev`, where the cache does not work, it always asks Stripe). A change in Stripe needs no new build. Products with missing or invalid data are skipped; the reason is in the Worker's logs on Cloudflare. Archiving a product takes it off the site.

The checkout never uses the cache: it reads every product from Stripe again and creates a Stripe Checkout page. If a price, the delivery cost or a product has changed, the cart is updated and the customer has to confirm again. Orders are handled in the Stripe dashboard. Guide for editing products (German): [docs/anleitung-lia.md](docs/anleitung-lia.md).

### Stripe key

Only the two endpoints need `STRIPE_SECRET_KEY`; the build doesn't.

- **Locally:** in `.dev.vars` in the project folder (ignored by git). **Test key only.** One line: `STRIPE_SECRET_KEY=sk_test_...`
- **Cloudflare:** Worker > Settings > Variables and Secrets, as a secret.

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
| `produkt-honig.jpg`, `produkt-propolis.jpg`, `produkt-pollen.jpg`, `produkt-lippenbalsam.jpg` | The four product cards (4:5 portrait) |
| `natur-wirkt.jpg` | Full-width "Natur wirkt." image |

Photos in the side panel come from Stripe and are not resized, so keep them small (about 1200 px wide).


## Hero video

Encoded from the source clip with ffmpeg (H.264, no audio, faststart, last second cross-faded into the first for a seamless loop):

```sh
ffmpeg -i source.mp4 -an -filter_complex "[0:v]scale=1280:720,fps=25,format=yuv420p,split[a][b];[a]trim=1:15,setpts=PTS-STARTPTS[A];[b]trim=0:1,setpts=PTS-STARTPTS[B];[A][B]xfade=transition=fade:duration=1:offset=13,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset veryslow -crf 28 -movflags +faststart public/video/hero-landscape.mp4
```

For `hero-portrait.mp4` replace `scale=1280:720` with `crop=608:1080:100:0,scale=540:960` (left part of the frame, where the bees fly).
Then grab the first frame as the poster: `ffmpeg -i public/video/hero-landscape.mp4 -frames:v 1 src/assets/video/hero-poster.jpg`.
