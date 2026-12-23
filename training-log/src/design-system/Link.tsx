import type { MouseEvent, ReactNode } from "react";

type LinkProps = {
  href: string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
};

export const Link = ({ href, onClick, children }: LinkProps) => (
  <a className="ds-link" href={href} onClick={onClick}>
    {children}
  </a>
);
