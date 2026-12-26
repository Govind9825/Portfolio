import Image from "next/image";
import { orgs } from "@/content/profile";
import type { OrgId } from "@/content/types";

/** Company mark on its own white tile: both logos are drawn for light backgrounds. */
export function OrgLogo({ org, size = 44 }: { org: OrgId; size?: number }) {
  const { logo, name } = orgs[org];
  if (!logo) return null;
  return (
    <span className="inline-grid shrink-0 place-items-center bg-white" style={{ width: size, height: size, borderRadius: size * 0.24, boxShadow: "0 0 0 1px rgb(0 0 0 / 0.08)" }}>
      <Image src={logo.src} alt={`${name} logo`} loading="eager" width={logo.width} height={logo.height} style={{ width: size * (logo.width > logo.height * 1.5 ? 0.86 : 0.7), height: "auto" }} />
    </span>
  );
}
