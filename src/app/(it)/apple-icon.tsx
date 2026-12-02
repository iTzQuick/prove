import { ImageResponse } from "next/og";

/** Icona per la schermata Home di iOS (180×180): stesso disegno di icon.svg. */

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#0F1116",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 41,
          top: 41,
          width: 82,
          height: 82,
          borderRadius: 9999,
          border: "20px solid #F4F2ED",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 110,
          width: 39,
          height: 39,
          backgroundColor: "#D8FF43",
        }}
      />
    </div>,
    size,
  );
}
