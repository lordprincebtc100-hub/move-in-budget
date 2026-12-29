export const settings = [["Available savings", "2", 0, 100000000]];
export const columns = [
  ["Amount due", "2", 0, 100000000],
  ["Refundable part", "2", 0, 100000000],
];
export const example = [
  [1500],
  [
    [900, 0],
    [700, 700],
    [80, 0],
  ],
  ["Rent", "Deposit", "Transport"],
];
const decimal = (n) =>
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const money = decimal;

// Parse fixed precision fields from text to avoid floating point input rounding.
function parse(value, [label, precision, min, max]) {
  if (typeof value !== "string" && typeof value !== "number")
    throw Error(label + " is required.");
  const text = String(value).trim();
  if (precision === "time") {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(text))
      throw Error("Enter an appointment time.");
    return Number(text.slice(0, 2)) * 60 + Number(text.slice(3));
  }
  const [whole, fraction = ""] = text.split(".");
  if (
    text.length > 30 ||
    !/^\d+(?:\.\d+)?$/.test(text) ||
    fraction.length > Number(precision) ||
    Number(text) < min ||
    Number(text) > max
  )
    throw Error(
      label +
        " must be " +
        min +
        " to " +
        max +
        " with up to " +
        precision +
        " decimal places.",
    );
  return Number(whole + fraction.padEnd(Number(precision), "0"));
}
export function calculate(inputs, entries) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 50)
    throw Error("Include 1 to 50 rows.");
  if (!Array.isArray(inputs) || inputs.length !== settings.length)
    throw Error("Check the plan settings.");
  const [goal, second] = settings.map((field, i) => parse(inputs[i], field));
  const rows = Array.from(entries, (row, i) => {
    if (!Array.isArray(row) || row.length !== columns.length)
      throw Error("Check fields in row " + (i + 1));
    try {
      return columns.map((field, j) => parse(row[j], field));
    } catch (e) {
      throw Error("Row " + (i + 1) + ": " + e.message);
    }
  });
  let total = 0,
    held = 0;
  const lines = rows.map(([due, deposit], i) => {
    if (deposit > due)
      throw Error("Row " + (i + 1) + ": refundable amount exceeds payment.");
    total += due;
    held += deposit;
    return ["Due upfront", money(deposit) + " refundable", money(due)];
  });
  return [
    money(Math.abs(goal - total)),
    goal < total ? "Extra cash needed" : "Savings left",
    lines,
    money(total) +
      " due · " +
      money(held) +
      " potentially refundable · " +
      money(total - held) +
      " non-refundable",
  ];
}
