"use client";

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-line/60 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-11 flex-1 rounded-full text-sm transition duration-100 active:scale-[0.97] ${
            o.value === value ? "bg-surface font-semibold text-ink shadow-card" : "text-inkmuted"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
