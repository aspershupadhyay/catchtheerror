// A row of mono words, the chosen one underlined in red pen: "TITLES · QUESTIONS". Each word is a real toggle button.
export default function Switch<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      {options.map(([k, text], i) => (
        <span key={k} className="flex items-center gap-2">
          {i > 0 ? (
            <span aria-hidden="true" className="text-faint">
              ·
            </span>
          ) : null}
          <button
            type="button"
            aria-pressed={value === k}
            onClick={() => onChange(k)}
            className={`min-h-8 cursor-pointer uppercase tracking-label underline-offset-4 transition-colors ${
              value === k ? "text-pen underline decoration-[1.5px]" : "text-muted hover:text-ink"
            }`}
          >
            {text}
          </button>
        </span>
      ))}
    </div>
  );
}
