export const TAX_RATE = 0.05;
export const PAYMENT_METHODS = ["Cash on Delivery"];

const NEXT_STATUSES = {
  Processing: ["Shipping", "Cancelled"],
  Shipping: ["Delivered", "Cancelled"],
};

export function canChangeStatus(from, to) {
  return NEXT_STATUSES[from]?.includes(to) ?? false;
}

export const toCents = (amount) => Math.round(Number(amount) * 100);

// Splits one checkout into an order per seller. All amounts are in cents.
// The delivery fee is charged once, on the first order, and the taxes add up
// to exactly the tax on the whole checkout.
export function splitTotals(subtotals, delivery) {
  const withDelivery = subtotals.map((s, i) => (i === 0 ? s + delivery : s));
  const base = withDelivery.reduce((sum, n) => sum + n, 0);
  const totalTax = Math.round(base * TAX_RATE);

  let taxLeft = totalTax;
  const orders = withDelivery.map((amount, i) => {
    const isLast = i === withDelivery.length - 1;
    const tax = isLast
      ? taxLeft
      : Math.min(taxLeft, Math.round(amount * TAX_RATE));
    taxLeft -= tax;
    return { delivery: i === 0 ? delivery : 0, tax };
  });
  return { orders, total: base + totalTax };
}
