import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { site } from "@/content/site";
import { ogImage } from "@/lib/seo";

/**
 * Immagine Open Graph (1200×630) servita su /og-image.png, generata una volta in fase di build
 * e indicata da tutte le pagine (vedi buildMetadata in src/lib/seo.ts).
 * I colori sono quelli della palette: next/og non legge le variabili CSS.
 */

export const dynamic = "force-static";

const palette = {
  graphite: "#0F1116",
  lime: "#D8FF43",
  warmWhite: "#F4F2ED",
  steel: "#8A9099",
};

function loadFont(file: string) {
  return readFile(join(process.cwd(), "assets/fonts", file));
}

export async function GET() {
  const [groteskMedium, groteskSemiBold, interMedium] = await Promise.all([
    loadFont("SpaceGrotesk-Medium.ttf"),
    loadFont("SpaceGrotesk-SemiBold.ttf"),
    loadFont("Inter-Medium.ttf"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        backgroundColor: palette.graphite,
        backgroundImage:
          "linear-gradient(rgba(244,242,237,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(244,242,237,0.05) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        color: palette.warmWhite,
        fontFamily: "Space Grotesk",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          fontFamily: "Inter",
          fontSize: 22,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: palette.steel,
        }}
      >
        <div style={{ width: 10, height: 10, backgroundColor: palette.lime }} />
        {site.positioning}
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "flex-end", fontSize: 156, lineHeight: 1 }}>
          <span style={{ fontWeight: 600, letterSpacing: "-0.03em" }}>QALVIO</span>
          <div
            style={{
              width: 31,
              height: 31,
              marginLeft: 16,
              marginBottom: 28,
              backgroundColor: palette.lime,
            }}
          />
          <span
            style={{
              fontWeight: 500,
              letterSpacing: "-0.02em",
              marginLeft: 25,
              color: palette.steel,
            }}
          >
            Labs
          </span>
        </div>
        <div style={{ marginTop: 36, fontSize: 52, fontWeight: 500, letterSpacing: "-0.02em" }}>
          {site.payoff}
        </div>
      </div>
    </div>,
    {
      width: ogImage.width,
      height: ogImage.height,
      fonts: [
        { name: "Space Grotesk", data: groteskMedium, weight: 500, style: "normal" },
        { name: "Space Grotesk", data: groteskSemiBold, weight: 600, style: "normal" },
        { name: "Inter", data: interMedium, weight: 500, style: "normal" },
      ],
    },
  );
}
