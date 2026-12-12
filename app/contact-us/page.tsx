import Link from "next/link";
import { getPage } from "@/lib/queries";
import { PageHeader } from "@/components/PageHeader";
import { Prose } from "@/components/Prose";
import { JsonLd } from "@/components/JsonLd";
import { graph, pageMeta, webPageLd } from "@/lib/seo";
import { ContactForm } from "./ContactForm";

export const metadata = pageMeta({
  title: "Contact PKL Schedule: Corrections, Questions, Tips",
  description: "Contact the PKL Schedule team to report an error, suggest a correction, ask about the site or discuss partnerships. We reply within three working days.",
  path: "/contact-us/",
});

export default async function ContactPage() {
  const p = await getPage("contact-us");
  return (
    <>
      <PageHeader title="Contact PKL Schedule" crumbs={[{ name: "Home", path: "/" }, { name: "Contact Us", path: "/contact-us/" }]} intro="Found an error, have a question or want to suggest a story? Send us a message." />
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
        <ContactForm />
        <aside className="space-y-4 text-sm">
          {p && <div className="card p-5"><Prose md={p.body} className="prose-sm" /></div>}
          <div className="card p-5"><p className="font-bold">Reporting a correction?</p><p className="mt-1 text-slate-600">Include the page address and what should change, with a source if you have one. See the <Link className="link" href="/corrections-policy/">corrections policy</Link>.</p></div>
        </aside>
      </div>
      <JsonLd data={graph(webPageLd({ path: "/contact-us/", title: "Contact PKL Schedule", description: "Contact form.", type: "ContactPage" }))} />
    </>
  );
}
