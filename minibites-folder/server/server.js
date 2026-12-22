// Mini Bites – Express server
// Reference: Claude (Anthropic, 2026) [Large language model]. Available at: https://claude.ai
// How I used it: I designed the app myself, drawing the screens on paper, and gave
// Claude step-by-step instructions on how I wanted my app to work. Claude helped me
// create the first version of this server, and I then kept changing and improving it.
// I also used Claude to explain parts of the code I did not understand, such as
// async/await, status codes and Array.reduce().
// Prompt used: "Create an Express server for my Mini Bites ordering app with a GET
// route for the menu and a POST route to save orders, following my design and
// instructions, and explain the code."

import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRODUCTS_FILE = path.join(__dirname, 'data', 'products.json');
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');
const DIST_FOLDER = path.join(__dirname, '..', 'dist');

const PORT = process.env.PORT || 3001;
const MIN_HOURS_IN_ADVANCE = 48;
const MAX_QUANTITY = 20;

const app = express();
app.use(express.json());

// ---------- functions ----------

async function loadProducts() {
  const text = await readFile(PRODUCTS_FILE, 'utf-8');
  return JSON.parse(text);
}

async function loadOrders() {
  if (!existsSync(ORDERS_FILE)) return [];
  const text = await readFile(ORDERS_FILE, 'utf-8');
  return JSON.parse(text);
}

async function saveOrders(orders) {
  await writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

// Creates a short order number, for example MB-4F7K2
function createOrderId() {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `MB-${random}`;
}

// Checks the order sent by the browser and returns a list of error messages.
// The server checks everything again, even if the browser already did,
// because data sent to a server can never be fully trusted.
function validateOrder(order, products) {
  const errors = [];
  const { customer, items, fulfilment, eventDateTime } = order || {};

  // Customer details
  if (!customer || typeof customer.name !== 'string' || customer.name.trim().length < 2) {
    errors.push('Please enter your full name.');
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!customer || !emailPattern.test(customer.email || '')) {
    errors.push('Please enter a valid email address.');
  }
  const phoneDigits = (customer?.phone || '').replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    errors.push('Please enter a valid phone number.');
  }

  // Items
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('Please add at least one product to your order.');
  } else {
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        errors.push('One of the products in your order is not on the menu.');
      } else if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
        errors.push(`The quantity for ${product.name} must be between 1 and ${MAX_QUANTITY}.`);
      }
    }
  }

  // Collection or delivery
  if (fulfilment !== 'collection' && fulfilment !== 'delivery') {
    errors.push('Please choose collection or delivery.');
  }
  if (fulfilment === 'delivery' && (!customer?.address || customer.address.trim().length < 5)) {
    errors.push('Please enter a delivery address.');
  }

  // Event date: must be at least 48 hours from now (FR7)
  const eventDate = new Date(eventDateTime);
  if (!eventDateTime || Number.isNaN(eventDate.getTime())) {
    errors.push('Please choose the date and time of your event.');
  } else {
    const hoursUntilEvent = (eventDate - new Date()) / (1000 * 60 * 60);
    if (hoursUntilEvent < MIN_HOURS_IN_ADVANCE) {
      errors.push(`Orders must be placed at least ${MIN_HOURS_IN_ADVANCE} hours before your event.`);
    }
  }

  return errors;
}

// ---------- API routes ----------

// GET /api/products – sends the menu to the React app (FR1)
app.get('/api/products', async (req, res) => {
  try {
    const products = await loadProducts();
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ errors: ['The menu could not be loaded. Please try again later.'] });
  }
});

// POST /api/orders – checks and saves a new order (FR5, FR7)
app.post('/api/orders', async (req, res) => {
  try {
    const products = await loadProducts();
    const errors = validateOrder(req.body, products);

    if (errors.length > 0) {
      // 400 = Bad Request: the browser sent data that is not valid
      return res.status(400).json({ errors });
    }

    const { customer, items, fulfilment, eventDateTime, notes } = req.body;

    // The total is calculated on the server with the server's own prices,
    // so a customer cannot change the price in the browser.
    const orderItems = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return {
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      };
    });
    const total = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);

    const newOrder = {
      orderId: createOrderId(),
      createdAt: new Date().toISOString(),
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        address: fulfilment === 'delivery' ? customer.address.trim() : '',
      },
      fulfilment,
      eventDateTime,
      notes: typeof notes === 'string' ? notes.trim().slice(0, 300) : '',
      items: orderItems,
      total,
    };

    const orders = await loadOrders();
    orders.push(newOrder);
    await saveOrders(orders);

    // 201 = Created: the order was saved
    res.status(201).json(newOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ errors: ['Something went wrong while saving your order. Please try again.'] });
  }
});

// GET /api/orders/:orderId – lets a customer check their order using the order number.
// Reference: generated with Claude (Anthropic, 2026). Prompt used: "Add a route to my
// Express server to look up an order by its order number, without sending personal details."
app.get('/api/orders/:orderId', async (req, res) => {
  try {
    // The order number comes from the URL, for example /api/orders/MB-4F7K2
    const orderId = req.params.orderId.toUpperCase();

    const orders = await loadOrders();
    const order = orders.find((o) => o.orderId === orderId);

    if (!order) {
      // 404 = Not Found: there is no order with that number
      return res.status(404).json({ errors: ['We could not find an order with that number.'] });
    }

    // Only safe information is sent back (no email, phone or address),
    // because anyone who knows the order number could open this address.
    res.json({
      orderId: order.orderId,
      eventDateTime: order.eventDateTime,
      fulfilment: order.fulfilment,
      items: order.items,
      total: order.total,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ errors: ['The order could not be loaded. Please try again.'] });
  }
});

// ---------- Serve the built React app (after "npm run build") ----------

if (existsSync(DIST_FOLDER)) {
  app.use(express.static(DIST_FOLDER));
  // Any other address returns the React app, because it is a single-page application
  app.use((req, res) => {
    res.sendFile(path.join(DIST_FOLDER, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Mini Bites server running at http://localhost:${PORT}`);
});
