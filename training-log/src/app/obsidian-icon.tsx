import { setIcon } from "obsidian";
import { useEffect, useRef } from "react";

type IconProps = { name: string };

export const ObsidianIcon = ({ name }: IconProps) => {
  const container = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = container.current;
    if (element !== null) {
      element.replaceChildren();
      setIcon(element, name);
    }
  }, [name]);

  return <span ref={container} />;
};
