import type { MouseEvent, ReactNode } from "react";

type ListRowProps = {
  variant: "roomy" | "compact";
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
};

export const ListRow = ({ variant, href, onClick, children }: ListRowProps) => {
  const className = `ds-list-row ds-list-row-${variant}`;
  return href ? (
    <a className={`${className} ds-list-row-link`} href={href} onClick={onClick}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
};
