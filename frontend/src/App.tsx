
import { useEffect, useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL;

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

interface CartItem extends MenuItem {
  quantity: number;
}

interface PickupSlot {
  id: number;
  start_at: string;
  end_at: string;
  max_orders: number;
  booked_orders: number;
  remaining_orders: number;
}

interface ConfirmedOrder {
  id: number;
  order_number?: string;
  status: string;
  total_amount_paise?: number;
  studentName: string;
  pickupTime: string;
}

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

function formatSlotTime(dateString: string) {
  return new Date(dateString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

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
                <span title={item.food_type === 'VEG' ? 'Veg' : 'Non-Veg'}>
                  {item.food_type === 'VEG' ? '🟢' : '🔴'}
                </span>
              </div>

              <p className="item-desc">{item.description}</p>
            </div>

            <div>
              <div className="card-footer">
                <span className="item-price">₹{item.price}</span>
                <span className="prep-time">
                  {item.preparation_time} min
                </span>
              </div>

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
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pickupSlots, setPickupSlots] = useState<PickupSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState('');

  const [studentName, setStudentName] = useState('');
  const [pickupSlotId, setPickupSlotId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] =
    useState<ConfirmedOrder | null>(null);

  // Load menu and available pickup slots when the page opens.
  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch(`${API_URL}/api/menu`);

        if (!response.ok) {
          throw new Error('Could not load menu');
        }

        const data: MenuItem[] = await response.json();
        setMenuItems(data);
      } catch {
        setError('Could not load menu. Check whether the backend is running.');
      } finally {
        setLoading(false);
      }
    }

    async function loadPickupSlots() {
      try {
        const response = await fetch(`${API_URL}/api/pickup-slots`);

        if (!response.ok) {
          throw new Error('Could not load pickup slots');
        }

        const data = await response.json();
        const availableSlots: PickupSlot[] = data.slots || [];

        setPickupSlots(availableSlots);

        if (availableSlots.length > 0) {
          setPickupSlotId(String(availableSlots[0].id));
        }
      } catch {
        setSlotsError('Could not load pickup slots. Please refresh the page.');
      } finally {
        setSlotsLoading(false);
      }
    }

    loadMenu();
    loadPickupSlots();
  }, []);

  function addToCart(item: MenuItem) {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [...prevCart, { ...item, quantity: 1 }];
    });
  }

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

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Send the order with the selected pickup slot ID.
  async function handlePlaceOrder(event: React.FormEvent) {
    event.preventDefault();
    setOrderError('');

    if (!pickupSlotId) {
      setOrderError('Please select a pickup slot.');
      return;
    }

    if (cart.length === 0) {
      setOrderError('Your cart is empty.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slot_id: Number(pickupSlotId),
          items: cart.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setOrderError(data.error || 'Could not place pre-order.');
      } else {
        const order = data.order || data;

        const selectedSlot = pickupSlots.find(
          (slot) => slot.id === Number(pickupSlotId)
        );

        setConfirmedOrder({
          id: order.id,
          order_number: order.order_number,
          status: order.status,
          total_amount_paise: order.total_amount_paise,
          studentName: studentName.trim(),
          pickupTime: selectedSlot
            ? formatSlotTime(selectedSlot.start_at)
            : 'Selected slot',
        });

        setCart([]);
        setStudentName('');
        
        // Refresh slot capacity after a successful order.
        const slotsResponse = await fetch(
          `${API_URL}/api/pickup-slots`
        );

        if (slotsResponse.ok) {
          const slotsData = await slotsResponse.json();
          const updatedSlots: PickupSlot[] = slotsData.slots || [];
          setPickupSlots(updatedSlots);

          if (!updatedSlots.some(
            (slot) => slot.id === Number(pickupSlotId)
          )) {
            setPickupSlotId(
              updatedSlots.length > 0
                ? String(updatedSlots[0].id)
                : ''
            );
          }
        }
      }
    } catch {
      setOrderError('Could not reach the backend server on port 5000.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <header className="cafe-header">
        <h1>CampusBite</h1>
        <p>Fresh campus cafe food — browse by category and pre-order!</p>
      </header>

      <section className="cart-box">
        <h2>Your Cart ({totalItems} items)</h2>

        {cart.length === 0 ? (
          <p>Your cart is empty. Click "Add to Cart" on any dish below!</p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item) => (
                <li key={item.id} className="cart-row">
                  <span>
                    {item.food_type === 'VEG' ? '🟢' : '🔴'}{' '}
                    {item.item_name} — ₹{item.price * item.quantity}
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

            <div className="cart-total">
              Total: ₹{totalPrice}
            </div>

            <form className="order-form" onSubmit={handlePlaceOrder}>
              <input
                type="text"
                className="order-input"
                placeholder="Your Name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />

              <label htmlFor="pickup-slot">
                Select your pickup slot:
              </label>

              {slotsLoading ? (
                <p>Loading pickup slots...</p>
              ) : slotsError ? (
                <p className="order-error">{slotsError}</p>
              ) : pickupSlots.length === 0 ? (
                <p>No pickup slots are currently available.</p>
              ) : (
                <select
                  id="pickup-slot"
                  className="order-input"
                  value={pickupSlotId}
                  onChange={(e) => setPickupSlotId(e.target.value)}
                  required
                >
                  {pickupSlots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {formatSlotTime(slot.start_at)} -{' '}
                      {formatSlotTime(slot.end_at)} |{' '}
                      {slot.remaining_orders} spaces left
                    </option>
                  ))}
                </select>
              )}

              <button
                type="submit"
                className="order-btn"
                disabled={
                  submitting ||
                  slotsLoading ||
                  pickupSlots.length === 0 ||
                  !pickupSlotId
                }
              >
                {submitting ? 'Placing Order...' : 'Place Pre-Order'}
              </button>
            </form>

            {orderError && (
              <p className="order-error">{orderError}</p>
            )}
          </>
        )}

        {confirmedOrder && (
          <div className="order-success">
            <h3>Order Created Successfully!</h3>
            <p>Order ID: {confirmedOrder.order_number || confirmedOrder.id}</p>
            <p>Student: {confirmedOrder.studentName}</p>
            <p>Pickup: {confirmedOrder.pickupTime}</p>
            <p>
              Total: ₹
              {confirmedOrder.total_amount_paise !== undefined
                ? (confirmedOrder.total_amount_paise / 100).toFixed(2)
                : totalPrice}
            </p>
            <p>Status: {confirmedOrder.status}</p>
            <p>Payment is pending. Complete payment before the order is prepared.</p>
          </div>
        )}
      </section>

      <nav className="category-nav">
        {CATEGORIES.map((cat) => (
          <a
            key={cat.name}
            href={`#${cat.name}`}
            className="category-link"
          >
            {cat.name}
          </a>
        ))}
      </nav>

      {loading && <p>Loading menu...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading &&
        !error &&
        CATEGORIES.map((cat) => {
          const categoryItems = menuItems.filter(
            (item) => item.category === cat.name
          );

          const vegItems = categoryItems.filter(
            (item) => item.food_type === 'VEG'
          );

          const nonVegItems = categoryItems.filter(
            (item) => item.food_type === 'NON_VEG'
          );

          return (
            <section
              key={cat.name}
              id={cat.name}
              className="category-section"
            >
              <h2 className="category-title">{cat.name}</h2>

              {cat.hasSubsections ? (
                <>
                  <h3 className="subsection-title">🟢 VEG</h3>
                  <MenuGrid
                    items={vegItems}
                    onAddToCart={addToCart}
                  />

                  <h3 className="subsection-title">🔴 NON-VEG</h3>
                  <MenuGrid
                    items={nonVegItems}
                    onAddToCart={addToCart}
                  />
                </>
              ) : (
                <MenuGrid
                  items={categoryItems}
                  onAddToCart={addToCart}
                />
              )}
            </section>
          );
        })}
    </div>
  );
}

export default App;
