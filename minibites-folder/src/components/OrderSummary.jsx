import { formatPrice } from '../utils.js';

// Shows the chosen products and the total cost (FR3)
export default function OrderSummary({ orderLines }) {
  const total = orderLines.reduce((sum, line) => sum + line.lineTotal, 0);

  return (
    <section className="card summary" aria-labelledby="summary-heading">
      <h2 id="summary-heading">Your Order</h2>
      {orderLines.length === 0 ? (
        <p className="summary__empty">No items yet. Use the + buttons to add mini bites.</p>
      ) : (
        <ul className="summary__list">
          {orderLines.map((line) => (
            <li key={line.productId} className="summary__line">
              <span>{line.quantity} × {line.name}</span>
              <span>{formatPrice(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="summary__total">
        <span>Total</span>
        <span aria-live="polite">{formatPrice(total)}</span>
      </p>
    </section>
  );
}
