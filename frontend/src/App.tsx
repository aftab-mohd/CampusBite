import { useEffect, useState } from 'react';
import './App.css';

// Read the backend address from frontend/.env (Vite requires the VITE_ prefix)
const API_URL = import.meta.env.VITE_API_URL;

// Describe what ONE CampusBite menu item looks like
interface MenuItem {
  id: number;
  category: string;
  food_type: 'VEG' | 'NON_VEG';
  item_name: string;
  description: string;
  price: number;
  image: string;
  preparation_time: number;
  availability_status: string;
}

// A CartItem has everything a MenuItem has, PLUS a quantity (how many the student wants)
interface CartItem extends MenuItem {
  quantity: number;
}

// Describe the confirmed order sent back by POST /api/orders
interface ConfirmedOrder {
  id: number;
  studentName: string;
  pickupTime: string;
  totalPrice: number;
  status: string;
}

// List our 8 CampusBite categories in order.
const CATEGORIES = [
  { name: 'PIZZAS', hasSubsections: true },
  { name: 'PASTAS', hasSubsections: true },
  { name: 'APPETIZERS AND SIDES', hasSubsections: true },
  { name: 'COFFEE', hasSubsections: false },
  { name: 'RICE BOWLS', hasSubsections: true },
  { name: 'BURGERS AND SANDWICHES', hasSubsections: true },
  { name: 'BEVERAGES', hasSubsections: false },
  { name: 'DESSERTS', hasSubsections: false },
];

// Reusable helper component: takes items AND an onAddToCart function (called a "prop")
function MenuGrid({
  items,
  onAddToCart,
}: {
  items: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
}) {
  return (
    <div className="menu-grid">
      {items.map((item) => {
        const isAvailable = item.availability_status === 'AVAILABLE';

        return (
          <div key={item.id} className="menu-card">
            <div>
              <div className="card-top">
                <h4 className="item-name">{item.item_name}</h4>
                {/* Green circle for VEG, red circle for NON_VEG */}
                <span title={item.food_type === 'VEG' ? 'Veg' : 'Non-Veg'}>
                  {item.food_type === 'VEG' ? '🟢' : '🔴'}
                </span>
              </div>
              <p className="item-desc">{item.description}</p>
            </div>

            <div>
              <div className="card-footer">
                <span className="item-price">₹{item.price}</span>
                <span className="prep-time">{item.preparation_time} min</span>
              </div>

              {/* Clicking this button sends the chosen dish to addToCart in App */}
              <button
                type="button"
                className="add-btn"
                disabled={!isAvailable}
                onClick={() => onAddToCart(item)}
              >
                {isAvailable ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function App() {
  // Memory boxes for menu items, loading status, error message, and the student's cart
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // Memory boxes for the pre-order checkout form
  const [studentName, setStudentName] = useState<string>('');
  const [pickupTime, setPickupTime] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string>('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  // Fetch all 58 items from our Express backend once when the page opens
  useEffect(() => {
    // An async function inside useEffect (useEffect itself can't be async)
    async function loadMenu() {
      try {
        const response = await fetch(`${API_URL}/api/menu`);

        // fetch does NOT throw on 404/500, so we check this ourselves
        if (!response.ok) {
          throw new Error('Server replied with an error');
        }

        const data: MenuItem[] = await response.json();
        setMenuItems(data);
      } catch {
        setError('Could not load menu. Make sure your backend server is running on port 5000!');
      } finally {
        // Runs in both cases, so "Loading..." always disappears
        setLoading(false);
      }
    }

    loadMenu(); // call it once
  }, []);

  // Add a dish to the cart (or increase its quantity if it is already in the cart)
  function addToCart(item: MenuItem) {
    setCart((prevCart) => {
      // Check if this dish is already in the cart
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);

      if (existingItem) {
        // Make a new list where ONLY this item's quantity increases by 1
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      // Otherwise, make a new list keeping all old items plus this new item with quantity 1
      return [...prevCart, { ...item, quantity: 1 }];
    });
  }

  // Change an item's quantity (+1 or -1) and remove it if quantity drops to 0
  function updateQuantity(id: number, change: number) {
    setCart((prevCart) =>
      prevCart
        .map((cartItem) =>
          cartItem.id === id
            ? { ...cartItem, quantity: cartItem.quantity + change }
            : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0)
    );
  }

  // Calculate total item count and total rupees using .reduce(...)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Send the student's pre-order to POST /api/orders on our Express backend
  async function handlePlaceOrder(event: React.FormEvent) {
    // Stop the browser from refreshing the whole page when a form is submitted
    event.preventDefault();
    setOrderError('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST', // POST sends new data to the backend
        headers: {
          'Content-Type': 'application/json', // Tell Express we are sending JSON
        },
        // Turn our JavaScript object into a JSON string to send over the network
        body: JSON.stringify({
          studentName: studentName.trim(),
          pickupTime: pickupTime.trim(),
          // Send ONLY id and quantity. The server looks up the real prices itself.
          items: cart.map((item) => ({ id: item.id, quantity: item.quantity })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Show the error message returned by our backend (e.g., missing name)
        setOrderError(data.error || 'Could not place pre-order.');
      } else {
        // Success! Save the confirmed order, clear the cart, and reset inputs
        setConfirmedOrder(data);
        setCart([]);
        setStudentName('');
        setPickupTime('');
      }
    } catch {
      setOrderError('Could not reach backend server on port 5000.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      {/* Top title */}
      <header className="cafe-header">
        <h1>CampusBite</h1>
        <p>Fresh campus cafe food — browse by category and pre-order!</p>
      </header>

      {/* Shopping Cart summary box */}
      <section className="cart-box">
        <h2>Your Cart ({totalItems} items)</h2>

        {cart.length === 0 ? (
          <p>Your cart is empty. Click &quot;Add to Cart&quot; on any dish below!</p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item) => (
                <li key={item.id} className="cart-row">
                  <span>
                    {item.food_type === 'VEG' ? '🟢' : '🔴'} {item.item_name} — ₹
                    {item.price * item.quantity}
                  </span>

                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cart-total">Total: ₹{totalPrice}</div>

            {/* Pre-order checkout form */}
            <form className="order-form" onSubmit={handlePlaceOrder}>
              <input
                type="text"
                className="order-input"
                placeholder="Your Name (e.g., Aftab)"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
              <input
                type="text"
                className="order-input"
                placeholder="Pickup Time (e.g., 1:15 PM)"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
              />
              <button type="submit" className="order-btn" disabled={submitting}>
                {submitting ? 'Placing Order...' : 'Place Pre-Order'}
              </button>
            </form>

            {orderError && <p className="order-error">{orderError}</p>}
          </>
        )}

        {/* Show confirmation message after an order succeeds */}
        {confirmedOrder && (
          <div className="order-success">
            Order #{confirmedOrder.id} confirmed for {confirmedOrder.studentName} (Pickup:{' '}
            {confirmedOrder.pickupTime}) — Total: ₹{confirmedOrder.totalPrice} [{confirmedOrder.status}]
          </div>
        )}
      </section>

      {/* Category navigation bar at the top for quick jumping */}
      <nav className="category-nav">
        {CATEGORIES.map((cat) => (
          <a key={cat.name} href={`#${cat.name}`} className="category-link">
            {cat.name}
          </a>
        ))}
      </nav>

      {loading && <p>Loading menu...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {/* Loop through each of the 8 categories and display them on ONE page */}
      {!loading &&
        !error &&
        CATEGORIES.map((cat) => {
          const categoryItems = menuItems.filter((item) => item.category === cat.name);
          const vegItems = categoryItems.filter((item) => item.food_type === 'VEG');
          const nonVegItems = categoryItems.filter((item) => item.food_type === 'NON_VEG');

          return (
            <section key={cat.name} id={cat.name} className="category-section">
              <h2 className="category-title">{cat.name}</h2>

              {cat.hasSubsections ? (
                <>
                  <h3 className="subsection-title">🟢 VEG</h3>
                  <MenuGrid items={vegItems} onAddToCart={addToCart} />

                  <h3 className="subsection-title">🔴 NON-VEG</h3>
                  <MenuGrid items={nonVegItems} onAddToCart={addToCart} />
                </>
              ) : (
                <MenuGrid items={categoryItems} onAddToCart={addToCart} />
              )}
            </section>
          );
        })}
    </div>
  );
}

export default App;