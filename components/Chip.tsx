export default function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`flex min-h-10 items-center gap-2 border px-3 text-sm capitalize ${
        selected ? "border-ink bg-ink text-paper" : "border-rule"
      }`}
    >
      {children}
    </button>
  );
}
