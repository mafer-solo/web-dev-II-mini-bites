// Order form: collects customer details and sends the order to the server (FR4, FR5)
// Reference: written with assistance from Claude (Anthropic, 2026) [Large language model].
// Available at: https://claude.ai
// Sending JSON with fetch based on MDN Web Docs: "Using the Fetch API",
// https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch

import { useState } from 'react';
import { earliestEventDateTime, MIN_HOURS_IN_ADVANCE } from '../utils.js';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  fulfilment: 'collection',
  address: '',
  eventDateTime: '',
  notes: '',
};

// Quick checks in the browser so the customer gets instant feedback.
// The server checks everything again before saving.
function checkForm(form, orderLines) {
  const errors = [];
  if (orderLines.length === 0) errors.push('Please add at least one product to your order.');
  if (form.name.trim().length < 2) errors.push('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push('Please enter a valid email address.');
  const phoneDigits = form.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 13) errors.push('Please enter a valid phone number.');
  if (form.fulfilment === 'delivery' && form.address.trim().length < 5) errors.push('Please enter a delivery address.');
  if (!form.eventDateTime) {
    errors.push('Please choose the date and time of your event.');
  } else {
    const hoursUntilEvent = (new Date(form.eventDateTime) - new Date()) / (1000 * 60 * 60);
    if (hoursUntilEvent < MIN_HOURS_IN_ADVANCE) {
      errors.push(`Orders must be placed at least ${MIN_HOURS_IN_ADVANCE} hours before your event.`);
    }
  }
  return errors;
}

export default function OrderForm({ orderLines, onOrderConfirmed }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState([]);
  const [isSending, setIsSending] = useState(false);

  // One function updates any field, using the input's "name" attribute
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const browserErrors = checkForm(form, orderLines);
    setErrors(browserErrors);
    if (browserErrors.length > 0) return;

    const order = {
      customer: { name: form.name, email: form.email, phone: form.phone, address: form.address },
      fulfilment: form.fulfilment,
      eventDateTime: form.eventDateTime,
      notes: form.notes,
      items: orderLines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
    };

    setIsSending(true);
    try {
      // POST request: send the order to the Express server as JSON
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrors(data.errors || ['Your order could not be sent. Please try again.']);
        return;
      }
      setForm(emptyForm);
      onOrderConfirmed(data);
    } catch {
      setErrors(['We could not reach the server. Please check your connection and try again.']);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="card order-form" onSubmit={handleSubmit} noValidate aria-labelledby="form-heading">
      <h2 id="form-heading">Your Details</h2>

      {errors.length > 0 && (
        <div className="form-errors" role="alert">
          <p>Please check the following:</p>
          <ul>
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      )}

      <div className="field">
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" type="text" autoComplete="name" value={form.name} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="phone">Phone number</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="eventDateTime">Event date and time</label>
        <input
          id="eventDateTime"
          name="eventDateTime"
          type="datetime-local"
          min={earliestEventDateTime()}
          value={form.eventDateTime}
          onChange={handleChange}
          aria-describedby="date-hint"
          required
        />
        <p id="date-hint" className="field__hint">At least {MIN_HOURS_IN_ADVANCE} hours from now.</p>
      </div>

      <fieldset className="field field--choice">
        <legend>Collection or delivery?</legend>
        <label className="choice">
          <input type="radio" name="fulfilment" value="collection" checked={form.fulfilment === 'collection'} onChange={handleChange} />
          Collection
        </label>
        <label className="choice">
          <input type="radio" name="fulfilment" value="delivery" checked={form.fulfilment === 'delivery'} onChange={handleChange} />
          Delivery
        </label>
      </fieldset>

      {form.fulfilment === 'delivery' && (
        <div className="field">
          <label htmlFor="address">Delivery address</label>
          <textarea id="address" name="address" rows="3" autoComplete="street-address" value={form.address} onChange={handleChange} required />
        </div>
      )}

      <div className="field">
        <label htmlFor="notes">Notes (optional)</label>
        <textarea id="notes" name="notes" rows="3" maxLength="300" placeholder="Allergies, fillings, anything we should know" value={form.notes} onChange={handleChange} />
      </div>

      <button type="submit" className="button button--primary" disabled={isSending}>
        {isSending ? 'Sending your order…' : 'Place order'}
      </button>
    </form>
  );
}
