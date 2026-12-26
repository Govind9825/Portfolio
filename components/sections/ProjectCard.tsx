import type { Project } from "@/content";

type Props = { project: Project; rank: number; brief: boolean };

/** Featured projects span two columns and show more. Size encodes importance. */
export function ProjectCard({ project, rank, brief }: Props) {
  const wide = project.featured && !brief;
  return (
    <article
      data-project-id={project.id}
      aria-labelledby={`p-${project.id}`}
      className={`group relative flex flex-col rounded-lg border border-rule bg-panel/80 p-6 transition-colors duration-200 hover:border-ink-dim/60 md:p-8 ${
        wide ? "lg:col-span-2" : ""
      }`}
    >
      <div className="mb-6 flex items-baseline justify-between gap-4 text-sm text-ink-dim">
        <span>{project.role}</span>
        <span>{project.year}</span>
      </div>
      <h3
        id={`p-${project.id}`}
        className={`display text-ink ${wide ? "text-3xl md:text-4xl" : "text-2xl md:text-3xl"}`}
      >
        {project.title}
      </h3>
      <p className="mt-4 max-w-[52ch] text-ink">{project.summary}</p>
      {!brief && (
        <>
          <p className="mt-3 max-w-[60ch] text-ink-dim">{project.detail}</p>
          <ul className="mt-6 space-y-1 text-sm text-ink-dim">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-signal" />
                {h}
              </li>
            ))}
          </ul>
        </>
      )}
      <ul className="mt-auto flex flex-wrap gap-2 pt-8" aria-label="Tech stack">
        {project.stack.map((s) => (
          <li key={s} className="rounded border border-rule px-2 py-0.5 text-xs text-ink-dim">
            {s}
          </li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <div className="mt-6 flex gap-4 text-sm">
          {project.links.map((l) => (
            <a key={l.href} href={l.href} className="text-signal underline-offset-4 hover:underline">
              {l.label}
            </a>
          ))}
        </div>
      )}
      <span className="sr-only">Rank {rank}</span>
    </article>
  );
}
