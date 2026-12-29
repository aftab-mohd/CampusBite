
import { useEffect, useRef, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import AIRecommendations from './pages/AIRecommendations';
import StudentLogin from './pages/StudentLogin';
import './App.css';
import { createCartCounter } from './utils/cartCounter';

const API_URL = import.meta.env.VITE_API_URL;

// RAZORPAY CHECKOUT TYPES
interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
  theme?: {
    color: string;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

// LOAD RAZORPAY CHECKOUT SCRIPT
function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

// MENU ITEM INTERFACE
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

// CART ITEM INTERFACE
interface CartItem extends MenuItem {
  quantity: number;
}

// PICKUP SLOT INTERFACE
interface PickupSlot {
  id: number;
  start_at: string;
  end_at: string;
  max_orders: number;
  booked_orders: number;
  remaining_orders: number;
}

// CONFIRMED ORDER INTERFACE
interface ConfirmedOrder {
  id: number;
  order_number?: string;
  status: string;
  total_amount_paise?: number;
  studentName: string;
  pickupTime: string;
}

// AI RECOMMENDATION INTERFACE
interface AIRecommendation {
  item_name: string;
  reason: string;
}

// FOOD CATEGORIES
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

// FORMAT PICKUP SLOT TIME
function formatSlotTime(dateString: string) {
  return new Date(dateString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// MENU GRID COMPONENT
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
        const isAvailable =
          item.availability_status === 'AVAILABLE';

        return (
          <div key={item.id} className="menu-card">
            <div>
              <div className="card-top">
                <h4 className="item-name">
                  {item.item_name}
                </h4>

                <span
                  title={
                    item.food_type === 'VEG'
                      ? 'Veg'
                      : 'Non-Veg'
                  }
                >
                  {item.food_type === 'VEG' ? '🟢' : '🔴'}
                </span>
              </div>

              <p className="item-desc">
                {item.description}
              </p>
            </div>

            <div>
              <div className="card-footer">
                <span className="item-price">
                  ₹{item.price}
                </span>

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

// CAMPUSBITE HOME PAGE
function HomePage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const cartActionCounter = useRef(createCartCounter());
  const [totalAddActions, setTotalAddActions] = useState(0);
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

  // AI FOOD RECOMMENDATION STATE
  const [aiStudentName, setAiStudentName] = useState('');
  const [aiPreferences, setAiPreferences] = useState('');

  const [aiRecommendations, setAiRecommendations] =
    useState<AIRecommendation[]>([]);

  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // GET AI FOOD RECOMMENDATIONS
  async function handleGetAIRecommendations(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setAiError('');
    setAiRecommendations([]);
    setAiExplanation('');

    if (!aiStudentName.trim() || !aiPreferences.trim()) {
      setAiError(
        'Please enter your name and food preferences.'
      );
      return;
    }

    setAiLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/ai/recommend`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            studentName: aiStudentName.trim(),
            preferences: aiPreferences.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            'Could not generate recommendations.'
        );
      }

      setAiRecommendations(data.recommendations || []);
      setAiExplanation(data.explanation || '');
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setAiLoading(false);
    }
  }

  // LOAD MENU AND PICKUP SLOTS
  useEffect(() => {
    async function loadMenu() {
      try {
        const response = await fetch(
          `${API_URL}/api/menu`
        );

        if (!response.ok) {
          throw new Error('Could not load menu');
        }

        const data: MenuItem[] = await response.json();

        setMenuItems(data);
      } catch {
        setError(
          'Could not load menu. Check whether the backend is running.'
        );
      } finally {
        setLoading(false);
      }
    }

    async function loadPickupSlots() {
      try {
        const response = await fetch(
          `${API_URL}/api/pickup-slots`
        );

        if (!response.ok) {
          throw new Error('Could not load pickup slots');
        }

        const data = await response.json();

        const availableSlots: PickupSlot[] =
          data.slots || [];

        setPickupSlots(availableSlots);

        if (availableSlots.length > 0) {
          setPickupSlotId(
            String(availableSlots[0].id)
          );
        }
      } catch {
        setSlotsError(
          'Could not load pickup slots. Please refresh the page.'
        );
      } finally {
        setSlotsLoading(false);
      }
    }

    loadMenu();
    loadPickupSlots();
  }, []);

  // ADD FOOD TO CART
  function addToCart(item: MenuItem) {
    setTotalAddActions(cartActionCounter.current());
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
              }
            : cartItem
        );
      }

      return [
        ...prevCart,
        {
          ...item,
          quantity: 1,
        },
      ];
    });
  }

  // UPDATE CART QUANTITY
  function updateQuantity(id: number, change: number) {
    setCart((prevCart) =>
      prevCart
        .map((cartItem) =>
          cartItem.id === id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + change,
              }
            : cartItem
        )
        .filter(
          (cartItem) => cartItem.quantity > 0
        )
    );
  }

  // CALCULATE TOTAL ITEMS
  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // CALCULATE TOTAL PRICE
  const totalPrice = cart.reduce(
    (sum, item) =>
      sum + item.price * item.quantity,
    0
  );

  // PLACE ORDER AND OPEN RAZORPAY
  async function handlePlaceOrder(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setOrderError('');

    if (!studentName.trim()) {
      setOrderError('Please enter your name.');
      return;
    }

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
      // STEP 1: GET STUDENT AUTHENTICATION TOKEN

      const token = localStorage.getItem(
        'campusbite_token'
      );

      if (!token) {
        throw new Error(
          'Please login again. Authentication token not found.'
        );
      }

      // STEP 2: CREATE CAMPUSBITE ORDER

      const orderResponse = await fetch(
        `${API_URL}/api/orders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            slot_id: Number(pickupSlotId),
            items: cart.map((item) => ({
              id: item.id,
              quantity: item.quantity,
            })),
          }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(
          orderData.error ||
            orderData.message ||
            'Could not place order.'
        );
      }

      const order = orderData.order || orderData;

      // STEP 3: CREATE RAZORPAY PAYMENT ORDER

      const paymentResponse = await fetch(
        `${API_URL}/api/payments/create-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            order_id: order.id,
          }),
        }
      );

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(
          paymentData.error ||
            paymentData.message ||
            'Could not create payment.'
        );
      }

      // STEP 4: LOAD RAZORPAY CHECKOUT

      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error(
          'Could not load Razorpay Checkout.'
        );
      }

      const selectedSlot = pickupSlots.find(
        (slot) =>
          slot.id === Number(pickupSlotId)
      );

      const currentStudentName = studentName.trim();

      // STEP 5: OPEN RAZORPAY CHECKOUT

      const options: RazorpayOptions = {
        key: paymentData.key_id,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: 'CampusBite',
        description: 'Campus Cafe Pre-Order',
        order_id: paymentData.razorpay_order_id,

        // STEP 6: VERIFY PAYMENT
        handler: async (
          payment: RazorpayResponse
        ) => {
          try {
            const verifyResponse = await fetch(
              `${API_URL}/api/payments/verify`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  campusbite_order_id: order.id,
                  razorpay_order_id:
                    payment.razorpay_order_id,
                  razorpay_payment_id:
                    payment.razorpay_payment_id,
                  razorpay_signature:
                    payment.razorpay_signature,
                }),
              }
            );

            const verifyData =
              await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.error ||
                  verifyData.message ||
                  'Payment verification failed.'
              );
            }

            // STEP 7: CHANGE ORDER STATUS TO PLACED

            const statusResponse = await fetch(
              `${API_URL}/api/orders/${order.id}/status`,
              {
                method: 'PATCH',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  status: 'PLACED',
                }),
              }
            );

            const statusData =
              await statusResponse.json();

            if (!statusResponse.ok) {
              throw new Error(
                statusData.error ||
                  statusData.message ||
                  'Could not confirm the order.'
              );
            }

            // STEP 8: SHOW SUCCESSFUL ORDER

            setConfirmedOrder({
              id: order.id,
              order_number: order.order_number,
              status: 'PLACED',
              total_amount_paise:
                order.total_amount_paise,
              studentName: currentStudentName,
              pickupTime: selectedSlot
                ? `${formatSlotTime(
                    selectedSlot.start_at
                  )} - ${formatSlotTime(
                    selectedSlot.end_at
                  )}`
                : 'Selected slot',
            });

            setCart([]);
            setStudentName('');

            // STEP 9: REFRESH PICKUP SLOT CAPACITY

            const slotsResponse = await fetch(
              `${API_URL}/api/pickup-slots`
            );

            if (slotsResponse.ok) {
              const slotsData =
                await slotsResponse.json();

              const updatedSlots: PickupSlot[] =
                slotsData.slots || [];

              setPickupSlots(updatedSlots);

              if (
                !updatedSlots.some(
                  (slot) =>
                    slot.id === Number(pickupSlotId)
                )
              ) {
                setPickupSlotId(
                  updatedSlots.length > 0
                    ? String(updatedSlots[0].id)
                    : ''
                );
              }
            }
          } catch (error) {
            setOrderError(
              error instanceof Error
                ? error.message
                : 'Payment confirmation failed.'
            );
          }
        },

        modal: {
          ondismiss: () => {
            setOrderError(
              'Payment was not completed. Your order is still pending payment.'
            );
          },
        },

        theme: {
          color: '#2563eb',
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (error) {
      setOrderError(
        error instanceof Error
          ? error.message
          : 'Could not complete your order.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  // HOME PAGE UI
  return (
    <div className="page-container">
      <header className="cafe-header">
        <h1>CampusBite</h1>

        <p>
          Fresh campus cafe food — browse by category and pre-order!
        </p>

        <nav>
          <Link to="/">Home</Link>
          {' | '}
          <Link to="/ai-recommendations">
            AI Recommendations
          </Link>
          {' | '}
          <Link to="/login">Student Login</Link>
        </nav>
      </header>

      {/* AI FOOD RECOMMENDATION SECTION */}

      <section className="cart-box">
        <h2>🤖 AI Food Recommendations</h2>

        <p>
          Tell us what food you like, and our AI assistant
          will recommend suitable dishes from the available
          cafe menu.
        </p>

        <form
          className="order-form"
          onSubmit={handleGetAIRecommendations}
        >
          <input
            type="text"
            className="order-input"
            placeholder="Enter your name"
            value={aiStudentName}
            onChange={(e) =>
              setAiStudentName(e.target.value)
            }
            required
          />

          <textarea
            className="order-input"
            placeholder="Example: I want vegetarian food, something spicy, and suitable for lunch."
            value={aiPreferences}
            onChange={(e) =>
              setAiPreferences(e.target.value)
            }
            rows={4}
            required
          />

          <button
            type="submit"
            className="order-btn"
            disabled={aiLoading}
          >
            {aiLoading
              ? 'Getting Recommendations...'
              : 'Get AI Recommendations'}
          </button>
        </form>

        {aiError && (
          <p className="order-error">
            {aiError}
          </p>
        )}

        {aiExplanation && (
          <div className="order-success">
            <h3>AI Recommendation Results</h3>

            <p>{aiExplanation}</p>

            {aiRecommendations.length > 0 ? (
              <ul>
                {aiRecommendations.map(
                  (item, index) => (
                    <li
                      key={`${item.item_name}-${index}`}
                    >
                      <strong>
                        {item.item_name}
                      </strong>

                      <p>{item.reason}</p>
                    </li>
                  )
                )}
              </ul>
            ) : (
              <p>
                No suitable food recommendations were found.
              </p>
            )}
          </div>
        )}
      </section>

      {/* SHOPPING CART */}

      <section className="cart-box">
        <h2>Your Cart ({totalItems} items)</h2>
        <p>Total Add-to-Cart Actions: {totalAddActions}</p>

        {cart.length === 0 ? (
          <p>
            Your cart is empty. Click "Add to Cart" on any
            dish below!
          </p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item) => (
                <li
                  key={item.id}
                  className="cart-row"
                >
                  <span>
                    {item.food_type === 'VEG'
                      ? '🟢'
                      : '🔴'}{' '}
                    {item.item_name} — ₹
                    {item.price * item.quantity}
                  </span>

                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() =>
                        updateQuantity(item.id, -1)
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() =>
                        updateQuantity(item.id, 1)
                      }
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

            <form
              className="order-form"
              onSubmit={handlePlaceOrder}
            >
              <input
                type="text"
                className="order-input"
                placeholder="Your Name"
                value={studentName}
                onChange={(e) =>
                  setStudentName(e.target.value)
                }
                required
              />

              <label htmlFor="pickup-slot">
                Select your pickup slot:
              </label>

              {slotsLoading ? (
                <p>Loading pickup slots...</p>
              ) : slotsError ? (
                <p className="order-error">
                  {slotsError}
                </p>
              ) : pickupSlots.length === 0 ? (
                <p>
                  No pickup slots are currently available.
                </p>
              ) : (
                <select
                  id="pickup-slot"
                  className="order-input"
                  value={pickupSlotId}
                  onChange={(e) =>
                    setPickupSlotId(e.target.value)
                  }
                  required
                >
                  {pickupSlots.map((slot) => (
                    <option
                      key={slot.id}
                      value={slot.id}
                    >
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
                {submitting
                  ? 'Processing...'
                  : 'Place Pre-Order & Pay'}
              </button>
            </form>

            {orderError && (
              <p className="order-error">
                {orderError}
              </p>
            )}
          </>
        )}

        {/* ORDER CONFIRMATION */}

        {confirmedOrder && (
          <div className="order-success">
            <h3>Order Confirmed Successfully!</h3>

            <p>
              Order ID:{' '}
              {confirmedOrder.order_number ||
                confirmedOrder.id}
            </p>

            <p>
              Student: {confirmedOrder.studentName}
            </p>

            <p>
              Pickup: {confirmedOrder.pickupTime}
            </p>

            <p>
              Total: ₹
              {confirmedOrder.total_amount_paise !==
              undefined
                ? (
                    confirmedOrder.total_amount_paise /
                    100
                  ).toFixed(2)
                : totalPrice}
            </p>

            <p>
              Status: {confirmedOrder.status}
            </p>

            <p>
              Payment successful. Your order is confirmed!
            </p>
          </div>
        )}
      </section>

      {/* FOOD CATEGORY NAVIGATION */}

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

      {/* MENU LOADING AND ERROR */}

      {loading && <p>Loading menu...</p>}

      {error && (
        <p style={{ color: 'red' }}>
          {error}
        </p>
      )}

      {/* FOOD MENU */}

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
              <h2 className="category-title">
                {cat.name}
              </h2>

              {cat.hasSubsections ? (
                <>
                  <h3 className="subsection-title">
                    🟢 VEG
                  </h3>

                  <MenuGrid
                    items={vegItems}
                    onAddToCart={addToCart}
                  />

                  <h3 className="subsection-title">
                    🔴 NON-VEG
                  </h3>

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

// REACT ROUTER
function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<StudentLogin />}
      />

      <Route
        path="/"
        element={<HomePage />}
      />

      <Route
        path="/ai-recommendations"
        element={<AIRecommendations />}
      />
    </Routes>
  );
}

export default App;
