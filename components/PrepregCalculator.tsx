"use client";

import { useState, type ReactNode } from "react";

type Mode = "roll" | "area" | "faw";

// 1 g/m² expressed in lb/ft²
const GSM_TO_PSF = 0.83612736 / 453.59237 / 9;
const KG_TO_LB = 2.20462262;

const widthPresets = [12, 24, 38, 50, 60];

function num(v: string) {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

function fmt(n: number, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

const inputClass =
  "min-h-11 w-full rounded-[2px] border border-rule bg-sheet px-3 py-2 text-base text-ink focus:border-brand-bright";
const labelClass = "mb-1 block text-sm font-semibold";

function Field({
  id,
  label,
  value,
  onChange,
  unit,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  unit?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="any"
          min="0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      </div>
      <div className="flex flex-col justify-end">{unit}</div>
    </div>
  );
}

function Select<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label?: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      )}
      <select
        id={id}
        aria-label={label ? undefined : "Unit"}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={inputClass}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function FixedUnit({ children }: { children: ReactNode }) {
  return (
    <span className="flex min-h-11 items-center rounded-[2px] border border-rule bg-slip px-3 text-sm text-mute">
      {children}
    </span>
  );
}

export default function PrepregCalculator() {
  const [wOut, setWOut] = useState("100");
  const [wIn, setWIn] = useState("62.5");
  const [wUnit, setWUnit] = useState<"lb" | "kg">("lb");
  const [useTare, setUseTare] = useState(false);
  const [tare, setTare] = useState("0");
  const [width, setWidth] = useState("50");
  const [widthUnit, setWidthUnit] = useState<"in" | "mm" | "cm">("in");
  const [mode, setMode] = useState<Mode>("roll");
  const [startWt, setStartWt] = useState("150");
  const [startLen, setStartLen] = useState("200");
  const [startLenUnit, setStartLenUnit] = useState<"yd" | "ft" | "m">("yd");
  const [areal, setAreal] = useState("0.0625");
  const [arealUnit, setArealUnit] = useState<"psf" | "gsm" | "osy">("psf");
  const [faw, setFaw] = useState("193");
  const [fawUnit, setFawUnit] = useState<"gsm" | "osy">("gsm");
  const [resin, setResin] = useState("40");
  const [copied, setCopied] = useState("");

  // ---- calculation ----
  const k = wUnit === "kg" ? KG_TO_LB : 1;
  const out = num(wOut) * k;
  const back = num(wIn) * k;
  const tareLb = useTare ? num(tare) * k : 0;
  const v = num(width);
  const widthIn = widthUnit === "in" ? v : widthUnit === "mm" ? v / 25.4 : v / 2.54;
  const sqftPerYd = (widthIn * 3) / 12;

  let psf = 0;
  let err = "";
  if (!(widthIn > 0)) err = "Enter a roll width above zero.";
  if (!err) {
    if (mode === "roll") {
      const sw = num(startWt) * k - tareLb;
      const l = num(startLen);
      const yd = startLenUnit === "yd" ? l : startLenUnit === "ft" ? l / 3 : l / 0.9144;
      if (!(sw > 0 && yd > 0)) err = "Enter the roll's starting weight and length.";
      else psf = sw / yd / sqftPerYd;
    } else if (mode === "area") {
      const a = num(areal);
      psf = arealUnit === "psf" ? a : arealUnit === "gsm" ? a * GSM_TO_PSF : a / 16 / 9;
    } else {
      const f = fawUnit === "gsm" ? num(faw) : (num(faw) / 16 / 9) / GSM_TO_PSF;
      const rc = num(resin);
      if (!(rc >= 0 && rc < 95)) err = "Resin content must be between 0 and 95%.";
      else psf = (f / (1 - rc / 100)) * GSM_TO_PSF;
    }
  }
  if (!err && !(psf > 0)) err = "Enter the material's weight per area.";
  if (!err && !(out > 0)) err = "Enter the weight out of the freezer.";
  if (!err && back > out) err = "Weight back in is more than weight out. Check the numbers.";
  if (!err && back - tareLb < 0) err = "Core and paper weight is more than the weight back in.";

  const ok = !err;
  const usedLb = out - back;
  const usedSf = usedLb / psf;
  const usedLy = usedSf / sqftPerYd;
  const leftLb = back - tareLb;
  const leftSf = leftLb / psf;
  const leftLy = leftSf / sqftPerYd;
  const usedPct = ok && usedLb + leftLb > 0 ? (usedLb / (usedLb + leftLb)) * 100 : 0;

  const details: [string, string][] = [
    ["Pounds used", `${fmt(usedLb)} lb`],
    ["Pounds left", `${fmt(leftLb)} lb`],
    ["Linear feet used", `${fmt(usedLy * 3, 1)} ft`],
    ["Linear feet left", `${fmt(leftLy * 3, 1)} ft`],
    ["Lb per linear yard", `${fmt(psf * sqftPerYd, 3)} lb`],
    ["Weight per area", `${fmt(psf, 4)} lb/ft²`],
  ];

  const summary = ok
    ? `Used ${fmt(usedSf, 0)} ft² / ${fmt(usedLy, 1)} LY / ${fmt(usedLy * 3, 1)} ft (${fmt(usedLb)} lb). Left ${fmt(leftSf, 0)} ft² / ${fmt(leftLy, 1)} LY / ${fmt(leftLy * 3, 1)} ft. Width ${fmt(widthIn)} in.`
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

  const big = (value: number, digits: number, unit: string, size: string) => (
    <span className={`display whitespace-nowrap tabular-nums ${size}`}>
      {ok ? fmt(value, digits) : "—"}
      {ok && (
        <span className="ml-1.5 text-[0.4em] font-bold text-carbon-yellow">{unit}</span>
      )}
    </span>
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Inputs */}
      <form
        className="order-2 space-y-8 border border-rule bg-sheet p-5 sm:p-7 lg:order-1"
        onSubmit={(e) => e.preventDefault()}
        autoComplete="off"
      >
        <fieldset className="space-y-4">
          <legend className="display mb-3 text-2xl">Roll weights</legend>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pc-out" className={labelClass}>Out of freezer</label>
              <input id="pc-out" type="number" inputMode="decimal" step="any" min="0" value={wOut} onChange={(e) => setWOut(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="pc-in" className={labelClass}>Back in freezer</label>
              <input id="pc-in" type="number" inputMode="decimal" step="any" min="0" value={wIn} onChange={(e) => setWIn(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="max-w-48">
            <Select id="pc-wunit" label="Weight unit" value={wUnit} onChange={setWUnit} options={[{ value: "lb", label: "lb" }, { value: "kg", label: "kg" }]} />
          </div>
          <label className="flex min-h-11 items-center gap-3 font-medium">
            <input type="checkbox" checked={useTare} onChange={(e) => setUseTare(e.target.checked)} className="size-5 accent-brand" />
            Subtract core and paper weight
          </label>
          {useTare && (
            <>
              <Field id="pc-tare" label="Core + paper weight" value={tare} onChange={setTare} unit={<FixedUnit>{wUnit}</FixedUnit>} />
              <p className="text-sm text-mute">
                Taken off what&apos;s left on the roll and the starting weight. Usage is a difference, so the core cancels out there.
              </p>
            </>
          )}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="display mb-3 text-2xl">Roll width</legend>
          <Field
            id="pc-width"
            label="Width"
            value={width}
            onChange={setWidth}
            unit={<Select id="pc-widthunit" value={widthUnit} onChange={setWidthUnit} options={[{ value: "in", label: "in" }, { value: "mm", label: "mm" }, { value: "cm", label: "cm" }]} />}
          />
          <div className="flex flex-wrap gap-2">
            {widthPresets.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => { setWidth(String(w)); setWidthUnit("in"); }}
                className={`min-h-9 rounded-full border px-3 text-sm font-medium ${widthUnit === "in" && num(width) === w ? "border-ink bg-ink text-white" : "border-rule hover:border-ink"}`}
              >
                {w}&quot;
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="display mb-3 text-2xl">Material weight</legend>
          <Select
            id="pc-mode"
            label="I know the"
            value={mode}
            onChange={setMode}
            options={[
              { value: "roll", label: "Starting weight and length of the roll" },
              { value: "area", label: "Weight per area" },
              { value: "faw", label: "Fiber areal weight and resin content" },
            ]}
          />
          {mode === "roll" && (
            <>
              <Field id="pc-sw" label="Starting weight (new roll)" value={startWt} onChange={setStartWt} unit={<FixedUnit>{wUnit}</FixedUnit>} />
              <Field
                id="pc-sl"
                label="Starting length (new roll)"
                value={startLen}
                onChange={setStartLen}
                unit={<Select id="pc-slunit" value={startLenUnit} onChange={setStartLenUnit} options={[{ value: "yd", label: "yd" }, { value: "ft", label: "ft" }, { value: "m", label: "m" }]} />}
              />
              <p className="text-sm text-mute">From the roll label. Linear yards and feet don&apos;t depend on the width in this mode; only square feet does.</p>
            </>
          )}
          {mode === "area" && (
            <Field
              id="pc-aw"
              label="Weight per area"
              value={areal}
              onChange={setAreal}
              unit={<Select id="pc-awunit" value={arealUnit} onChange={setArealUnit} options={[{ value: "psf", label: "lb/ft²" }, { value: "gsm", label: "g/m²" }, { value: "osy", label: "oz/yd²" }]} />}
            />
          )}
          {mode === "faw" && (
            <>
              <Field
                id="pc-faw"
                label="Fiber areal weight (FAW)"
                value={faw}
                onChange={setFaw}
                unit={<Select id="pc-fawunit" value={fawUnit} onChange={setFawUnit} options={[{ value: "gsm", label: "g/m²" }, { value: "osy", label: "oz/yd²" }]} />}
              />
              <Field id="pc-rc" label="Resin content" value={resin} onChange={setResin} unit={<FixedUnit>% by wt</FixedUnit>} />
              <p className="text-sm text-mute">Total weight = FAW ÷ (1 − resin content). Both are usually in the material&apos;s part number or data sheet.</p>
            </>
          )}
        </fieldset>
        <p className="text-sm text-mute">The numbers filled in are examples. Replace them with yours.</p>
      </form>

      {/* Result */}
      <div className="order-1 border border-ink bg-ink text-white lg:sticky lg:top-24 lg:order-2" aria-live="polite">
        <div className="p-6 sm:p-8">
          <p className="text-sm text-slate-300">Used this time</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-6 gap-y-1">
            {big(usedSf, 0, "ft²", "text-[clamp(3rem,8vw,4.5rem)]")}
            {big(usedLy, 1, "LY", "text-[clamp(2rem,5vw,2.75rem)]")}
          </div>

          <div className="mt-6 border-t border-white/15 pt-5">
            <p className="text-sm text-slate-300">
              Left on roll {useTare ? "(net of core and paper)" : "(includes core and paper)"}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-6 gap-y-1">
              {big(leftSf, 0, "ft²", "text-[clamp(2rem,5vw,2.75rem)]")}
              {big(leftLy, 1, "LY", "text-[clamp(1.5rem,3.5vw,2rem)]")}
            </div>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
            <div className="h-full bg-carbon-yellow transition-[width] duration-300" style={{ width: `${usedPct}%` }} />
          </div>

          {err && <p className="mt-4 text-[15px] text-carbon-pink">{err}</p>}
        </div>

        <dl className="grid grid-cols-2 border-t-4 border-brand-bright bg-sheet text-ink">
          {details.map(([label, value], i) => (
            <div key={label} className={`border-rule px-5 py-4 ${i > 1 ? "border-t" : ""} ${i % 2 === 0 ? "border-r" : ""}`}>
              <dt className="text-sm text-mute">{label}</dt>
              <dd className="display mt-0.5 whitespace-nowrap text-2xl tabular-nums">{ok ? value : "—"}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-3 border-t border-rule bg-sheet px-5 py-4 text-ink">
          <button type="button" onClick={copy} className="btn btn-primary">Copy result</button>
          <span className="text-sm text-mute" role="status">{copied}</span>
        </div>
      </div>
    </div>
  );
}
