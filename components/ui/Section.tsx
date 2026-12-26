import type { SectionId } from "@/content";

type Props = {
  id: SectionId;
  title: string;
  /** One line under the title. Optional. */
  intro?: string;
  children: React.ReactNode;
  className?: string;
};

/** Every non-hero section. data-build-id is the build-script target. */
export function Section({ id, title, intro, children, className = "" }: Props) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      data-build-id={id}
      aria-labelledby={headingId}
      className={`relative mx-auto w-full max-w-[1280px] px-5 py-24 md:px-10 md:py-32 ${className}`}
    >
      <header className="mb-12 grid gap-4 md:mb-16 md:grid-cols-12">
        <h2
          id={headingId}
          data-build-id={headingId}
          className="display text-4xl text-ink md:col-span-5 md:text-5xl"
        >
          {title}
        </h2>
        {intro ? (
          <p className="max-w-[52ch] self-end text-ink-dim md:col-span-6 md:col-start-7">{intro}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
