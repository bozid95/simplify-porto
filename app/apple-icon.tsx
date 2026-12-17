import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0a0f1c",
        color: "#f9fafb",
        fontSize: "96px",
        fontWeight: 700,
        fontFamily: "sans-serif",
        borderRadius: "36px",
      }}
    >
      W
    </div>,
    {
      ...size,
    },
  );
}
