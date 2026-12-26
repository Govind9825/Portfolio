import { content } from "@/content";
import { defaultPageConfig } from "@/lib/page-config";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { PageSections } from "@/components/sections/PageSections";

export default function Home() {
  const config = defaultPageConfig(content);
  return (
    <>
      <SiteHeader profile={content.profile} />
      <main id="main" className="relative z-10">
        <span id="top" />
        <PageSections content={content} config={config} />
      </main>
      <footer className="relative z-10 mx-auto max-w-[1280px] px-5 py-10 text-sm text-ink-dim md:px-10">
        Built by {content.profile.name} and four agents. Next.js, three.js, GSAP.
      </footer>
    </>
  );
}
