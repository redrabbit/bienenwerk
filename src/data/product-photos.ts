// Product photos by file name. Separate from shop.ts because the browser loads
// that file too, and would pull in the original images.
import type { ImageMetadata } from "astro";

const files = import.meta.glob<ImageMetadata>("../assets/photos/produkt-*.jpg", {
  eager: true,
  import: "default",
});

export const productPhotos: Record<string, ImageMetadata> = Object.fromEntries(
  Object.entries(files).map(([path, photo]) => [path.split("/").at(-1)!, photo]),
);
