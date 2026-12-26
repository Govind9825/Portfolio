import Image from "next/image";
import type { Profile } from "@/content";
import { Section } from "@/components/ui/Section";

export function About({ profile }: { profile: Profile }) {
  return (
    <Section id="about" title="About">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-rule bg-panel">
            <Image
              src={profile.photo.src}
              alt={profile.photo.alt}
              fill
              sizes="(min-width: 768px) 30vw, 90vw"
              className="object-cover grayscale-[35%]"
            />
          </div>
        </div>
        <div className="space-y-6 text-lg leading-relaxed md:col-span-7 md:col-start-6">
          {profile.about.map((para, i) => (
            <p key={i} className={i === 0 ? "text-xl text-ink" : "max-w-[60ch] text-ink-dim"}>
              {para}
            </p>
          ))}
          <p className="text-ink-dim">{profile.location}</p>
        </div>
      </div>
    </Section>
  );
}
