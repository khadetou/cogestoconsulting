import { ArrowRight, Check, Download, Mail, MapPin, Phone, Sprout } from "lucide-react"
import type { ReactNode } from "react"

import { PageLayout } from "@/components/layout"
import { fsrpContent as content, fsrpFormUrl } from "@/lib/fsrp-content"
import { contact } from "@/lib/site-data"
import { cn } from "@/lib/utils"

/* Green always stands for the money the FSRP brings; sand and navy stand for the applicant's share and the credit. */
const sourceColors = ["bg-[#c8b58f]", "bg-primary", "bg-[#1c6b3c]"]

export function FsrpProgramPage() {
  const { headings } = content

  return (
    <PageLayout>
      <section className="inner-hero overflow-hidden text-white">
        <div className="site-container grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-base font-semibold text-[#d8ceb9]">{content.eyebrow}</p>
            <h1 className="mt-5 max-w-4xl font-heading text-4xl leading-tight font-semibold tracking-tight text-white sm:text-6xl">
              {content.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/76">{content.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <FormButton />
              <a
                className="inline-flex items-center rounded-full border border-white/24 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
                href="#conditions"
              >
                {headings.conditions}
              </a>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-[540px] grid-cols-2 gap-3 sm:gap-4 lg:mr-0">
            {content.heroPhotos.map((photo, index) => (
              <a
                className={cn(
                  "group relative block overflow-hidden rounded-[26px] border border-white/14",
                  index === 1 && "translate-y-6 sm:translate-y-10"
                )}
                href="#filieres"
                key={photo.label}
              >
                <img
                  alt={photo.alt}
                  className={cn("aspect-[3/4] w-full object-cover", index === 0 ? "object-[62%_50%]" : "object-[42%_50%]")}
                  fetchPriority="high"
                  src={photo.src}
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0c1422]/90 to-transparent px-4 pt-12 pb-4 font-heading text-lg font-semibold text-white">
                  {photo.label}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-white">
        <dl className="site-container grid grid-cols-2 lg:grid-cols-4">
          {content.figures.map((figure, index) => (
            <div
              className={cn(
                "flex flex-col-reverse justify-end gap-2 border-border py-7 sm:py-9 lg:px-7 lg:first:pl-0",
                index % 2 === 1 ? "border-l pl-5" : "pr-5",
                index > 1 && "border-t lg:border-t-0",
                index === 2 && "lg:border-l"
              )}
              key={figure.label}
            >
              <dt className="text-sm leading-6 text-muted-foreground">{figure.label}</dt>
              <dd className="font-heading text-[2.1rem] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap text-foreground sm:text-[2.9rem]">
                {figure.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-b border-border bg-white py-4">
        <nav aria-label="Sommaire de la page" className="site-container flex gap-2 overflow-x-auto pb-1">
          {content.menu.map((item) => (
            <a
              className="shrink-0 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </section>

      <Section id="programme">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-16">
          <div>
            <h2 className="section-title text-balance">{headings.about}</h2>
            <div className="mt-7 space-y-5">
              {content.about.map((paragraph) => (
                <Prose key={paragraph}>{paragraph}</Prose>
              ))}
            </div>
          </div>
          <aside className="overflow-hidden rounded-[28px] border border-border bg-white">
            <div className="p-6 sm:p-8">
              <h3 className="font-heading text-2xl leading-tight tracking-[-0.03em] text-balance">{content.problem.title}</h3>
              <p className="mt-4 leading-7 text-muted-foreground">{content.problem.text}</p>
            </div>
            <p className="bg-[#1c6b3c] p-6 text-lg leading-8 text-white sm:p-8">
              <strong>{content.problem.solutionLabel}</strong> {content.problem.solution}
            </p>
          </aside>
        </div>
      </Section>

      <Section className="bg-[#f5f2ec]" id="zones">
        <h2 className="section-title max-w-4xl text-balance">{headings.zones}</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <Prose>{content.zones.lead}</Prose>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {content.regions.map((region) => {
                const isCogesto = content.cogestoRegions.includes(region)

                return (
                  <li
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[0.95rem] font-semibold",
                      isCogesto ? "bg-primary text-white" : "border border-[#ddd4c3] bg-white text-foreground"
                    )}
                    key={region}
                  >
                    {isCogesto ? <MapPin aria-hidden="true" className="size-4 text-[#d8ceb9]" /> : null}
                    {region}
                  </li>
                )
              })}
            </ul>
            <p className="mt-7 border-l-4 border-primary pl-5 text-lg leading-8 font-semibold text-foreground">
              {content.zones.cogesto}
            </p>
          </div>
          <div className="space-y-5">
            {content.zones.paragraphs.map((paragraph) => (
              <Prose key={paragraph}>{paragraph}</Prose>
            ))}
          </div>
        </div>
      </Section>

      <Section id="financement">
        <h2 className="section-title max-w-4xl text-balance">{headings.funding}</h2>
        <Prose className="mt-6 max-w-3xl">{content.funding}</Prose>
        <ol className="mt-9 grid gap-3 lg:grid-cols-3 lg:gap-1.5">
          {content.sources.map((source, index) => (
            <li className="flex gap-4 lg:block" key={source.title}>
              <span
                aria-hidden="true"
                className={cn(
                  "w-3 shrink-0 rounded-full lg:block lg:h-4 lg:w-full lg:rounded-none",
                  index === 0 && "lg:rounded-l-full",
                  index === 2 && "lg:rounded-r-full",
                  sourceColors[index]
                )}
              />
              <div className="py-3 lg:py-6 lg:pr-8">
                <h3 className="font-heading text-xl leading-tight tracking-[-0.03em]">
                  {index + 1}. {source.title}
                </h3>
                <p className="mt-3 leading-7 text-muted-foreground">{source.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <h3 className="mt-14 font-heading text-2xl leading-tight tracking-[-0.03em] text-balance sm:text-3xl">{headings.entries}</h3>
        <ul className="mt-6 grid gap-6 border-t border-border pt-6 lg:grid-cols-2 lg:gap-14">
          {content.entries.map((entry) => (
            <li key={entry.title}>
              <p className="text-lg leading-7 font-bold text-foreground">{entry.title}</p>
              <p className="mt-2 leading-7 text-muted-foreground">{entry.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section className="bg-[#f5f2ec]" id="beneficiaires">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="section-title text-balance">{headings.applicants}</h2>
            <CheckList className="mt-7" items={content.applicants} />
            <p className="mt-8 rounded-[22px] bg-[#1c6b3c] p-6 text-lg leading-8 text-white">
              <strong className="block">{content.bonus.title}</strong>
              {content.bonus.text}
            </p>
          </div>
          <div className="scroll-mt-28" id="filieres">
            <h3 className="font-heading text-2xl leading-tight tracking-[-0.03em] text-balance sm:text-3xl">{headings.sectors}</h3>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {content.sectors.map((sector) => (
                <article className="rounded-[24px] border border-[#ddd4c3] bg-white p-6 sm:p-8" key={sector.name}>
                  <h4 className="font-semibold text-[#776747]">{sector.name}</h4>
                  <p className="mt-3 font-heading text-[1.35rem] leading-[1.6] tracking-[-0.03em] text-foreground">
                    {sector.items.join(", ")}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="guichets">
        <h2 className="section-title max-w-4xl text-balance">{headings.windows}</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-14">
          <Prose>{content.windowsIntro}</Prose>
          <Prose className="border-l-4 border-[#c8b58f] pl-5">{content.windowsNote}</Prose>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {content.windows.map((item) => (
            <article
              className="grid content-start rounded-[28px] border border-border bg-white p-6 sm:p-8 lg:row-span-5 lg:grid-rows-subgrid lg:gap-0"
              key={item.name}
            >
              <h3 className="font-heading text-2xl font-semibold tracking-[-0.03em]">
                {item.name}
                <span className="mt-1.5 block font-sans text-base font-semibold tracking-normal text-[#776747]">
                  {item.size}
                </span>
              </h3>
              <WindowRow label="Coût total du projet">
                <span className="font-semibold text-foreground">{item.cost}</span>
              </WindowRow>
              <WindowRow label="Subvention FCP" swatch="bg-[#1c6b3c]">
                <span className="block font-heading text-[1.35rem] leading-snug font-semibold tracking-[-0.03em] text-[#1c6b3c]">
                  {item.grant} ({item.share}&nbsp;%)
                </span>
                <ShareBar bonus={item.bonus?.share} share={item.share} />
                {item.bonus ? <span className="mt-3 block">{item.bonus.text}</span> : null}
              </WindowRow>
              <WindowRow label="Votre apport" swatch="bg-[#c8b58f]">{item.contribution}</WindowRow>
              <WindowRow label="Pour qui&nbsp;?">{item.audience}</WindowRow>
            </article>
          ))}
        </div>
      </Section>

      <Section className="bg-primary text-white" id="conditions">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <h2 className="section-title text-balance text-white">{headings.conditions}</h2>
          <ul className="divide-y divide-white/14 border-y border-white/14">
            {content.conditions.map((condition) => (
              <li className="flex gap-4 py-5 text-[1.05rem] leading-7 text-white/80" key={condition}>
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-[#d8ceb9]" />
                <span>
                  <Bold strongClassName="text-white">{condition}</Bold>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="postuler">
        <h2 className="section-title max-w-4xl text-balance">{headings.steps}</h2>
        <ol className="mt-10 grid lg:grid-cols-4 lg:gap-8">
          <Step index={1} title={content.steps.first.title}>
            {content.steps.first.before}{" "}
            <a
              className="font-bold break-words text-primary underline decoration-[#978360] underline-offset-4"
              href={fsrpFormUrl}
              rel="noreferrer"
              target="_blank"
            >
              financement.fsrp.sn/
              <wbr />
              fsrp/formulaire
            </a>
            . {content.steps.first.after}
          </Step>
          {content.steps.next.map((step, index) => (
            <Step index={index + 2} isLast={index === content.steps.next.length - 1} key={step.title} title={step.title}>
              {step.text}
            </Step>
          ))}
        </ol>

        <div className="mt-12 grid gap-8 rounded-[28px] bg-[#f5f2ec] p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-14">
          <div>
            <h3 className="font-heading text-2xl leading-tight tracking-[-0.03em] text-balance">{headings.offices}</h3>
            <ul className="mt-5 grid gap-4 lg:grid-cols-2 lg:gap-10">
              {content.offices.map((office) => (
                <li className="leading-7 text-muted-foreground" key={office.sector}>
                  <strong className="text-foreground">{office.sector}</strong> {office.text}
                </li>
              ))}
            </ul>
          </div>
          <FormButton dark />
        </div>
      </Section>

      <Section className="bg-white" id="objectifs">
        <h2 className="section-title max-w-4xl text-balance">{headings.results}</h2>
        <div className="mt-9 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="self-start rounded-[28px] bg-primary p-6 text-white sm:p-8">
            <Sprout aria-hidden="true" className="size-8 text-[#d8ceb9]" />
            <h3 className="mt-5 font-heading text-2xl tracking-[-0.03em]">{headings.objective}</h3>
            <p className="mt-4 text-lg leading-8 text-white/80">{content.objective}</p>
          </div>
          <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {content.results.map((result) => (
              <li className="border-t border-border pt-5 leading-7 text-muted-foreground" key={result.strong}>
                <strong className="text-foreground">{result.strong}</strong>
                {result.text.startsWith(",") ? "" : " "}
                {result.text}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section className="bg-[#f5f2ec]" id="accompagnement">
        <h2 className="section-title max-w-4xl text-balance">{headings.support}</h2>
        <Prose className="mt-6 max-w-3xl">{content.facilitator}</Prose>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {content.axes.map((axis) => (
            <article className="rounded-[24px] border border-[#ddd4c3] bg-white p-6 sm:p-7" key={axis.label}>
              <p className="font-semibold text-[#776747]">{axis.label}</p>
              <h3 className="mt-2 font-heading text-xl leading-tight font-semibold tracking-[-0.03em]">{axis.title}</h3>
              <p className="mt-4 leading-7 text-muted-foreground">{axis.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 grid gap-7 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <h3 className="font-heading text-2xl leading-tight tracking-[-0.03em] text-balance sm:text-3xl">{headings.firms}</h3>
            <Prose className="mt-5">{content.firmsIntro}</Prose>
          </div>
          <ul className="divide-y divide-[#ddd4c3] self-center border-y border-[#ddd4c3]">
            {content.firms.map((firm) => (
              <li className="py-4 font-heading text-xl font-semibold tracking-[-0.03em] sm:text-2xl" key={firm.name}>
                {firm.name}{" "}
                {firm.role ? (
                  <span className="font-sans text-base font-medium tracking-normal text-[#776747]">{firm.role}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="cadre">
        <h2 className="section-title max-w-4xl text-balance">{headings.framework}</h2>
        <dl className="mt-9 border-t border-border">
          {content.framework.map((item) => (
            <div className="grid gap-1.5 border-b border-border py-5 lg:grid-cols-[0.38fr_0.62fr] lg:gap-10" key={item.term}>
              <dt className="font-bold text-foreground">{item.term}</dt>
              <dd className="leading-7 text-muted-foreground first-letter:uppercase">{item.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section className="bg-white" id="affiches">
        <h2 className="section-title max-w-4xl text-balance">{headings.posters}</h2>
        <div className="mt-9 grid gap-8 md:grid-cols-2">
          {content.posters.map((poster) => (
            <figure key={poster.file}>
              <a className="block overflow-hidden rounded-[20px] border border-border" href={poster.file} rel="noreferrer" target="_blank">
                <img alt={poster.alt} className="h-auto w-full" height={poster.height} loading="lazy" src={poster.preview} width={760} />
              </a>
              <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-heading text-lg font-semibold tracking-[-0.03em]">{poster.title}</span>
                <a
                  aria-label={`Télécharger l’affiche, ${poster.title}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:border-primary"
                  download
                  href={poster.file}
                >
                  <Download aria-hidden="true" className="size-4" />
                  Télécharger l’affiche
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section className="bg-[#f5f2ec]" id="contacts">
        <h2 className="section-title max-w-4xl text-balance">{headings.contacts}</h2>
        <div className="mt-9 grid gap-5 lg:grid-cols-3">
          {content.contacts.map((person) => (
            <article className="flex flex-col rounded-[24px] border border-[#ddd4c3] bg-white p-6 sm:p-7" key={person.email}>
              <h3 className="font-heading text-xl leading-tight font-semibold tracking-[-0.03em]">{person.name}</h3>
              <p className="mt-2 mb-6 leading-6 text-muted-foreground">{person.role}</p>
              <ContactLinks email={person.email} phone={person.phone} />
            </article>
          ))}
        </div>
        <div className="mt-5 grid gap-6 rounded-[24px] bg-primary p-6 text-white sm:p-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center lg:gap-14">
          <div>
            <h3 className="font-heading text-2xl tracking-[-0.03em]">{headings.office}</h3>
            <p className="mt-4 leading-7 text-white/80">
              <strong className="text-white">Adresse&nbsp;:</strong> {content.office.address}
            </p>
          </div>
          <ContactLinks dark email={contact.email} phone={content.office.phone} />
        </div>
      </Section>
    </PageLayout>
  )
}

function Section({ children, className, id }: { children: ReactNode; className?: string; id: string }) {
  return (
    <section className={cn("scroll-mt-4 py-16 sm:py-24", className)} id={id}>
      <div className="site-container">{children}</div>
    </section>
  )
}

function FormButton({ dark = false }: { dark?: boolean }) {
  return (
    <a
      className={cn(
        "inline-flex items-center justify-center gap-3 rounded-full px-6 py-3.5 text-base font-bold transition-transform hover:-translate-y-0.5",
        dark ? "bg-primary text-white" : "bg-white text-primary"
      )}
      href={fsrpFormUrl}
      rel="noreferrer"
      target="_blank"
    >
      Déposer mon dossier en ligne
      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
    </a>
  )
}

function Prose({ children, className }: { children: string; className?: string }) {
  return (
    <p className={cn("text-[1.05rem] leading-8 text-muted-foreground", className)}>
      <Bold>{children}</Bold>
    </p>
  )
}

/* Renders the **bold** marks used in the content file. */
function Bold({ children, strongClassName = "text-foreground" }: { children: string; strongClassName?: string }) {
  return children.split("**").map((part, index) =>
    index % 2 === 1 ? (
      <strong className={strongClassName} key={part}>
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function CheckList({ className, items }: { className?: string; items: Array<string> }) {
  return (
    <ul className={cn("space-y-4", className)}>
      {items.map((item) => (
        <li className="flex gap-3.5 text-[1.05rem] leading-7 text-foreground" key={item}>
          <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-[#1c6b3c]" />
          {item}
        </li>
      ))}
    </ul>
  )
}

function WindowRow({ children, label, swatch }: { children: ReactNode; label: string; swatch?: string }) {
  return (
    <div className="mt-5 border-t border-border pt-5 leading-7 text-muted-foreground">
      <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#776747]">
        {swatch ? <span aria-hidden="true" className={cn("size-2.5 rounded-full", swatch)} /> : null}
        {label}
      </p>
      {children}
    </div>
  )
}

function ShareBar({ bonus, share }: { bonus?: number; share: number }) {
  return (
    <span aria-hidden="true" className="relative mt-3 block h-3 overflow-hidden rounded-full bg-[#c8b58f]">
      {bonus ? <span className="absolute inset-y-0 left-0 bg-[#7fb08f]" style={{ width: `${bonus}%` }} /> : null}
      <span className="absolute inset-y-0 left-0 bg-[#1c6b3c]" style={{ width: `${share}%` }} />
    </span>
  )
}

function Step({
  children,
  index,
  isLast = false,
  title,
}: {
  children: ReactNode
  index: number
  isLast?: boolean
  title: string
}) {
  return (
    <li className="relative flex gap-5 pb-9 last:pb-0 lg:block lg:pb-0">
      {isLast ? null : (
        <span
          aria-hidden="true"
          className="absolute top-12 bottom-0 left-6 w-px bg-[#d8ceb9] lg:top-6 lg:right-[-2rem] lg:bottom-auto lg:left-12 lg:h-px lg:w-auto"
        />
      )}
      <span className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-white">
        {index}
      </span>
      <div className="min-w-0 pt-2.5 lg:pt-6">
        <h3 className="font-heading text-xl leading-tight font-semibold tracking-[-0.03em]">{title}</h3>
        <p className="mt-3 leading-7 text-muted-foreground">{children}</p>
      </div>
    </li>
  )
}

function ContactLinks({ dark = false, email, phone }: { dark?: boolean; email: string; phone: string }) {
  const iconClassName = cn("size-5 shrink-0", dark ? "text-[#d8ceb9]" : "text-[#776747]")

  return (
    <div className={cn("mt-auto grid gap-1 font-semibold", dark ? "text-white" : "text-foreground")}>
      <a className="inline-flex min-h-11 items-center gap-3 underline-offset-4 hover:underline" href={`tel:+221${phone.replace(/\s/g, "")}`}>
        <Phone aria-hidden="true" className={iconClassName} />
        {phone}
      </a>
      <a className="inline-flex min-h-11 items-center gap-3 break-all underline-offset-4 hover:underline" href={`mailto:${email}`}>
        <Mail aria-hidden="true" className={iconClassName} />
        {email}
      </a>
    </div>
  )
}
