import { AgentLayer } from "@/components/agents/AgentLayer";
import { Algorithms } from "@/components/algorithms/Algorithms";
import { Experience } from "@/components/experience/Experience";
import { Footer } from "@/components/footer/Footer";
import { Hero } from "@/components/hero/Hero";
import { Navbar } from "@/components/nav/Navbar";
import { Skills } from "@/components/skills/Skills";
import { Systems } from "@/components/systems/Systems";
import { Work } from "@/components/work/Work";

export default function Page() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <Systems />
        <Work />
        <Experience />
        <Algorithms />
        <Skills />
      </main>
      <Footer />
      <AgentLayer />
    </>
  );
}
