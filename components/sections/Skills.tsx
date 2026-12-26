import type { SkillGroup } from "@/content";
import { Section } from "@/components/ui/Section";

const LEVEL = { 1: "Used it", 2: "Comfortable", 3: "Go-to" } as const;

export function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <Section id="skills" title="Tools" intro="Filled marks show how much I lean on each one.">
      <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <div key={g.id}>
            <h3 className="mb-5 border-b border-rule pb-3 text-lg font-medium text-ink">{g.label}</h3>
            <ul className="space-y-3">
              {g.items.map((s) => (
                <li key={s.name} className="flex items-center justify-between gap-4">
                  <span className="text-ink">{s.name}</span>
                  <span className="flex gap-1" role="img" aria-label={LEVEL[s.level]}>
                    {[1, 2, 3].map((n) => (
                      <span
                        key={n}
                        className={`h-2 w-4 rounded-sm ${n <= s.level ? "bg-signal" : "bg-rule"}`}
                      />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
