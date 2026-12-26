import type { Profile } from "@/content";

const NAV = [
  { href: "#projects", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function SiteHeader({ profile }: { profile: Profile }) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule/60 bg-field/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 md:px-10">
        <a href="#top" className="display text-2xl text-ink" aria-label={`${profile.name}, back to top`}>
          {profile.shortName}
        </a>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 text-sm md:gap-2">
            {NAV.map((item) => (
              <li key={item.href} className="hidden sm:block">
                <a
                  href={item.href}
                  className="rounded px-3 py-2 text-ink-dim transition-colors hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={profile.resume}
                download
                className="ml-2 rounded-md border border-rule px-3 py-2 text-ink transition-colors hover:border-signal"
              >
                Resume
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
