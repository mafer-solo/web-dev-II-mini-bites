# Mini Bites – Little Bites by ETJ

Mini Bites is a responsive single-page app for ordering mini catering bites for events and parties. Customers can browse the menu, choose quantities, see their total update live, and place an order for collection or delivery. Built with React and Express for the Web Dev II assessment.

## Built with

- **Front-end:** React (Vite)
- **Back-end:** Express.js (Node.js)
- **Devices:** phone, tablet and desktop

## How to run

All the project files are inside the `minibites-folder` folder.

```
cd minibites-folder
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

## Features

- Menu loaded from the Express server
- "+" and "−" buttons to choose quantities
- Live order summary and total price
- Order form for collection or delivery
- Orders must be placed at least 48 hours before the event
- The server checks every order and calculates the price
- Order confirmation with an order number

## Responsive design

The CSS is mobile-first, so the base styles are for phones.

- **Phone:** one product per row, order form below the menu
- **Tablet (640px+):** two products per row
- **Desktop (1000px+):** menu on the left, order panel on the right
- **Large desktop (1200px+):** three products per row

## Use of generative AI

I designed the app myself, drawing the screens on paper, and gave Claude step-by-step instructions on how I wanted it to work. Claude helped me create the first version of the code, and I then kept changing and improving it.

## Author

- Maria Fernanda Aragundi Ramos
- Bath Spa University, second year
