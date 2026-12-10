import { ImageResponse } from "next/og";

export const runtime = "edge";

export function GET(req: Request) {
  const title = (new URL(req.url).searchParams.get("title") ?? "PKL Schedule").slice(0, 120);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#10182B", color: "#fff", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#F47721", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800 }}>P</div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>PKL Schedule</div>
        </div>
        <div style={{ fontSize: title.length > 60 ? 54 : 66, fontWeight: 800, lineHeight: 1.1, maxWidth: 1040 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#9CA3AF" }}>
          <span>pklschedule.org</span><span>Independent Pro Kabaddi coverage</span>
        </div>
        <div style={{ position: "absolute", right: 0, top: 0, width: 16, height: "100%", background: "#F47721" }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
