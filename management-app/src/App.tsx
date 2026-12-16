
import { useEffect, useState } from 'react'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

type Order = {
  id: number
  order_number: string
  source: string
  status: string
  total_amount_paise: number
  created_at: string
}

type MenuItem = {
  id: number
  item_name: string
  category: string
  food_type: string
  price: number
  availability_status: string
}

type OrderDetails = Order & {
  pickup_start: string | null
  pickup_end: string | null
  items: {
    menu_item_id: number
    item_name: string
    quantity: number
    unit_price_paise: number
    preparation_time: number
  }[]
}

type AIRecommendation = {
  _id: string
  studentName: string
  preferences: string
  recommendedFoods: string[]
  explanation: string
  createdAt: string
}

function App() {
  const [page, setPage] = useState('Dashboard')

  const [orders, setOrders] = useState<Order[]>([])
  const [menu, setMenu] = useState<MenuItem[]>([])

  const [selectedOrder, setSelectedOrder] =
    useState<OrderDetails | null>(null)

  const [detailsLoading, setDetailsLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [aiRecommendations, setAiRecommendations] =
    useState<AIRecommendation[]>([])

  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  async function loadOrders() {
    try {
      setError('')

      const response = await fetch(`${API}/api/orders`)

      if (!response.ok) {
        throw new Error('Could not load orders.')
      }

      const data = await response.json()

      setOrders(Array.isArray(data) ? data : data.orders || [])
    } catch {
      setError('Could not connect to the CampusBite server.')
    } finally {
      setLoading(false)
    }
  }

  async function loadMenu() {
    try {
      setError('')

      const response = await fetch(`${API}/api/menu`)

      if (!response.ok) {
        throw new Error('Could not load menu.')
      }

      const data = await response.json()

      setMenu(Array.isArray(data) ? data : data.menu || [])
    } catch {
      setError('Could not load food items.')
    }
  }

  async function loadAIRecommendations() {
    try {
      setAiLoading(true)
      setAiError('')

      const response = await fetch(
        `${API}/api/ai/recommendations`
      )

      if (!response.ok) {
        throw new Error('Could not fetch AI recommendations.')
      }

      const data = await response.json()

      setAiRecommendations(
        Array.isArray(data.recommendations)
          ? data.recommendations
          : []
      )
    } catch {
      setAiError('Could not load AI recommendations.')
    } finally {
      setAiLoading(false)
    }
  }

  async function viewOrderDetails(id: number) {
    try {
      setDetailsLoading(true)

      const response = await fetch(`${API}/api/orders/${id}`)
      const data = await response.json()

      if (!response.ok) {
        alert(data.error || 'Could not load order details.')
        return
      }

      setSelectedOrder(data.order || data)
    } catch {
      alert('Could not connect to the server.')
    } finally {
      setDetailsLoading(false)
    }
  }

  async function updateStatus(id: number, status: string) {
    try {
      const response = await fetch(
        `${API}/api/orders/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || 'Could not update order.')
        return
      }

      await loadOrders()
    } catch {
      alert('Could not connect to the server.')
    }
  }

  async function updateAvailability(id: number, status: string) {
    try {
      const response = await fetch(
        `${API}/api/menu/${id}/availability`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            availability_status: status,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || 'Could not update availability.')
        return
      }

      await loadMenu()

      alert('Food availability updated successfully!')
    } catch {
      alert('Could not connect to the server.')
    }
  }

  useEffect(() => {
    loadOrders()
    loadMenu()
    loadAIRecommendations()
  }, [])

  const pending = orders.filter(
    order => order.status === 'PLACED'
  ).length

  const preparing = orders.filter(
    order => order.status === 'PREPARING'
  ).length

  const ready = orders.filter(
    order => order.status === 'READY'
  ).length

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>CampusBite</h2>

        <p className="sidebar-subtitle">
          Cafe Management
        </p>

        <div
          className={`nav-item ${
            page === 'Dashboard' ? 'active' : ''
          }`}
          onClick={() => setPage('Dashboard')}
        >
          Dashboard
        </div>

        <div
          className={`nav-item ${
            page === 'Orders' ? 'active' : ''
          }`}
          onClick={() => setPage('Orders')}
        >
          Orders
        </div>

        <div
          className={`nav-item ${
            page === 'Food Availability' ? 'active' : ''
          }`}
          onClick={() => setPage('Food Availability')}
        >
          Food Availability
        </div>

        <div
          className={`nav-item ${
            page === 'AI Recommendations' ? 'active' : ''
          }`}
          onClick={() => setPage('AI Recommendations')}
        >
          AI Recommendations
        </div>

        <div className="sidebar-footer">
          Management Panel
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p>Manage your cafe pre-orders</p>
          </div>

          <button
            onClick={() => {
              if (page === 'Food Availability') {
                loadMenu()
              } else if (page === 'AI Recommendations') {
                loadAIRecommendations()
              } else {
                loadOrders()
              }
            }}
          >
            Refresh
          </button>
        </header>

        {/* DASHBOARD */}

        {page === 'Dashboard' && (
          <>
            <section className="stats">
              <div className="stat-card">
                <p>New Orders</p>
                <h2>{pending}</h2>
              </div>

              <div className="stat-card">
                <p>Preparing</p>
                <h2>{preparing}</h2>
              </div>

              <div className="stat-card">
                <p>Ready for Pickup</p>
                <h2>{ready}</h2>
              </div>

              <div className="stat-card">
                <p>Total Orders</p>
                <h2>{orders.length}</h2>
              </div>
            </section>

            <section className="orders-section">
              <h2>Customer Orders</h2>

              {loading && <p>Loading orders...</p>}

              {error && (
                <p className="error">{error}</p>
              )}

              {!loading && !error && orders.length === 0 && (
                <p>No orders found.</p>
              )}

              {!loading && orders.length > 0 && (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Order Number</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Details</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>

                          <td>{order.order_number}</td>

                          <td>{order.source}</td>

                          <td>
                            ₹{(
                              order.total_amount_paise / 100
                            ).toFixed(2)}
                          </td>

                          <td>
                            <span
                              className={`status ${order.status.toLowerCase()}`}
                            >
                              {order.status.replaceAll('_', ' ')}
                            </span>
                          </td>

                          <td>
                            <button
                              onClick={() =>
                                viewOrderDetails(order.id)
                              }
                            >
                              View Details
                            </button>
                          </td>

                          <td>
                            {order.status === 'PLACED' && (
                              <button
                                onClick={() =>
                                  updateStatus(
                                    order.id,
                                    'ACCEPTED'
                                  )
                                }
                              >
                                Accept
                              </button>
                            )}

                            {order.status === 'ACCEPTED' && (
                              <button
                                onClick={() =>
                                  updateStatus(
                                    order.id,
                                    'PREPARING'
                                  )
                                }
                              >
                                Start Preparing
                              </button>
                            )}

                            {order.status === 'PREPARING' && (
                              <button
                                onClick={() =>
                                  updateStatus(
                                    order.id,
                                    'READY'
                                  )
                                }
                              >
                                Mark Ready
                              </button>
                            )}

                            {order.status === 'READY' && (
                              <button
                                onClick={() =>
                                  updateStatus(
                                    order.id,
                                    'COLLECTED'
                                  )
                                }
                              >
                                Mark Collected
                              </button>
                            )}

                            {order.status === 'PENDING_PAYMENT' && (
                              <span>Payment Pending</span>
                            )}

                            {[
                              'COLLECTED',
                              'CANCELLED',
                            ].includes(order.status) && (
                              <span>Completed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* ORDERS */}

        {page === 'Orders' && (
          <section className="orders-section">
            <h2>All Customer Orders</h2>

            <p>
              Use the Dashboard page to view and update order statuses.
            </p>

            <button onClick={loadOrders}>
              Refresh Orders
            </button>

            <p>Total orders: {orders.length}</p>
          </section>
        )}

        {/* AI RECOMMENDATIONS */}

        {page === 'AI Recommendations' && (
          <section className="orders-section">
            <h2>Student AI Recommendations</h2>

            <p>
              View food recommendations generated by Gemini
              based on student preferences.
            </p>

            <button
              onClick={loadAIRecommendations}
              disabled={aiLoading}
            >
              {aiLoading
                ? 'Loading...'
                : 'Refresh Recommendations'}
            </button>

            {aiLoading && (
              <p>Loading AI recommendations...</p>
            )}

            {aiError && (
              <p className="error">{aiError}</p>
            )}

            {!aiLoading &&
              !aiError &&
              aiRecommendations.length === 0 && (
                <p>No AI recommendations found yet.</p>
              )}

            {!aiLoading &&
              aiRecommendations.length > 0 && (
                <div>
                  <h3>
                    Total recommendations: {aiRecommendations.length}
                  </h3>

                  {aiRecommendations.map(recommendation => (
                    <div
                      key={recommendation._id}
                      className="stat-card"
                      style={{
                        marginTop: '15px',
                        padding: '20px',
                      }}
                    >
                      <h3>
                        Student: {recommendation.studentName}
                      </h3>

                      <p>
                        <strong>Preferences:</strong>{' '}
                        {recommendation.preferences}
                      </p>

                      <p>
                        <strong>AI Explanation:</strong>{' '}
                        {recommendation.explanation}
                      </p>

                      <h4>Recommended Foods</h4>

                      <ul>
                        {recommendation.recommendedFoods.map(
                          (food, index) => (
                            <li key={index}>{food}</li>
                          )
                        )}
                      </ul>

                      <p>
                        <strong>Requested:</strong>{' '}
                        {new Date(
                          recommendation.createdAt
                        ).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
          </section>
        )}

        {/* FOOD AVAILABILITY */}

        {page === 'Food Availability' && (
          <section className="orders-section">
            <h2>Manage Food Availability</h2>

            {error && (
              <p className="error">{error}</p>
            )}

            {menu.length === 0 && !error && (
              <p>Loading food items...</p>
            )}

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Food Item</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {menu.map(item => (
                    <tr key={item.id}>
                      <td>{item.item_name}</td>

                      <td>{item.category}</td>

                      <td>{item.food_type}</td>

                      <td>
                        ₹{Number(item.price).toFixed(2)}
                      </td>

                      <td>
                        <span
                          className={`status ${
                            item.availability_status === 'AVAILABLE'
                              ? 'ready'
                              : 'pending_payment'
                          }`}
                        >
                          {item.availability_status}
                        </span>
                      </td>

                      <td>
                        <button
                          onClick={() =>
                            updateAvailability(
                              item.id,
                              item.availability_status === 'AVAILABLE'
                                ? 'UNAVAILABLE'
                                : 'AVAILABLE'
                            )
                          }
                        >
                          {item.availability_status === 'AVAILABLE'
                            ? 'Mark Unavailable'
                            : 'Mark Available'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ORDER DETAILS MODAL */}

        {selectedOrder && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '20px',
              zIndex: 1000,
            }}
          >
            <div
              style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                width: '100%',
                maxWidth: '600px',
                maxHeight: '80vh',
                overflowY: 'auto',
              }}
            >
              <h2>Order Details</h2>

              <p>
                <strong>Order:</strong>{' '}
                {selectedOrder.order_number}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                {selectedOrder.status}
              </p>

              <p>
                <strong>Order Placed:</strong>{' '}
                {new Date(
                  selectedOrder.created_at
                ).toLocaleString('en-IN')}
              </p>

              <p>
                <strong>Pickup Start:</strong>{' '}
                {selectedOrder.pickup_start
                  ? new Date(
                      selectedOrder.pickup_start
                    ).toLocaleString('en-IN')
                  : 'Not assigned'}
              </p>

              <p>
                <strong>Pickup End:</strong>{' '}
                {selectedOrder.pickup_end
                  ? new Date(
                      selectedOrder.pickup_end
                    ).toLocaleString('en-IN')
                  : 'Not assigned'}
              </p>

              <h3>Food Items</h3>

              {selectedOrder.items?.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid #ddd',
                  }}
                >
                  <strong>{item.item_name}</strong>

                  <p>Quantity: {item.quantity}</p>

                  <p>
                    Price: ₹{(
                      item.unit_price_paise / 100
                    ).toFixed(2)}
                  </p>

                  <p>
                    Preparation time: {item.preparation_time} minutes
                  </p>
                </div>
              ))}

              <h3>
                Total: ₹{(
                  selectedOrder.total_amount_paise / 100
                ).toFixed(2)}
              </h3>

              <button
                onClick={() => setSelectedOrder(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        )}

        {detailsLoading && (
          <p style={{ padding: '15px' }}>
            Loading order details...
          </p>
        )}
      </main>
    </div>
  )
}

export default App
