import { readFile } from "node:fs/promises";
import type { APIRoute, GetStaticPaths } from "astro";
import satori from "satori";
import sharp from "sharp";
import { pages, type PageId } from "../../data/pages";

export const getStaticPaths = (() =>
  Object.keys(pages).map((page) => ({ params: { page } }))) satisfies GetStaticPaths;

// Share images are always "house lights up", so these repeat the light values in tokens.css.
const PAPER = "#f5efe3";
const INK = "#1e1a17";
const CURTAIN = "#8e1b1b";
const GILT = "#b8892b";

const box = (style: object, children: unknown) => ({ type: "div", props: { style, children } });

/** Draws the page's share image at build time, set like the front of a playbill. */
export const GET: APIRoute = async ({ params }) => {
  const font = await readFile(
    "node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff2",
  );
  const mark = await readFile("brand/mark.svg", "base64");

  const card = box(
    { display: "flex", width: "100%", height: "100%", background: PAPER, color: INK },
    [
      box({ width: 48, background: CURTAIN, borderRight: `10px solid ${GILT}` }, ""),
      box(
        {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexGrow: 1,
          padding: "64px 72px",
        },
        [
          box({ fontSize: 112, lineHeight: 1, letterSpacing: -2 }, pages[params.page as PageId].card),
          box({ display: "flex", alignItems: "center", justifyContent: "space-between" }, [
            box({ display: "flex", flexDirection: "column", fontSize: 40 }, [
              box({}, "Software with a dramatic flair"),
              box({ color: CURTAIN, fontSize: 32, marginTop: 8 }, "brettbrewster.com"),
            ]),
            {
              type: "img",
              props: { src: `data:image/svg+xml;base64,${mark}`, width: 260, height: 260 },
            },
          ]),
        ],
      ),
    ],
  );

  const svg = await satori(card as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [{ name: "Fraunces", data: font, weight: 600, style: "normal" }],
  });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png));
};
