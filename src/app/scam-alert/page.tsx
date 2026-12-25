import { ArrowRight, ShieldAlert, TriangleAlert } from "lucide-react";
import { ScamProviderList } from "@/components/scam-provider-list";
import { PageHeading, SectionLinks } from "@/components/page-heading";
import { loadScam } from "@/lib/content";

export const metadata = {
  title: "Scam alert for IIT Madras BS students",
  description: "How fake internship and training offers reach IIT Madras BS students, how to spot them, and what to do if you have already paid.",
};

function html(value: string) {
  return value.replace(/<script[\s\S]*?<\/script>/gi, "");
}

const actionStyle = "inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium hover:bg-hover";

export default function ScamPage() {
  const data = loadScam();
  const { callout, paid_callout: paidCallout, sections } = data;
  return (
    <div>
      <PageHeading title={data.title} description={data.sub} />
      <SectionLinks label="On this page" wrap items={sections.map((section) => ({ href: `#${section.id}`, label: section.short }))} />
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <section className="panel flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
          <div className="shrink-0 rounded-xl bg-hover p-2 text-muted">
            <ShieldAlert aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">{callout.title}</h2>
            <p className="mt-1.5 max-w-prose text-sm leading-6 text-muted">{callout.text}</p>
            <a href={callout.url} className={`mt-3 ${actionStyle}`}>
              {callout.label}<ArrowRight aria-hidden="true" className="size-3.5" />
            </a>
          </div>
        </section>
        {paidCallout && (
          <section className="panel flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
            <div className="shrink-0 rounded-xl bg-hover p-2 text-muted">
              <TriangleAlert aria-hidden="true" className="size-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{paidCallout.title}</h2>
              <p className="mt-1.5 max-w-prose text-sm leading-6 text-muted">{paidCallout.text}</p>
              <a href={paidCallout.url} className={`mt-3 ${actionStyle}`}>
                {paidCallout.label}<ArrowRight aria-hidden="true" className="size-3.5" />
              </a>
            </div>
          </section>
        )}
      </div>

      <div className="mt-7 space-y-8 sm:mt-9 sm:space-y-10">
        <div className="max-w-prose space-y-3 text-sm leading-relaxed text-muted sm:text-base">
          {data.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        {sections.map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-24 border-t border-line pt-5">
            <h2 id={`${section.id}-title`} className="text-2xl font-semibold sm:text-3xl">{section.title}</h2>
            {section.intro && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">{section.intro}</p>}
            {section.type === "cards" && (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {section.cards.map((card) => (
                  <li key={card.title} className="panel p-4">
                    <h3 className="font-sans text-base font-semibold">{card.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{card.text}</p>
                  </li>
                ))}
              </ul>
            )}
            {section.type === "steps" && (
              <>
                <ol className="panel mt-4 list-decimal py-1 pl-10 pr-4 text-sm leading-relaxed sm:pr-5">
                  {section.steps.map((step) => (
                    <li key={step} className="border-b border-line py-3 pl-1 last:border-b-0 marker:font-semibold marker:text-heading [&_a]:break-words [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2" dangerouslySetInnerHTML={{ __html: html(step) }} />
                  ))}
                </ol>
                {section.actions && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {section.actions.filter((action) => action.url !== "mail:contact").map((action) => (
                      <a key={action.url} href={action.url} className={actionStyle} target="_blank" rel="noreferrer">
                        {action.label}
                      </a>
                    ))}
                  </div>
                )}
              </>
            )}
            {section.type === "providers" && <ScamProviderList providers={section.items} />}
          </section>
        ))}
      </div>
    </div>
  );
}
