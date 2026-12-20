// Shown under each free calculator
export default function ToolDisclaimer() {
  return (
    <aside
      aria-label="Disclaimer"
      className="mt-8 border-l-4 border-carbon-yellow bg-sheet px-5 py-4 text-sm leading-6 text-mute"
    >
      <p>
        <strong className="text-ink">Free to use, provided as is.</strong> Results are estimates based on the
        numbers you enter. Always double-check them against your material data sheets, roll labels and actual
        measurements before you cut, order or quote. DB Logical Solutions LLC isn&apos;t responsible for errors in
        these results or for any loss, scrap or cost that comes from relying on them.
      </p>
    </aside>
  );
}
