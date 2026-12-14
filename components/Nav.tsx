import Link from "next/link";

export default function Nav({ current }: { current: "today" | "closet" }) {
  const link = (href: string, label: string, active: boolean) => (
    <Link
      href={href}
      className={`label ${active ? "text-ink underline underline-offset-4" : ""}`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="flex items-center justify-between border-b border-rule py-4">
      <span className="font-serif text-xl font-bold">Issue</span>
      <div className="flex gap-5">
        {link("/", "Today", current === "today")}
        {link("/closet", "Closet", current === "closet")}
      </div>
    </nav>
  );
}
