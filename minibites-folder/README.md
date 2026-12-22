# Mini Bites – Little Bits ETJ – Latin Love

A responsive single-page application for ordering mini catering bites for events.
Built with **React** (Vite) for the front-end and **Express.js** for the back-end.
Web Dev II – Multi-Device Application (CCO5104-20P).

## How to run

1. Install Node.js (version 20 or newer).
2. In this folder, install the dependencies:

   ```
   npm install
   ```

3. Start the app in development mode (runs the Express server and React together):

   ```
   npm run dev
   ```

4. Open **http://localhost:5173** in your browser.

Alternative: `npm start` builds the React app and serves everything from Express at **http://localhost:3001**.

## Features

- Menu loaded from the server (`GET /api/products`)
- Quantity controls and a live order total
- Customer details, event date and collection or delivery choice
- Orders sent to the server (`POST /api/orders`), checked and saved to `server/data/orders.json`
- Orders must be placed at least 48 hours before the event (checked in the browser and on the server)
- Responsive layout for phones, tablets and desktops

## Project structure

```
server/server.js          Express server and API routes
server/data/products.json Menu data
src/App.jsx               Main React component
src/components/           Header, Menu, ProductCard, OrderSummary, OrderForm, Confirmation
src/index.css             Styles (mobile-first)
public/images/            Product images
```
