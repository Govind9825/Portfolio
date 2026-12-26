import type { Profile } from "@/content";
import type { PageConfig } from "@/lib/page-config";
import { ButtonLink } from "@/components/ui/Button";
import { HeroSceneSlot } from "@/components/three/HeroSceneSlot";

type Props = { profile: Profile; hero: PageConfig["hero"] };

export function Hero({ profile, hero }: Props) {
  return (
    <section
      id="hero"
      data-build-id="hero"
      aria-labelledby="hero-title"
      className="relative mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-5 pb-16 pt-10 md:grid-cols-12 md:px-10"
    >
      <div className="relative z-10 md:col-span-7">
        <p className="mb-6 text-ink-dim" data-build-id="hero-name">
          {profile.name}
        </p>
        <h1
          id="hero-title"
          data-build-id="hero-title"
          className="display max-w-[12ch] text-5xl text-ink sm:text-[6.5rem] lg:text-6xl"
        >
          {hero.headline}
        </h1>
        <p className="mt-8 max-w-[46ch] text-lg leading-relaxed text-ink-dim" data-build-id="hero-sub">
          {hero.sub}
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="#workflow" variant="signal">
            Tailor this site
          </ButtonLink>
          <ButtonLink href={profile.resume} download>
            Download resume
          </ButtonLink>
        </div>
      </div>

      {/* 3D slot. Milestone (b) mounts the R3F scene here; this is also the fallback. */}
      <div
        data-build-id="hero-scene"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 md:relative md:col-span-5 md:aspect-square md:opacity-100"
      >
        <HeroSceneSlot />
      </div>
    </section>
  );
}
