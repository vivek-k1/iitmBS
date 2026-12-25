import { loadLinks } from "@/lib/content";
import { PageHeading, SectionLinks } from "@/components/page-heading";
import { ResourceStatus, ResourceStatusProvider } from "@/components/resource-status";

export const metadata = {
  title: "Important links for IIT Madras BS students",
  description: "Official portals, documents, forums and communities for IIT Madras BS students, collected on one page.",
};

export default function LinksPage() {
  const data = loadLinks();
  const urls = data.groups.flatMap((group) => group.items.flatMap((item) => item.links?.map((link) => link.url) || []));
  return (
    <ResourceStatusProvider urls={urls}>
      <PageHeading title="Important links" description={data.intro} />
      <SectionLinks label="Link groups" wrap items={data.groups.map((group) => ({ href: `#${group.id}`, label: group.title }))} />
      <div className="mt-5 space-y-6">
        {data.groups.map((group) => (
          <section key={group.id} id={group.id} className="scroll-mt-24">
            <h2 className="text-2xl">{group.title}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const links = item.links || [];
                const primary = links[0];
                const extra = links.length > 1 ? links.filter((link) => link.label.toLowerCase() !== "open") : [];
                return (
                  <li key={item.title} className={`panel relative flex flex-col p-4 transition-colors ${primary ? "hover:border-accent hover:bg-hover" : ""}`}>
                    {primary ? (
                      <a href={primary.url} target="_blank" rel="noreferrer" className="font-medium text-ink after:absolute after:inset-0 after:rounded-[18px] after:content-['']">{item.title}</a>
                    ) : <p className="font-medium text-ink">{item.title}</p>}
                    {item.desc && <p className="mt-1 text-sm text-muted">{item.desc}</p>}
                    {primary && <ResourceStatus url={primary.url} auth={primary.auth ?? item.auth} />}
                    {(extra.length > 0 || item.src === "official") && (
                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-3 text-sm">
                        {item.src === "official" && <span className="mono text-[11px] uppercase tracking-wide text-muted">Official</span>}
                        {extra.map((link) => (
                          <span key={link.url + link.label} className="inline-flex flex-wrap items-center gap-1">
                            <a href={link.url} className="relative z-10 text-accent hover:underline" target="_blank" rel="noreferrer">{link.label}</a>
                            {link.url !== primary?.url && <ResourceStatus url={link.url} auth={link.auth ?? item.auth} />}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </ResourceStatusProvider>
  );
}
