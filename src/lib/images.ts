// A set's photo at the size it is drawn (DECISIONS.md, 2026-12-23). The shops, LEGO.com and Rebrickable give the address of the file
// they uploaded: up to 33 MB for one box, so a theme page took 111 MB on a phone. Their own servers cut a smaller copy when the
// address asks for one. An address that no rule here knows is left as it is.

/**
 * thumb: up to about 80 px on the page. tile: a product card, up to about 240 px. page: the one large photo of a page.
 * trio, trioLarge: one of a guide's three photos side by side, on its card and at the top of the guide.
 */
export type PhotoSize = "thumb" | "tile" | "page" | "trio" | "trioLarge";
type Cut = PhotoSize | "link";

const WIDTH: Record<PhotoSize, number> = { thumb: 250, tile: 500, page: 1000, trio: 250, trioLarge: 500 };
// Rebrickable fills its cut up to the shape asked for, so the shape is that of the room on the page: 4:3 for a set, square for a
// minifigure, upright for one of three.
const REBRICKABLE: Record<Cut, string> = { thumb: "320x240p", tile: "480x360p", page: "800x600p", trio: "240x360p", trioLarge: "480x720p", link: "800x600p" };

function cut(url: string, size: Cut): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  const ask = (query: Record<string, string | number>) => {
    for (const [name, value] of Object.entries(query)) u.searchParams.set(name, String(value));
    return u.toString();
  };
  switch (u.host) {
    case "www.lego.com":
      return size === "link"
        ? ask({ format: "jpg", quality: 80, fit: "bounds", width: 1200, height: 630, canvas: "1200,630", "bg-color": "ffffff" })
        : ask({ format: "webply", quality: 75, fit: "bounds", width: WIDTH[size], height: WIDTH[size] });
    case "cdn.shopify.com":
      // A see-through photo stays a PNG whatever is asked for: at 1200 px wide some are over WhatsApp's 600 KB.
      return size === "link" ? ask({ width: 900, height: 472, pad_color: "ffffff" }) : ask({ width: WIDTH[size] });
    case "img.boscovs.com":
      return ask({ width: size === "link" ? 1200 : WIDTH[size] });
    case "cdn.rebrickable.com": {
      if (!/^\/media\/sets\/.+\.jpg$/.test(u.pathname)) return url;
      const shape = size === "tile" && u.pathname.includes("/fig-") ? "500x500p" : REBRICKABLE[size];
      return `${u.origin}${u.pathname.replace("/media/sets/", "/media/thumbs/sets/")}/${shape}.jpg`;
    }
    default:
      return url;
  }
}

/** The photo for an `<img>`. */
export const photoAt = (url: string, size: PhotoSize) => cut(url, size);

/** The photo that Reddit, Discord, X and WhatsApp show with a link: whole, on white where the server can, and light enough for each. */
export const linkPhoto = (url: string) => cut(url, "link");

/**
 * For the start of the page. A server can fail to cut a photo it still has: Shopify, 17 of 12,149 photos on 2026-12-23 (a shop had taken
 * them down and put them up again). When the smaller copy fails, ask for the file itself, once.
 */
export const PHOTO_RETRY = `document.addEventListener("error",function(e){var i=e.target;if(!i||i.tagName!=="IMG"||i.dataset.own)return;var o=i.src.replace(/[?&](width=\\d+|format=webply&.*)$/,"").replace(/\\/media\\/thumbs(\\/sets\\/.+\\.jpg)\\/\\d+x\\d+p\\.jpg$/,"/media$1");if(o!==i.src){i.dataset.own="1";i.src=o}},true)`;
