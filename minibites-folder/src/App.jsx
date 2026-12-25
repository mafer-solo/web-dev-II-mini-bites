// Mini Bites – main React component
// Reference: written with assistance from Claude (Anthropic, 2026) [Large language model].
// Available at: https://claude.ai
// Data fetching with useEffect based on the React documentation: "useEffect",
// https://react.dev/reference/react/useEffect

import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Menu from './components/Menu.jsx';
import OrderSummary from './components/OrderSummary.jsx';
import OrderForm from './components/OrderForm.jsx';
import Confirmation from './components/Confirmation.jsx';
import { buildOrderLines } from './utils.js';

export default function App() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  // Quantity chosen for each product, for example { "mini-burgers": 2 }
  const [quantities, setQuantities] = useState({});
  // The order returned by the server after it is saved
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Load the menu from the Express server when the page opens (GET request)
  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Server error');
        const data = await response.json();
        setProducts(data);
      } catch {
        setLoadError('Sorry, the menu could not be loaded. Please check your connection and refresh the page.');
      } finally {
        setIsLoading(false);
      }
    }
    loadMenu();
  }, []);

  function changeQuantity(productId, newQuantity) {
    setQuantities((current) => ({ ...current, [productId]: newQuantity }));
  }

  function startNewOrder() {
    setQuantities({});
    setConfirmedOrder(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const orderLines = buildOrderLines(products, quantities);

  return (
    <>
      <Header />
      <main className="page">
        {confirmedOrder ? (
          <Confirmation order={confirmedOrder} onNewOrder={startNewOrder} />
        ) : (
          <div className="layout">
            <section className="menu-section" aria-labelledby="menu-heading">
              <h2 id="menu-heading">Our Menu</h2>
              <p className="section-intro">
                Choose your mini bites below. Orders must be placed at least 48 hours before your event.
              </p>
              {isLoading && <p className="status">Loading the menu…</p>}
              {loadError && <p className="status status--error" role="alert">{loadError}</p>}
              {!isLoading && !loadError && (
                <Menu products={products} quantities={quantities} onQuantityChange={changeQuantity} />
              )}
            </section>

            <aside className="order-panel" aria-label="Your order">
              <OrderSummary orderLines={orderLines} />
              <OrderForm
                orderLines={orderLines}
                onOrderConfirmed={(order) => {
                  setConfirmedOrder(order);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </aside>
          </div>
        )}
      </main>
      <footer className="footer">
        <p>© 2026 Little Bites by ETJ. Student project for Web Dev II.</p>
      </footer>
    </>
  );
}
