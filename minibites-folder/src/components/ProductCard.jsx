import { formatPrice, MAX_QUANTITY } from '../utils.js';

export default function ProductCard({ product, quantity, onQuantityChange }) {
  const decrease = () => onQuantityChange(Math.max(0, quantity - 1));
  const increase = () => onQuantityChange(Math.min(MAX_QUANTITY, quantity + 1));

  return (
    <article className={`product-card ${quantity > 0 ? 'product-card--selected' : ''}`}>
      <img className="product-card__image" src={product.image} alt={product.name} loading="lazy" />
      <div className="product-card__body">
        <h3 className="product-card__name">{product.name}</h3>
        <p className="product-card__description">{product.description}</p>
        <p className="product-card__price">
          {formatPrice(product.price)} <span className="product-card__unit">/ {product.unit}</span>
        </p>

        <div className="quantity" role="group" aria-label={`Quantity of ${product.name}`}>
          <button
            type="button"
            className="quantity__button"
            onClick={decrease}
            disabled={quantity === 0}
            aria-label={`Remove one ${product.unit} of ${product.name}`}
          >
            −
          </button>
          <span className="quantity__value" aria-live="polite">{quantity}</span>
          <button
            type="button"
            className="quantity__button"
            onClick={increase}
            disabled={quantity === MAX_QUANTITY}
            aria-label={`Add one ${product.unit} of ${product.name}`}
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}
