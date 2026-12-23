export const Pips = ({ filled }: { filled: readonly boolean[] }) => (
  <div className="ds-pips" aria-hidden="true">
    {filled.map((isFilled, index) => (
      <span
        key={index}
        className={isFilled ? "ds-pips-pip ds-pips-filled" : "ds-pips-pip"}
      />
    ))}
  </div>
);
