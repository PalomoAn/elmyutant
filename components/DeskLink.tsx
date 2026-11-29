"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { useDeskContext } from "@/lib/desk-context";
import { go, readDesk } from "@/lib/windows";

type Change = { tag?: string | null; sort?: string | null };
type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string; set?: Change };

export default function DeskLink({ href, set, ...rest }: Props) {
  const desk = useDeskContext();
  // inside a WindowStack: use its desk
  if (desk) return <Link href={go(desk, href, set)} {...rest} />;
  // outside one (menu bar, desktop icons): read the URL
  return (
    <Suspense fallback={<PlainLink href={href} {...rest} />}>
      <UrlLink href={href} set={set} {...rest} />
    </Suspense>
  );
}

function UrlLink({ href, set, ...rest }: Props) {
  const pathname = usePathname();
  const sp = useSearchParams();
  return <Link href={go(readDesk(pathname, Object.fromEntries(sp)), href, set)} {...rest} />;
}

// what the cached HTML (and crawlers) get: the plain link, without ?open=
function PlainLink({ href, set: _set, ...rest }: Props) {
  return <Link href={href} {...rest} />;
}