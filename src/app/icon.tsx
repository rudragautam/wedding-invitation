import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// Code-drawn icon: a gold "A" monogram on wine.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
          background: "#741f32", borderRadius: 32, border: "4px solid #c5a46d", color: "#e7d4a6", fontSize: 40, fontWeight: 700,
        }}
      >
        A
      </div>
    ),
    { ...size },
  );
}
