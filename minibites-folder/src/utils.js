// Small helper functions shared by several components.
// Reference: written with assistance from Claude (Anthropic, 2026) [Large language model].
// Available at: https://claude.ai

export const MIN_HOURS_IN_ADVANCE = 48;
export const MAX_QUANTITY = 20;

// Shows a number as British pounds, for example 18 -> "£18.00"
// Based on MDN Web Docs: "Intl.NumberFormat",
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
const poundFormatter = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
export function formatPrice(amount) {
  return poundFormatter.format(amount);
}

// Returns the earliest date and time a customer can choose, in the format
// a <input type="datetime-local"> expects: "YYYY-MM-DDTHH:MM"
export function earliestEventDateTime() {
  const date = new Date(Date.now() + MIN_HOURS_IN_ADVANCE * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Turns the quantities object { "mini-burgers": 2 } into a list of order lines
export function buildOrderLines(products, quantities) {
  return products
    .filter((product) => quantities[product.id] > 0)
    .map((product) => ({
      productId: product.id,
      name: product.name,
      quantity: quantities[product.id],
      lineTotal: product.price * quantities[product.id],
    }));
}
