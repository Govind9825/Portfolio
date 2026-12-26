import { Section } from "@/components/ui/Section";
import { algorithms } from "@/content/algorithms";
import { PathDemo } from "./PathDemo";

export function Algorithms() {
  const { heading, intro, results } = algorithms;
  return (
    <Section id="algorithms" tone="dark" label="Algorithms">
      <div className="wrap section">
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 data-build="heading" className="display-lg">{heading}</h2>
            <p data-build="row" className="lead mt-7 max-w-[38ch] text-dim">{intro}</p>
            <dl className="mt-12">
              {results.map((r) => (
                <div key={r.place} data-build="row" className="grid grid-cols-[7rem_1fr] gap-x-4 border-t border-line py-5">
                  <dt className="pt-1.5 text-dim">{r.place}</dt>
                  <dd><span className="display-md block">{r.title}</span><span className="mt-1 block text-dim">{r.detail}</span></dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-7"><PathDemo /></div>
        </div>
      </div>
    </Section>
  );
}
