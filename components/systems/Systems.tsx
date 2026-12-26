import { Section } from "@/components/ui/Section";
import { systems } from "@/content/systems";
import { Film } from "./Film";
import { PipelineChapter } from "./PipelineChapter";
import { Poster } from "./Poster";
import { ReelStage } from "./ReelStage";

export function Systems() {
  const { headline, intro, crew, latency } = systems;
  return (
    <Section id="systems" tone="dark" label="Systems in motion">
      <div className="wrap pt-[clamp(96px,13vw,200px)]">
        <h2 data-build="heading" className="display-lg max-w-[12ch]">{headline}</h2>
        <p data-build="row" className="lead mt-7 max-w-[46ch] text-dim">{intro}</p>
      </div>

      <ReelStage>
        <Film film="crew" title={crew.title} description={crew.description} poster={<Poster film="crew" />} />
      </ReelStage>

      <div className="pt-[clamp(96px,13vw,200px)]">
        <div className="wrap grid gap-x-12 gap-y-6 md:grid-cols-12 md:items-end">
          <h3 data-build="heading" className="display-md md:col-span-7 lg:text-[3.5rem]">{latency.headline}</h3>
          <p data-build="row" className="lead text-dim md:col-span-5">{latency.caption}</p>
        </div>
        <Film film="latency" title={latency.title} description={latency.description} poster={<Poster film="latency" />} className="mx-auto mt-14 w-full max-w-[1600px] md:mt-20" />
      </div>

      <div className="pt-[clamp(96px,13vw,200px)] pb-[clamp(96px,13vw,200px)]">
        <PipelineChapter poster={<Poster film="pipeline" />} />
      </div>
    </Section>
  );
}
