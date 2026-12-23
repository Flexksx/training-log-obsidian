import { type KeyboardEvent, useEffect, useRef } from "react";

type SearchFieldProps = {
  value: string;
  placeholder: string;
  focusOnMount: boolean;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

export const SearchField = ({
  value,
  placeholder,
  focusOnMount,
  onChange,
  onKeyDown,
}: SearchFieldProps) => {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusOnMount) {
      input.current?.focus();
    }
  }, [focusOnMount]);

  return (
    <input
      ref={input}
      type="search"
      className="ds-search-field"
      placeholder={placeholder}
      value={value}
      onChange={event => onChange(event.target.value)}
      onKeyDown={onKeyDown}
    />
  );
};
