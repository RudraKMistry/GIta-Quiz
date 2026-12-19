import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "GitaDarshan — Shrimad Bhagavad Gita Quiz (20 December 2026)";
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
          backgroundColor: "#FFFFFF",
          padding: "64px 72px",
          borderTop: "14px solid #0F6E6A",
          borderBottom: "14px solid #D97706",
          color: "#0F172A",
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
              borderRadius: "8px",
              backgroundColor: "#0F6E6A",
              color: "#FFFFFF",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            GitaDarshan
          </div>
          <div style={{ fontSize: "22px", color: "#475569", fontWeight: 600 }}>
            20 December 2026 · Shrimad Bhagavad Gita Quiz
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#0F172A",
              fontFamily: "Georgia, serif",
            }}
          >
            Shrimad Bhagavad Gita Mahotsav Quiz.
          </div>
          <div
            style={{
              fontSize: "27px",
              lineHeight: 1.4,
              color: "#475569",
            }}
          >
            A focused 3-section assessment with instant accuracy scoring and chapter-by-chapter verse citations.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {[
            "Karma & Sankhya Yoga",
            "Bhakti & Vibhuti",
            "Three Gunas & Moksha",
          ].map((item) => (
            <div
              key={item}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                backgroundColor: "#F7F8FA",
                border: "1px solid #DCE3EA",
                fontSize: "21px",
                fontWeight: 600,
                color: "#0F6E6A",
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
