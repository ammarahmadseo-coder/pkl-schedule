import { ImageResponse } from "next/og";

export const runtime = "edge";

/**
 * Fallback social image for pages without a pre-generated graphic
 * (for example, articles created in the admin panel). Uses the supplied
 * PKLSchedule logo from /images/brand/logo.png.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const title = (url.searchParams.get("title") ?? "PKL Schedule").slice(0, 120);
  const logo = `${url.origin}/images/brand/logo.png`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(180deg,#10182B,#17233D)", color: "#fff", padding: 60, fontFamily: "sans-serif" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={260} height={84} alt="" />
        <div style={{ fontSize: title.length > 60 ? 54 : 64, fontWeight: 800, lineHeight: 1.12, maxWidth: 1060 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 22, color: "#CBD5E1" }}>pklschedule.org</div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 14, background: "#F47721" }} />
      </div>
    ),
    { width: 1200, height: 628 },
  );
}
