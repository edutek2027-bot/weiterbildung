import type { AnchorHTMLAttributes } from "react";
import { zuHash } from "./route";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string };

/** Ersatz für next/link: normale Links auf #-Adressen. */
export default function Link({ href, onClick, ...rest }: Props) {
  return (
    <a
      href={zuHash(String(href))}
      onClick={(e) => {
        onClick?.(e);
        window.scrollTo({ top: 0 });
      }}
      {...rest}
    />
  );
}
