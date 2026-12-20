import Link from "next/link";

const tools = [
  { href: "/tools/prepreg-calculator", label: "Used: what a job took" },
  { href: "/tools/prepreg-material-needed", label: "Needed: what a job will take" },
];

// Links the two prepreg calculators so people can move between them
export default function PrepregToolSwitch({ current }: { current: string }) {
  return (
    <nav aria-label="Prepreg calculators" className="mb-8 flex flex-wrap gap-2">
      {tools.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === current ? "page" : undefined}
          className={`min-h-11 rounded-full border px-4 py-2.5 text-sm font-semibold ${
            t.href === current ? "border-ink bg-ink text-white" : "border-rule bg-sheet hover:border-ink"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
