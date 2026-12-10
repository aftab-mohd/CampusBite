// 1. Load the Express toolkit we installed so we can use it in this file
const express = require('express');

// 2. Create our Express app (think of this as opening our cafe's kitchen & counter)
const app = express();

// 2b. Load the cors helper and allow our React frontend (port 5173) to talk to this backend.
//     IMPORTANT: This must sit ABOVE our app.get(...) routes so every request passes through it first!
const cors = require('cors');
app.use(cors());

// 2c. Allow Express to read JSON data sent inside POST requests (in req.body)
app.use(express.json());

// 3. Pick a "port" number (like an apartment door number on your computer)
const PORT = 5000;

// 4. Load our CampusBite menu list from the separate menuData.js file
//    Later, we will move this data into our real PostgreSQL menu_items table!
const menuItems = require('./menuData');

// 4b. Temporary list to store student pre-orders in memory
//     Later, we will save these in our PostgreSQL database!
const orders = [];

// 5. Create a "route": when someone visits the home address ("/") using GET,
//    run this function.
//    req = Request (what the visitor asks for)
//    res = Response (what we send back to the visitor)
app.get('/', (req, res) => {
  // Send a simple text message back to the visitor's browser
  res.send('Welcome to the Campus Cafe API!');
});

// 6. Create a new route for the cafe menu at "/api/menu"
app.get('/api/menu', (req, res) => {
  // res.json(...) converts our JavaScript list into JSON format and sends it back
  res.json(menuItems);
});

// 6b. GET "/api/orders" — return all placed pre-orders (useful for cafe staff!)
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// 6c. POST "/api/orders" — receive a new pre-order from React and save it
app.post('/api/orders', (req, res) => {
  // Read the data sent from the frontend inside req.body
  const { studentName, pickupTime, items } = req.body;

  // Check if the student forgot their name, pickup time, or sent an empty cart
  if (!studentName || !pickupTime || !Array.isArray(items) || items.length === 0) {
    // 400 means "Bad Request" (something was missing or invalid)
    return res.status(400).json({ error: 'Please provide studentName, pickupTime, and at least one item.' });
  }

  // Calculate the total price safely on the backend using our official menuItems prices
  let totalPrice = 0;
  for (const cartItem of items) {
    const officialItem = menuItems.find((m) => m.id === cartItem.id);
    if (!officialItem) {
      return res.status(400).json({ error: `Menu item with id ${cartItem.id} was not found.` });
    }
    totalPrice += officialItem.price * cartItem.quantity;
  }

  // Build the new order object
  const newOrder = {
    id: orders.length + 1,           // Give the order a simple number (#1, #2, ...)
    studentName,
    pickupTime,
    items,
    totalPrice,
    status: 'PENDING',               // New orders start as PENDING
    createdAt: new Date().toISOString(),
  };

  // Save the order to our list
  orders.push(newOrder);

  // 201 means "Created" — send back the saved order as confirmation
  res.status(201).json(newOrder);
});

// 7. Turn on the server and listen for visitors at our PORT number
app.listen(PORT, () => {
  // Print a message in the terminal so we know the server started safely
  console.log(`Cafe server is running on http://localhost:${PORT}`);
});