import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "Gita Quiz — Shrimad Bhagavad Gita Quiz (20 December 2026)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFF3D4",
          padding: "64px 72px",
          borderTop: "14px solid #82180E",
          borderBottom: "14px solid #E2A134",
          color: "#2B130B",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "12px",
              backgroundColor: "#82180E",
              border: "2px solid #E2A134",
              color: "#FFFDF7",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            Gita Quiz · IYF VGEC
          </div>
          <div style={{ fontSize: "22px", color: "#6A3F29", fontWeight: 600 }}>
            20 December 2026 · Gita Jayanti 2026
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#82180E",
              fontFamily: "Georgia, serif",
            }}
          >
            Gita Jayanti - 2026 Quiz Competition.
          </div>
          <div
            style={{
              fontSize: "27px",
              lineHeight: 1.4,
              color: "#4A2A1B",
            }}
          >
            Organized by Ignited Youth Forum (VGEC) &amp; Vivekananda Kendra, Karnavati Vibhag.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {[
            "Adhyay: 3, 4, 6, 7, 12, 17",
            "10:00 AM – 4:00 PM IST",
            "15 Min Limit",
          ].map((item) => (
            <div
              key={item}
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                backgroundColor: "#FFFDF6",
                border: "1.5px solid #E0B263",
                fontSize: "21px",
                fontWeight: 600,
                color: "#82180E",
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
