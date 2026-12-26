import { ButtonLink } from "@/components/ui/Button";
import { contactCopy } from "@/content/closing";
import { profile } from "@/content/profile";
import { CopyEmail } from "./CopyEmail";

export function Footer() {
  return (
    <footer id="contact" data-tone="dark" className="relative bg-bg text-fg">
      <div className="wrap">
        <div className="border-t border-line pt-[clamp(80px,11vw,168px)]">
          <h2 data-build="heading" className="display-lg max-w-[15ch]">{contactCopy.heading}</h2>
          <p className="lead mt-6 max-w-[38ch] text-dim">{profile.availability}</p>

          <CopyEmail email={profile.email} />

          <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-8 md:mt-20">
            <ButtonLink href={`mailto:${profile.email}`}>{contactCopy.write}</ButtonLink>
            <ButtonLink variant="quiet" className="px-0!" href={profile.resume} download>{contactCopy.resume}</ButtonLink>
            {profile.socials.map(({ label, href }) => (
              <ButtonLink key={href} variant="quiet" className="px-0!" href={href} target="_blank" rel="noopener noreferrer">
                {label}
                <span className="sr-only">{contactCopy.newTab}</span>
              </ButtonLink>
            ))}
          </div>

          <div className="mt-24 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-[0.9375rem] text-dim md:mt-32">
            <p>{profile.name}</p>
            <p className="tabular-nums">{new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
