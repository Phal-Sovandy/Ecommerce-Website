import { format, parseISO, subMonths } from "date-fns";
import { getData, getName } from "country-list";

export const DEFAULT_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/9187/9187604.png";

export const countries = getData().map((country) => ({
  value: country.code,
  label: country.name,
}));

// Accounts store either a country code ("KH") or a name ("Cambodia").
export function findCountry(value) {
  return (
    countries.find((c) => c.label === value || c.value === value) || null
  );
}

export function countryName(value) {
  return (value && getName(value)) || value;
}

// Dates without a time ("1995-06-15") are handled in local time. Going through
// UTC moves them back a day in time zones ahead of it, such as Cambodia.
export function parseDateOnly(value) {
  return value ? parseISO(value) : null;
}

export function formatDateOnly(date) {
  return date ? format(date, "yyyy-MM-dd") : null;
}

export const formatMoney = (amount) => `$${amount.toFixed(2)}`;

const notCancelled = (order) => order.status !== "Cancelled";

export function totalOf(orders) {
  return orders.filter(notCancelled).reduce((sum, o) => sum + o.total, 0);
}

export function averageOf(orders) {
  const count = orders.filter(notCancelled).length;
  return count ? totalOf(orders) / count : 0;
}

// [label, amount] for each of the last six months, oldest first.
export function monthlyTotals(orders, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return Array.from({ length: 6 }, (_, i) => {
    const month = subMonths(start, 5 - i);
    const key = format(month, "yyyy-MM");
    const inMonth = orders.filter(
      (o) => format(parseISO(o.created_at), "yyyy-MM") === key
    );
    return [format(month, "MMM"), totalOf(inMonth)];
  });
}

// [label, quantity] pairs, largest first, with the rest grouped as "Other".
export function quantityBy(orders, getLabel, limit = 5) {
  const counts = new Map();
  for (const order of orders.filter(notCancelled)) {
    for (const item of order.items) {
      const label = getLabel(item);
      counts.set(label, (counts.get(label) || 0) + item.quantity);
    }
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  const rest = sorted.slice(limit).reduce((sum, [, n]) => sum + n, 0);
  return rest ? [...sorted.slice(0, limit), ["Other", rest]] : sorted;
}
