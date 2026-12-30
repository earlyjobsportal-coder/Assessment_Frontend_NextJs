import { Suspense } from "react";
import { ApplyJob } from "@/components/jobs/apply-job";
import { BackToJobs } from "@/components/jobs/back-to-jobs";
import { CompanyLogo } from "@/components/jobs/company-logo";
import type { GlobalJobDetail } from "@/lib/global-job";

function Paragraphs({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  return (
    <div className="space-y-3">
      {blocks.map((block) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        const bullets = lines.filter((line) => /^[-*•]\s+/.test(line));
        if (bullets.length && bullets.length === lines.length) {
          return (
            <ul key={block} className="mt-2 space-y-1">
              {bullets.map((line) => (
                <li key={line} className="ml-5 list-disc">
                  {line.replace(/^[-*•]\s+/, "")}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={block} className="mt-2">
            {lines.join(" ")}
          </p>
        );
      })}
    </div>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#0A66C2"
        d="M22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
      />
      <path
        fill="#fff"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z"
      />
    </svg>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3">
      <dt className="shrink-0 text-neutral-500">{label}</dt>
      <dd className="min-w-0 text-right font-medium wrap-anywhere text-neutral-950">{value}</dd>
    </div>
  );
}

function summaryRows(job: GlobalJobDetail) {
  const location = [job.location, job.locationNote].filter(Boolean).join(" · ");
  return [
    job.company ? { label: "Company:", value: job.company } : null,
    location ? { label: "Location:", value: location } : null,
    job.employment ? { label: "Type:", value: job.employment } : null,
    job.experience ? { label: "Experience:", value: job.experience } : null,
    job.salary ? { label: "Salary:", value: job.salary } : null,
  ].filter((row): row is { label: string; value: string } => row !== null);
}

export function GlobalJobPage({ job }: { job: GlobalJobDetail }) {
  const pay = [job.salary, job.equity].filter(Boolean).join(", ");
  const chips = [job.location, job.employment, job.mode, job.experience, job.workPolicy && job.workPolicy !== job.mode ? job.workPolicy : ""]
    .map((chip) => chip?.trim() ?? "")
    .filter((chip, index, all) => chip && all.indexOf(chip) === index);
  const summary = summaryRows(job);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="relative">
        <div className="relative z-10 mb-4 xl:absolute xl:top-0 xl:right-full xl:mb-0 xl:mr-3">
          <Suspense fallback={<span className="inline-flex size-11" />}>
            <BackToJobs />
          </Suspense>
        </div>
        <article className="rounded-2xl bg-white p-5 shadow-[0_10px_40px_rgba(23,23,23,0.06)] ring-1 ring-black/[0.05] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <CompanyLogo src={job.logoUrl} name={job.company} className="size-12 shrink-0 rounded-xl" />
              <div className="min-w-0">
                {job.company ? (
                  <p className="text-[11px] font-medium tracking-[0.14em] text-neutral-400 uppercase">{job.company}</p>
                ) : null}
                <h1 className="mt-1 text-[22px] font-medium leading-tight tracking-[-0.03em] text-neutral-950">{job.title}</h1>
                {pay ? <p className="mt-2 text-[15px] font-medium text-neutral-950">{pay}</p> : null}
              </div>
            </div>
            <ApplyJob jobId={job.id} title={job.title} open external={false} global />
          </div>
          {chips.length ? (
            <p className="mt-4 flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <span key={chip} className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-700">
                  {chip}
                </span>
              ))}
            </p>
          ) : null}
          {job.salaryNote ? <p className="mt-4 text-[13px] leading-relaxed text-neutral-600">{job.salaryNote}</p> : null}
          {job.techStack.length ? (
            <p className="mt-3 text-[13px] leading-relaxed text-neutral-600">{job.techStack.join(", ")}</p>
          ) : null}
          {job.description ? (
            <div className="mt-5 text-[14px] leading-relaxed text-neutral-800">
              <Paragraphs text={job.description} />
            </div>
          ) : null}
          {job.sections.map((section) => (
            <section key={section.title} className="mt-5">
              <h2 className="text-[16px] font-medium text-neutral-950">{section.title}</h2>
              <ul className="mt-2 space-y-1 text-[14px] leading-relaxed text-neutral-800">
                {section.items.map((item) => (
                  <li key={item} className="ml-5 list-disc">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {job.visa ? (
            <section className="mt-5">
              <h2 className="text-[16px] font-medium text-neutral-950">Visa</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-neutral-800">{job.visa}</p>
            </section>
          ) : null}
          {job.companyDescription ? (
            <section className="mt-5">
              <h2 className="text-[16px] font-medium text-neutral-950">About {job.company || "the company"}</h2>
              <div className="mt-2 text-[14px] leading-relaxed text-neutral-800">
                <Paragraphs text={job.companyDescription} />
              </div>
            </section>
          ) : null}
          {job.facts.length ? (
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {job.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[12px] text-neutral-400">{fact.label}</dt>
                  <dd className="mt-0.5 text-[14px] text-neutral-800">
                    {fact.href ? (
                      <a href={fact.href} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                        {fact.value}
                      </a>
                    ) : (
                      fact.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {job.team ? (
            <section className="mt-5">
              <h2 className="text-[16px] font-medium text-neutral-950">About the team</h2>
              <div className="mt-2 text-[14px] leading-relaxed text-neutral-800">
                <Paragraphs text={job.team} />
              </div>
            </section>
          ) : null}
          {job.interview.length ? (
            <section className="mt-5">
              <h2 className="text-[16px] font-medium text-neutral-950">Interview process</h2>
              <ol className="mt-3 space-y-2">
                {job.interview.map((step, index) => (
                  <li
                    key={`${index}-${step.title}`}
                    className="flex items-start gap-3 rounded-xl bg-neutral-50 px-3 py-2.5 ring-1 ring-black/[0.04]"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-medium text-neutral-700 ring-1 ring-black/[0.06]">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium text-neutral-950">{step.title}</span>
                      {step.detail ? <span className="mt-0.5 block text-[13px] leading-5 text-neutral-500">{step.detail}</span> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </article>
        </div>
        <div className="filters-scroll flex min-w-0 flex-col gap-3 p-[5px] lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:z-20 lg:max-h-[calc(100dvh-var(--header-h)-2rem)] lg:self-start lg:overflow-y-auto">
          <aside className="min-w-0 overflow-hidden rounded-2xl bg-white p-3 shadow-[0_10px_40px_rgba(23,23,23,0.06)] ring-1 ring-black/[0.05]">
            <a
              href="https://www.linkedin.com/company/earlyjobs"
              target="_blank"
              rel="noopener noreferrer"
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#0b66c1] py-1.5 text-[13px] font-medium text-white transition hover:bg-[#0959aa]"
            >
              <LinkedInIcon />
              Join for More Updates
            </a>
            {summary.length ? (
              <>
                <h2 className="mt-3 text-base font-medium text-neutral-950">Job Summary</h2>
                <dl className="mt-3 space-y-2 text-[13px]">
                  {summary.map((row) => (
                    <SummaryRow key={row.label} label={row.label} value={row.value} />
                  ))}
                </dl>
              </>
            ) : null}
          </aside>
        </div>
      </div>
    </main>
  );
}
