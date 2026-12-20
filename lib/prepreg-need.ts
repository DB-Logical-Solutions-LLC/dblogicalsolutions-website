// Material needed to cut a job from a prepreg roll.
// All lengths in inches. Pure functions, so the page and tests share them.

export type Direction = "0/90" | "45";

export type PlyRow = {
  length: number; // inches
  width: number; // inches
  direction: Direction;
  qtyPerPart: number;
};

export type NeedInput = {
  rows: PlyRow[];
  parts: number;
  rollWidth: number; // inches
  gap: number; // inches between pieces
  waste090: number; // percent, e.g. 10
  waste45: number; // percent, e.g. 25
};

export type RowResult = {
  pieces: number;
  netSqIn: number; // area of the pieces themselves
  layoutIn: number; // roll length the layout takes, before the waste allowance
  totalIn: number; // roll length with the waste allowance
  across: number | null; // pieces side by side across the roll (0/90 only)
  rotated: boolean; // 0/90: piece turned so its length runs across the roll
  error: string | null;
  note: string | null;
};

export type NeedResult = {
  rows: RowResult[];
  netSqIn: number;
  totalIn: number; // roll length needed, inches
  totalSqIn: number; // roll area used, square inches
  wasteSqIn: number;
  ok: boolean;
};

// Pieces of size (alongRoll x acrossRoll) cut in rows across a roll
function rowLayout(n: number, along: number, across: number, rollWidth: number, gap: number) {
  const fit = Math.floor((rollWidth + gap) / (across + gap));
  if (fit < 1) return null;
  const rows = Math.ceil(n / fit);
  // no gap needed after the last row
  return { across: fit, lengthIn: rows * along + Math.max(rows - 1, 0) * gap };
}

export function plyRow(row: PlyRow, parts: number, input: Omit<NeedInput, "rows" | "parts">): RowResult {
  const { rollWidth, gap } = input;
  const pieces = Math.round(row.qtyPerPart * parts);
  const netSqIn = row.length * row.width * pieces;
  const base = { pieces, netSqIn, across: null, rotated: false, note: null };

  if (!(row.length > 0 && row.width > 0)) return { ...base, layoutIn: 0, totalIn: 0, error: "Enter the ply length and width." };
  if (!(row.qtyPerPart > 0)) return { ...base, layoutIn: 0, totalIn: 0, error: "Enter how many of this ply go in one part." };

  if (row.direction === "45") {
    // A rectangle turned 45° spans (L + W) / √2 across the roll
    const span = (row.length + row.width) / Math.SQRT2;
    const layoutIn = netSqIn / rollWidth;
    const totalIn = layoutIn * (1 + input.waste45 / 100);
    return {
      ...base,
      layoutIn,
      totalIn,
      error: null,
      note:
        span > rollWidth
          ? `Turned 45° this ply is ${span.toFixed(1)}" across, wider than the roll, so it would need a splice.`
          : null,
    };
  }

  // 0/90: try the ply both ways and keep the shorter layout
  const a = rowLayout(pieces, row.length, row.width, rollWidth, gap); // length runs along the roll
  const b = rowLayout(pieces, row.width, row.length, rollWidth, gap); // turned 90°
  if (!a && !b) {
    return {
      ...base,
      layoutIn: 0,
      totalIn: 0,
      error: `${row.length}" × ${row.width}" is wider than the ${rollWidth}" roll both ways.`,
    };
  }
  const useB = !!b && (!a || b.lengthIn < a.lengthIn);
  const best = (useB ? b : a)!;
  return {
    ...base,
    across: best.across,
    rotated: useB,
    layoutIn: best.lengthIn,
    totalIn: best.lengthIn * (1 + input.waste090 / 100),
    error: null,
  };
}

export function materialNeeded(input: NeedInput): NeedResult {
  const rows = input.rows.map((r) => plyRow(r, input.parts, input));
  const used = rows.filter((r) => !r.error);
  const netSqIn = used.reduce((s, r) => s + r.netSqIn, 0);
  const totalIn = used.reduce((s, r) => s + r.totalIn, 0);
  const totalSqIn = totalIn * input.rollWidth;
  return {
    rows,
    netSqIn,
    totalIn,
    totalSqIn,
    wasteSqIn: Math.max(totalSqIn - netSqIn, 0),
    ok: rows.length > 0 && rows.every((r) => !r.error) && input.parts > 0 && input.rollWidth > 0,
  };
}
