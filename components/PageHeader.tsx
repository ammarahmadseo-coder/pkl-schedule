import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { breadcrumbLd, graph } from "@/lib/seo";
import { bannerFor } from "@/lib/banners";
import { BannerImage } from "./BannerImage";

export function PageHeader({ title, intro, crumbs, eyebrow, children }: { title: string; intro?: React.ReactNode; crumbs: Crumb[]; eyebrow?: string; children?: React.ReactNode }) {
  // Section pages with a supplied banner illustration show it beside the heading.
  const path = crumbs[crumbs.length - 1]?.path ?? "";
  const banner = bannerFor(path);
  // On leaderboard and record pages the table is the reason for the visit: phones skip the banner.
  const dataPage = /^\/(stats|records)\/./.test(path);
  const text = (
    <>
      <Breadcrumbs items={crumbs} />
      {eyebrow && <p className="eyebrow mt-5">{eyebrow}</p>}
      <h1 className="mt-2 max-w-4xl text-3xl font-extrabold leading-tight text-slate-950 sm:text-4xl lg:text-5xl">{title}</h1>
      {intro && <div className="mt-4 max-w-3xl text-base leading-7 text-slate-700 sm:text-lg">{intro}</div>}
      {children}
    </>
  );
  return (
    <header className="relative overflow-hidden border-b border-slate-200 bg-white text-slate-950">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(244,119,33,0.10),transparent_55%)]" />
      <div aria-hidden className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(90deg,#eef1f5_1px,transparent_1px),linear-gradient(#eef1f5_1px,transparent_1px)] [background-size:48px_48px]" />
      {banner ? (
        <div className="container-x relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1fr_minmax(0,560px)]">
          <div className="min-w-0">{text}</div>
          <div className={dataPage ? "hidden lg:block" : undefined}><BannerImage banner={banner} priority desktopOnly={dataPage} /></div>
        </div>
      ) : (
        <div className="container-x relative py-10 sm:py-14">{text}</div>
      )}
      <JsonLd data={graph(breadcrumbLd(crumbs))} />
    </header>
  );
}
