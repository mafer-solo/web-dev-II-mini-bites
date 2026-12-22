import { formatPrice } from '../utils.js';

// Shown after the server saves the order (FR6)
export default function Confirmation({ order, onNewOrder }) {
  const eventDate = new Date(order.eventDateTime).toLocaleString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <section className="card confirmation" aria-labelledby="confirmation-heading">
      <h2 id="confirmation-heading">Thank you, {order.customer.name}!</h2>
      <p>Your order has been received. We will contact you at <strong>{order.customer.email}</strong> to confirm the details.</p>

      <dl className="confirmation__details">
        <div><dt>Order number</dt><dd>{order.orderId}</dd></div>
        <div><dt>Event</dt><dd>{eventDate}</dd></div>
        <div><dt>{order.fulfilment === 'delivery' ? 'Delivery to' : 'Collection'}</dt><dd>{order.fulfilment === 'delivery' ? order.customer.address : 'You will collect your order'}</dd></div>
      </dl>

      <ul className="summary__list">
        {order.items.map((item) => (
          <li key={item.productId} className="summary__line">
            <span>{item.quantity} × {item.name}</span>
            <span>{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="summary__total">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </p>

      <button type="button" className="button button--primary" onClick={onNewOrder}>
        Start a new order
      </button>
    </section>
  );
}
