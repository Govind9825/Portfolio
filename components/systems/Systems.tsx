import { Section } from "@/components/ui/Section";
import { systems } from "@/content/systems";
import { Film } from "./Film";
import { Poster } from "./Poster";
import { ReelStage } from "./ReelStage";

/** One film about the way of working. The projects themselves are told once, in Work. */
export function Systems() {
  const { headline, intro, crew } = systems;
  return (
    <Section id="systems" tone="dark" label="How I build">
      <div className="wrap pt-[clamp(96px,13vw,200px)]">
        <h2 data-build="heading" className="display-lg max-w-[12ch]">{headline}</h2>
        <p data-build="row" className="lead mt-7 max-w-[46ch] text-dim">{intro}</p>
      </div>
      <ReelStage>
        <Film film="crew" title={crew.title} description={crew.description} poster={<Poster film="crew" />} />
      </ReelStage>
    </Section>
  );
}
