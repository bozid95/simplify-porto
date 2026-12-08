import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Widodo — Backend Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#0a0a0c",
        backgroundImage:
          "radial-gradient(circle at 85% 15%, rgba(59, 130, 246, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.14), transparent 45%)",
        padding: "72px 80px",
        color: "#fafafa",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            backgroundColor: "#fafafa",
            color: "#0a0a0c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "26px",
            fontWeight: 800,
          }}
        >
          W
        </div>
        <span
          style={{
            fontSize: "22px",
            color: "#a1a1aa",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          widodo.my.id
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            fontSize: "68px",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.08,
          }}
        >
          Widodo
        </div>
        <div
          style={{
            fontSize: "34px",
            color: "#d4d4d8",
            fontWeight: 500,
          }}
        >
          Backend Developer &amp; Systems Engineer
        </div>
        <div
          style={{
            fontSize: "22px",
            color: "#a1a1aa",
            maxWidth: "880px",
            lineHeight: 1.45,
          }}
        >
          Scalable backend systems, production APIs, engineering portfolio, and
          technical notes.
        </div>
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        {["NestJS", "Go", "PostgreSQL", "Redis", "Docker"].map((tech) => (
          <div
            key={tech}
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.16)",
              backgroundColor: "rgba(255,255,255,0.06)",
              fontSize: "18px",
              color: "#e4e4e7",
            }}
          >
            {tech}
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
    },
  );
}
