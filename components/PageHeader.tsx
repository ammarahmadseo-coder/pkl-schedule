import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { breadcrumbLd, graph } from "@/lib/seo";

export function PageHeader({ title, intro, crumbs, eyebrow, children }: { title: string; intro?: React.ReactNode; crumbs: Crumb[]; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-navy-900 text-white">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(244,119,33,0.28),transparent_55%)]" />
      <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(90deg,#fff_1px,transparent_1px),linear-gradient(#fff_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="container-x relative py-10 sm:py-14">
        <Breadcrumbs items={crumbs} dark />
        {eyebrow && <p className="eyebrow mt-5 text-brand-400">{eyebrow}</p>}
        <h1 className="mt-2 max-w-4xl text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">{title}</h1>
        {intro && <div className="mt-4 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">{intro}</div>}
        {children}
      </div>
      <JsonLd data={graph(breadcrumbLd(crumbs))} />
    </header>
  );
}
