import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/lib/utils";

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const lockup = await readFile(join(process.cwd(), "public/logo-lockup.svg"), "base64");

/** Default sharing image for every page. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 40, background: "#f5f4ee", color: "#1a1a1a" }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", border: "2px solid #c0bfba", padding: "0 64px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;base64,${lockup}`} width={310} height={340} alt="" />
          <div style={{ display: "flex", flex: 1, marginLeft: 72, fontSize: 68, lineHeight: 1.1, letterSpacing: "-0.03em" }}>
            {SITE.tagline}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
