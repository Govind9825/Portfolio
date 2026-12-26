import type { ExperienceItem } from "@/content";
import { Section } from "@/components/ui/Section";

export function Experience({ items }: { items: ExperienceItem[] }) {
  return (
    <Section id="experience" title="Experience">
      <ol className="relative border-l border-rule md:ml-[calc(100%/12*5)]">
        {items.map((item) => (
          <li key={item.id} className="relative pb-14 pl-8 last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full ${
                item.end === null ? "bg-signal" : "border border-ink-dim bg-field"
              }`}
            />
            <p className="text-sm text-ink-dim">
              {item.start} – {item.end ?? "now"} · {item.place}
            </p>
            <h3 className="mt-2 text-xl font-medium text-ink">
              {item.title}, {item.org}
            </h3>
            <ul className="mt-4 max-w-[58ch] space-y-2 text-ink-dim">
              {item.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}
