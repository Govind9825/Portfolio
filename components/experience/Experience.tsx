import { Section } from "@/components/ui/Section";
import { experienceCopy } from "@/content/closing";
import { milestones } from "@/content/experience";
import { Timeline } from "./Timeline";

export function Experience() {
  return (
    <Section id="experience" tone="light" label={experienceCopy.label} className="pb-[clamp(96px,13vw,200px)]">
      <div className="wrap">
        {/* The seam with the section above is a hairline, and on desktop the rail hangs from it. */}
        <div className="border-t border-line lg:grid lg:grid-cols-12 lg:gap-x-8">
          <header className="pt-20 pb-16 md:pb-20 lg:sticky lg:top-6 lg:col-span-5 lg:self-start lg:py-24">
            <h2 data-build="heading" className="display-lg max-w-[16ch] lg:text-[clamp(2.75rem,4.5vw,4.25rem)]">{experienceCopy.heading}</h2>
            <p className="lead mt-6 max-w-[26ch] text-dim">{experienceCopy.lead}</p>
          </header>
          <Timeline milestones={milestones} />
        </div>
      </div>
    </Section>
  );
}
