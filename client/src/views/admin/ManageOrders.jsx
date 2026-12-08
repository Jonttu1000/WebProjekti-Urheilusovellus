import { useState, useEffect } from "react";
import { getOrders, shipOrder } from "../../services/adminOrderApi.js";
import OrderRow from "../../components/admin/OrderRow.jsx";

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  //Haetaan tilauset
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getOrders();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  //Lähetetään tilaus ja päivitetään lista
  const handleShipOrder = async (orderId) => {
    setMessage(null);
    setError(null);

    try {
      await shipOrder(orderId);

      const updatedOrders = await getOrders();
      setOrders(updatedOrders);
      setMessage(`Order ${orderId} has been shipped successfully.`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Manage Orders</h1>
          <p>Manage and dispatch customer orders.</p>
        </div>
      </header>

      {message && (
        <p className="admin-page__status" role="status">
          {message}
        </p>
      )}

      {error && <p role="alert">{error}</p>}

      <section className="admin-data-list admin-content-card">
        <header className="admin-list-header">
          <h2>All Orders</h2>
        </header>

        {loading ? (
          <p>Loading orders...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Pickup Point</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onShip={handleShipOrder}
                  />
                ))}
              </tbody>
            </table>

            {!error && orders.length === 0 && <p>No orders found.</p>}
          </div>
        )}
      </section>
    </section>
  );
};

export default ManageOrders;