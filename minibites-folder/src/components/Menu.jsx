import ProductCard from './ProductCard.jsx';

export default function Menu({ products, quantities, onQuantityChange }) {
  return (
    <ul className="menu-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            quantity={quantities[product.id] || 0}
            onQuantityChange={(newQuantity) => onQuantityChange(product.id, newQuantity)}
          />
        </li>
      ))}
    </ul>
  );
}
