import type { APIRoute } from "astro";
import { ImageResponse } from "@vercel/og";
import { passage, excerpt } from "../../../../content/passage";
import { SITE_NAME } from "../../../../consts";

export const GET: APIRoute = ({ params }) => {
  const bookCover = params.selection === "book";
  const reading = passage(bookCover ? { ...params, selection: "1-1" } : params);
  if (!reading) return new Response(null, { status: 404 });
  const { name, verses, title, edition } = reading;
  const quote = excerpt(verses.map((v) => v.text).join(" … "), 175);
  const line = (children: string, style: Record<string, string | number>) => ({
    type: "div",
    key: children,
    props: { style, children },
  });
  return new ImageResponse(
    {
      type: "div",
      key: null,
      props: {
        style: {
          display: "flex",
          boxSizing: "border-box",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "flex-start",
          width: "100%",
          height: "100%",
          background: "#fff7ed",
          color: "#292524",
          padding: "64px 80px",
        },
        children: [
          line(SITE_NAME, { fontSize: 32 }),
          line(quote, {
            fontSize: quote.length > 110 ? 46 : 56,
            lineHeight: 1.2,
          }),
          line(bookCover ? `${name} (${edition.label})` : title, {
            fontSize: 36,
            borderBottom: "10px solid #f0abfc",
          }),
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      headers: { "cache-control": "public, max-age=86400" },
    },
  );
};
