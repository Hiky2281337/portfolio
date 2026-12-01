// Money helpers shared by the demo, the calculator and the pricing table.
export const TAX_RATE = 0.05;           // single tax, FOP 3rd group
export const BANK_SPREAD = 0.025;       // typical retail bank FX margin
export const LEDGERLY_FX = 0.004;
export const FREE_LIMIT = 3000;         // monthly incoming on the Free plan

export const PLANS = [
  { id: 'free', name: 'Free', month: 0, year: 0, note: 'For your first EU clients' },
  { id: 'pro', name: 'Pro', month: 9, year: 90, note: 'For a full-time freelance income' },
  { id: 'studio', name: 'Studio', month: 29, year: 290, note: 'For studios of up to five FOPs' },
];

const fmtCache = new Map();
export function eur(value, digits = 2) {
  if (!fmtCache.has(digits)) {
    fmtCache.set(digits, new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits }));
  }
  return fmtCache.get(digits).format(value);
}
export const round2 = n => Math.round(n * 100) / 100;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const shortDate = d => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

// Declaration is due 40 days after the quarter ends, payment 10 days after that.
export function quarterOf(date = new Date()) {
  const q = Math.floor(date.getMonth() / 3);
  const end = new Date(date.getFullYear(), q * 3 + 3, 0);
  const file = new Date(end); file.setDate(file.getDate() + 40);
  const pay = new Date(end); pay.setDate(pay.getDate() + 50);
  return { label: `Q${q + 1} ${date.getFullYear()}`, q: q + 1, year: date.getFullYear(), end, file, pay };
}
export function daysBetween(a, b) {
  const day = 86400000;
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / day);
}
