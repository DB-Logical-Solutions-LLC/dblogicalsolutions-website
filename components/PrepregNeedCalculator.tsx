"use client";

import { useState, type ReactNode } from "react";
import { materialNeeded, type Direction } from "@/lib/prepreg-need";

// 1 g/m² expressed in lb/ft²
const GSM_TO_PSF = 0.83612736 / 453.59237 / 9;
const KG_TO_LB = 2.20462262;
const widthPresets = [12, 24, 38, 50, 60];

type Row = { id: number; length: string; width: string; direction: Direction; qty: string };
type SizeUnit = "in" | "mm" | "cm";
type WeightMode = "area" | "roll" | "faw";

function num(v: string) {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

function fmt(n: number, digits = 1) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

const toIn = (v: number, u: SizeUnit) => (u === "in" ? v : u === "mm" ? v / 25.4 : v / 2.54);

const inputClass =
  "min-h-11 w-full rounded-[2px] border border-rule bg-sheet px-3 py-2 text-base text-ink focus:border-brand-bright";
const labelClass = "mb-1 block text-sm font-semibold";

function NumberInput({
  id,
  value,
  onChange,
  label,
  className = "",
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  label?: string;
  className?: string;
}) {
  return (
    <input
      id={id}
      aria-label={label}
      type="number"
      inputMode="decimal"
      step="any"
      min="0"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputClass} ${className}`}
    />
  );
}

function Select<T extends string>({
  id,
  value,
  onChange,
  options,
  label,
}: {
  id: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label?: string;
}) {
  return (
    <select id={id} aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className={inputClass}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Labeled({ htmlFor, label, children }: { htmlFor: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

let nextId = 4;

export default function PrepregNeedCalculator() {
  const [rows, setRows] = useState<Row[]>([
    { id: 1, length: "36", width: "24", direction: "0/90", qty: "4" },
    { id: 2, length: "30", width: "20", direction: "45", qty: "2" },
    { id: 3, length: "18", width: "12", direction: "0/90", qty: "2" },
  ]);
  const [sizeUnit, setSizeUnit] = useState<SizeUnit>("in");
  const [parts, setParts] = useState("10");
  const [rollWidth, setRollWidth] = useState("50");
  const [gap, setGap] = useState("0.5");
  const [waste090, setWaste090] = useState("10");
  const [waste45, setWaste45] = useState("25");

  const [mode, setMode] = useState<WeightMode>("area");
  const [areal, setAreal] = useState("0.0625");
  const [arealUnit, setArealUnit] = useState<"psf" | "gsm" | "osy">("psf");
  const [startWt, setStartWt] = useState("");
  const [startWtUnit, setStartWtUnit] = useState<"lb" | "kg">("lb");
  const [startLen, setStartLen] = useState("");
  const [startLenUnit, setStartLenUnit] = useState<"yd" | "ft" | "m">("yd");
  const [faw, setFaw] = useState("");
  const [resin, setResin] = useState("");

  const [left, setLeft] = useState("");
  const [leftUnit, setLeftUnit] = useState<"ft" | "yd" | "lb" | "kg">("ft");
  const [copied, setCopied] = useState("");

  const updateRow = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const addRow = () => setRows((rs) => [...rs, { id: nextId++, length: "", width: "", direction: "0/90", qty: "1" }]);
  const removeRow = (id: number) => setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.id !== id) : rs));

  // ---- calculation ----
  const widthIn = toIn(num(rollWidth), sizeUnit);
  const result = materialNeeded({
    rows: rows.map((r) => ({
      length: toIn(num(r.length), sizeUnit),
      width: toIn(num(r.width), sizeUnit),
      direction: r.direction,
      qtyPerPart: num(r.qty),
    })),
    parts: num(parts),
    rollWidth: widthIn,
    gap: toIn(num(gap), sizeUnit),
    waste090: num(waste090),
    waste45: num(waste45),
  });

  let err = "";
  if (!(widthIn > 0)) err = "Enter the roll width.";
  else if (!(num(parts) > 0)) err = "Enter how many parts you're making.";
  else {
    const bad = result.rows.findIndex((r) => r.error);
    if (bad >= 0) err = `Ply ${bad + 1}: ${result.rows[bad].error}`;
  }
  const ok = !err && result.ok;

  const yd = result.totalIn / 36;
  const ft = result.totalIn / 12;
  const sqft = result.totalSqIn / 144;
  const netSqft = result.netSqIn / 144;
  const wasteSqft = result.wasteSqIn / 144;
  const wastePct = result.totalSqIn > 0 ? (result.wasteSqIn / result.totalSqIn) * 100 : 0;

  // Weight per ft², if the material is given; pounds are optional
  let psf = 0;
  if (mode === "area") {
    const a = num(areal);
    psf = arealUnit === "psf" ? a : arealUnit === "gsm" ? a * GSM_TO_PSF : a / 16 / 9;
  } else if (mode === "roll") {
    const w = num(startWt) * (startWtUnit === "kg" ? KG_TO_LB : 1);
    const l = num(startLen);
    const lyd = startLenUnit === "yd" ? l : startLenUnit === "ft" ? l / 3 : l / 0.9144;
    if (w > 0 && lyd > 0 && widthIn > 0) psf = w / lyd / ((widthIn * 3) / 12);
  } else {
    const rc = num(resin);
    if (num(faw) > 0 && rc >= 0 && rc < 95) psf = (num(faw) / (1 - rc / 100)) * GSM_TO_PSF;
  }
  const lb = psf > 0 ? sqft * psf : null;

  // Is there enough on the roll?
  let leftFt: number | null = null;
  const leftVal = num(left);
  if (left.trim() !== "" && leftVal >= 0) {
    if (leftUnit === "ft") leftFt = leftVal;
    else if (leftUnit === "yd") leftFt = leftVal * 3;
    else if (psf > 0 && widthIn > 0) {
      const leftLb = leftVal * (leftUnit === "kg" ? KG_TO_LB : 1);
      leftFt = leftLb / psf / (widthIn / 12);
    }
  }
  const needsWeight = left.trim() !== "" && (leftUnit === "lb" || leftUnit === "kg") && !(psf > 0);
  const spare = leftFt !== null && ok ? leftFt - ft : null;

  const summary = ok
    ? `Need ${fmt(yd)} LY / ${fmt(ft)} ft / ${fmt(sqft, 0)} ft²${lb !== null ? ` / ${fmt(lb)} lb` : ""} for ${num(parts)} parts on a ${fmt(widthIn)}" roll (waste ${fmt(wastePct, 0)}%).${spare !== null ? ` Roll ${spare >= 0 ? `has ${fmt(spare)} ft to spare` : `is short by ${fmt(-spare)} ft`}.` : ""}`
    : "";

  async function copy() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied("Copied");
    } catch {
      setCopied("Copy failed. Select the numbers instead.");
    }
    setTimeout(() => setCopied(""), 2500);
  }

  const big = (value: number | null, digits: number, unit: string, size: string) => (
    <span className={`display whitespace-nowrap tabular-nums ${size}`}>
      {ok && value !== null ? fmt(value, digits) : "—"}
      {ok && value !== null && <span className="ml-1.5 text-[0.4em] font-bold text-carbon-yellow">{unit}</span>}
    </span>
  );

  const sizeLabel = sizeUnit === "in" ? '"' : ` ${sizeUnit}`;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      {/* Inputs */}
      <form
        className="order-2 space-y-8 border border-rule bg-sheet p-5 sm:p-7 lg:order-1"
        onSubmit={(e) => e.preventDefault()}
        autoComplete="off"
      >
        <fieldset className="space-y-4">
          <legend className="display mb-3 text-2xl">The job</legend>
          <div className="grid grid-cols-2 gap-3">
            <Labeled htmlFor="pn-parts" label="Number of parts">
              <NumberInput id="pn-parts" value={parts} onChange={setParts} />
            </Labeled>
            <Labeled htmlFor="pn-units" label="Sizes in">
              <Select
                id="pn-units"
                value={sizeUnit}
                onChange={setSizeUnit}
                options={[
                  { value: "in", label: "inches" },
                  { value: "mm", label: "mm" },
                  { value: "cm", label: "cm" },
                ]}
              />
            </Labeled>
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="display mb-1 text-2xl">Ply table</legend>
          <p className="text-sm text-mute">One row per ply size. Qty is how many of that ply go into one part.</p>
          <div className="hidden grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_2.75rem] gap-2 text-sm font-semibold sm:grid">
            <span>#</span>
            <span>Length</span>
            <span>Width</span>
            <span>Direction</span>
            <span>Qty / part</span>
            <span />
          </div>
          {rows.map((r, i) => (
            <div
              key={r.id}
              className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] gap-2 border-b border-rule pb-3 sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_2.75rem] sm:border-0 sm:pb-0"
            >
              <span className="flex min-h-11 items-center font-semibold tabular-nums">{i + 1}</span>
              <NumberInput id={`pn-l-${r.id}`} label={`Ply ${i + 1} length`} value={r.length} onChange={(v) => updateRow(r.id, { length: v })} />
              <NumberInput id={`pn-w-${r.id}`} label={`Ply ${i + 1} width`} value={r.width} onChange={(v) => updateRow(r.id, { width: v })} />
              <button
                type="button"
                onClick={() => removeRow(r.id)}
                disabled={rows.length === 1}
                aria-label={`Remove ply ${i + 1}`}
                className="row-start-1 min-h-11 rounded-[2px] border border-rule text-lg text-mute hover:border-ink hover:text-ink disabled:opacity-30 sm:col-start-6"
              >
                ×
              </button>
              <div className="col-span-2 col-start-2 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2 sm:col-span-2 sm:col-start-4 sm:row-start-1 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.8fr)]">
                <Select
                  id={`pn-d-${r.id}`}
                  label={`Ply ${i + 1} direction`}
                  value={r.direction}
                  onChange={(v) => updateRow(r.id, { direction: v })}
                  options={[
                    { value: "0/90", label: "0/90" },
                    { value: "45", label: "±45 bias" },
                  ]}
                />
                <NumberInput id={`pn-q-${r.id}`} label={`Ply ${i + 1} quantity per part`} value={r.qty} onChange={(v) => updateRow(r.id, { qty: v })} />
              </div>
            </div>
          ))}
          <button type="button" onClick={addRow} className="btn btn-outline">
            + Add ply
          </button>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="display mb-3 text-2xl">Roll and waste</legend>
          <div className="grid grid-cols-2 gap-3">
            <Labeled htmlFor="pn-roll" label={`Roll width (${sizeUnit})`}>
              <NumberInput id="pn-roll" value={rollWidth} onChange={setRollWidth} />
            </Labeled>
            <Labeled htmlFor="pn-gap" label={`Space between pieces (${sizeUnit})`}>
              <NumberInput id="pn-gap" value={gap} onChange={setGap} />
            </Labeled>
          </div>
          {sizeUnit === "in" && (
            <div className="flex flex-wrap gap-2">
              {widthPresets.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setRollWidth(String(w))}
                  className={`min-h-9 rounded-full border px-3 text-sm font-medium ${num(rollWidth) === w ? "border-ink bg-ink text-white" : "border-rule hover:border-ink"}`}
                >
                  {w}&quot;
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Labeled htmlFor="pn-w090" label="Waste on 0/90 plies (%)">
              <NumberInput id="pn-w090" value={waste090} onChange={setWaste090} />
            </Labeled>
            <Labeled htmlFor="pn-w45" label="Waste on ±45 plies (%)">
              <NumberInput id="pn-w45" value={waste45} onChange={setWaste45} />
            </Labeled>
          </div>
          <p className="text-sm text-mute">
            Your shop&apos;s own allowance for trim, edges and roll ends. Start with 10% and 25% and adjust once you
            compare with what jobs really use.
          </p>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="display mb-1 text-2xl">Material weight</legend>
          <p className="text-sm text-mute">Optional. Fill this in to get pounds, or to check a roll by weight.</p>
          <Labeled htmlFor="pn-mode" label="I know the">
            <Select
              id="pn-mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "area", label: "Weight per area" },
                { value: "roll", label: "Starting weight and length of a roll" },
                { value: "faw", label: "Fiber areal weight and resin content" },
              ]}
            />
          </Labeled>
          {mode === "area" && (
            <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
              <Labeled htmlFor="pn-aw" label="Weight per area">
                <NumberInput id="pn-aw" value={areal} onChange={setAreal} />
              </Labeled>
              <div className="flex flex-col justify-end">
                <Select
                  id="pn-awu"
                  label="Unit"
                  value={arealUnit}
                  onChange={setArealUnit}
                  options={[
                    { value: "psf", label: "lb/ft²" },
                    { value: "gsm", label: "g/m²" },
                    { value: "osy", label: "oz/yd²" },
                  ]}
                />
              </div>
            </div>
          )}
          {mode === "roll" && (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
                <Labeled htmlFor="pn-sw" label="Starting weight (new roll)">
                  <NumberInput id="pn-sw" value={startWt} onChange={setStartWt} />
                </Labeled>
                <div className="flex flex-col justify-end">
                  <Select id="pn-swu" label="Unit" value={startWtUnit} onChange={setStartWtUnit} options={[{ value: "lb", label: "lb" }, { value: "kg", label: "kg" }]} />
                </div>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
                <Labeled htmlFor="pn-sl" label="Starting length (new roll)">
                  <NumberInput id="pn-sl" value={startLen} onChange={setStartLen} />
                </Labeled>
                <div className="flex flex-col justify-end">
                  <Select
                    id="pn-slu"
                    label="Unit"
                    value={startLenUnit}
                    onChange={setStartLenUnit}
                    options={[
                      { value: "yd", label: "yd" },
                      { value: "ft", label: "ft" },
                      { value: "m", label: "m" },
                    ]}
                  />
                </div>
              </div>
            </>
          )}
          {mode === "faw" && (
            <div className="grid grid-cols-2 gap-3">
              <Labeled htmlFor="pn-faw" label="Fiber areal weight (g/m²)">
                <NumberInput id="pn-faw" value={faw} onChange={setFaw} />
              </Labeled>
              <Labeled htmlFor="pn-rc" label="Resin content (% by wt)">
                <NumberInput id="pn-rc" value={resin} onChange={setResin} />
              </Labeled>
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="display mb-1 text-2xl">Enough on the roll?</legend>
          <p className="text-sm text-mute">Optional. What&apos;s left on the roll you plan to cut from.</p>
          <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
            <Labeled htmlFor="pn-left" label="Left on the roll">
              <NumberInput id="pn-left" value={left} onChange={setLeft} />
            </Labeled>
            <div className="flex flex-col justify-end">
              <Select
                id="pn-leftu"
                label="Unit"
                value={leftUnit}
                onChange={setLeftUnit}
                options={[
                  { value: "ft", label: "linear ft" },
                  { value: "yd", label: "linear yd" },
                  { value: "lb", label: "lb" },
                  { value: "kg", label: "kg" },
                ]}
              />
            </div>
          </div>
          {needsWeight && <p className="text-sm text-late">To check by weight, fill in the material weight above.</p>}
        </fieldset>
        <p className="text-sm text-mute">The numbers filled in are examples. Replace them with yours.</p>
      </form>

      {/* Result */}
      <div className="order-1 space-y-6 lg:sticky lg:top-24 lg:order-2">
        <div className="border border-ink bg-ink text-white" aria-live="polite">
          <div className="p-6 sm:p-8">
            <p className="text-sm text-slate-300">Material needed for {num(parts) > 0 ? num(parts) : "—"} parts</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-6 gap-y-1">
              {big(yd, 1, "LY", "text-[clamp(3rem,8vw,4.5rem)]")}
              {big(ft, 1, "ft", "text-[clamp(2rem,5vw,2.75rem)]")}
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-1">
              {big(sqft, 0, "ft²", "text-[clamp(1.5rem,3.5vw,2rem)]")}
              {lb !== null && big(lb, 1, "lb", "text-[clamp(1.5rem,3.5vw,2rem)]")}
            </div>

            {spare !== null && (
              <p
                className={`mt-5 border-t border-white/15 pt-4 text-lg font-semibold ${spare >= 0 ? "text-carbon-yellow" : "text-carbon-pink"}`}
              >
                {spare >= 0
                  ? `Enough on this roll: ${fmt(spare)} ft to spare.`
                  : `Not enough: short by ${fmt(-spare)} ft (${fmt(-spare / 3)} yd).`}
              </p>
            )}
            {err && <p className="mt-4 text-[15px] text-carbon-pink">{err}</p>}
          </div>

          <dl className="grid grid-cols-2 border-t-4 border-brand-bright bg-sheet text-ink">
            {[
              ["Parts area", `${fmt(netSqft, 1)} ft²`],
              ["Waste", `${fmt(wasteSqft, 1)} ft² (${fmt(wastePct, 0)}%)`],
              ["Roll width", `${fmt(widthIn, 2)}"`],
              ["Pieces to cut", `${result.rows.reduce((s, r) => s + r.pieces, 0)}`],
            ].map(([label, value], i) => (
              <div key={label} className={`border-rule px-5 py-4 ${i > 1 ? "border-t" : ""} ${i % 2 === 0 ? "border-r" : ""}`}>
                <dt className="text-sm text-mute">{label}</dt>
                <dd className="display mt-0.5 whitespace-nowrap text-2xl tabular-nums">{ok ? value : "—"}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-3 border-t border-rule bg-sheet px-5 py-4 text-ink">
            <button type="button" onClick={copy} className="btn btn-primary">
              Copy result
            </button>
            <span className="text-sm text-mute" role="status">
              {copied}
            </span>
          </div>
        </div>

        {/* Per-ply breakdown */}
        <div className="border border-rule bg-sheet">
          <h3 className="display border-b border-rule px-5 py-3 text-xl">By ply</h3>
          <ul>
            {result.rows.map((r, i) => {
              const row = rows[i];
              return (
                <li key={row.id} className="border-b border-rule px-5 py-3 last:border-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-semibold">
                      Ply {i + 1}: {row.length || "?"}
                      {sizeLabel} × {row.width || "?"}
                      {sizeLabel}, {row.direction === "45" ? "±45" : "0/90"}
                    </span>
                    <span className="display whitespace-nowrap text-lg tabular-nums">
                      {r.error ? "—" : `${fmt(r.totalIn / 36)} LY`}
                    </span>
                  </div>
                  <p className="text-sm text-mute">
                    {r.error
                      ? r.error
                      : row.direction === "45"
                        ? `${r.pieces} pieces, by area plus ${num(waste45)}% waste.`
                        : `${r.pieces} pieces, ${r.across} across the roll${r.rotated ? ", turned 90° to fit better" : ""}, plus ${num(waste090)}% waste.`}
                  </p>
                  {r.note && <p className="text-sm text-late">{r.note}</p>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
