import { ImageResponse } from "next/og";
import { WEBSITE_PACKAGE_SHARE_IMAGE_SIZE } from "@/lib/website-package-metadata";

export const runtime = "nodejs";
export const dynamic = "force-static";

export async function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#111e1c",
        color: "#f1f0e6",
        padding: "62px 76px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          color: "#d0ed9a",
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 4,
        }}
      >
        BUN2TOO · WEBSITE LAUNCH
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          maxWidth: 1048,
          fontSize: 58,
          fontWeight: 700,
          lineHeight: 1.08,
        }}
      >
        <div style={{ display: "flex" }}>
          A five-page website for your business,
        </div>
        <div style={{ display: "flex", color: "#d0ed9a" }}>
          built in a week.
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", fontSize: 35, fontWeight: 700 }}>
          $995 · five pages · one payment
        </div>
        <div style={{ display: "flex", color: "#c8d2ca", fontSize: 24 }}>
          Built by Bun2too's AI agents
        </div>
      </div>
    </div>,
    {
      ...WEBSITE_PACKAGE_SHARE_IMAGE_SIZE,
      headers: {
        "Cache-Control": "public, max-age=86400",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
