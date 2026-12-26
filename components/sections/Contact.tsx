import type { Profile } from "@/content";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export function Contact({ profile }: { profile: Profile }) {
  return (
    <Section id="contact" title="Get in touch">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="max-w-[44ch] text-lg text-ink-dim">
            Hiring, collaborating, or curious how the agents on this page work? Email is fastest.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="display mt-8 inline-block break-all text-3xl text-ink underline decoration-signal decoration-2 underline-offset-8 transition-colors hover:text-signal md:text-4xl"
          >
            {profile.email}
          </a>
        </div>
        <div className="flex flex-col items-start gap-3 md:col-span-4 md:col-start-9 md:items-end md:justify-end">
          <ButtonLink href={profile.resume} download variant="signal">
            Download resume
          </ButtonLink>
          <ul className="flex gap-5 pt-2 text-sm">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="text-ink-dim hover:text-ink" rel="me noopener" target="_blank">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
