export const currency = (n: number, ccy = "INR") =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: ccy, maximumFractionDigits: 2 }).format(n);

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
