import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { asset } from "@/lib/utils";

type Props = ComponentPropsWithoutRef<"a"> & { href: string };

export function SiteLink({ href, ...props }: Props) {
  // A document navigation lets the service worker fetch the latest My Courses page.
  if (href === "/tools/my-term") return <a href={asset("/tools/my-term/")} {...props} />;
  return <Link href={href} {...props} />;
}
