import { ImageResponse } from "next/og";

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
        backgroundColor: "#faf9f6",
        border: "1px solid #e6e5e0",
        padding: "72px 80px",
        color: "#141517",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "8px",
            backgroundColor: "#141517",
            color: "#faf9f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            fontWeight: 700,
          }}
        >
          W
        </div>
        <span
          style={{
            fontSize: "20px",
            color: "#60646c",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          widodo.my.id
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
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
            fontSize: "32px",
            color: "#3f3f46",
            fontWeight: 500,
          }}
        >
          Backend Developer
        </div>
        <div
          style={{
            fontSize: "22px",
            color: "#60646c",
            maxWidth: "880px",
            lineHeight: 1.45,
          }}
        >
          Scalable backend systems, production APIs, engineering portfolio, and
          technical notes.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "24px",
          fontSize: "18px",
          color: "#60646c",
          borderTop: "1px solid #e6e5e0",
          paddingTop: "24px",
        }}
      >
        <span>NestJS</span>
        <span>·</span>
        <span>PostgreSQL</span>
        <span>·</span>
        <span>Prisma</span>
        <span>·</span>
        <span>Redis</span>
        <span>·</span>
        <span>Docker</span>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
