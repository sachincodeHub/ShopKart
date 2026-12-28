
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("shopkartToken");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/orders/myorders",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Orders load nahi ho paaye."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading Your Orders...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">My Orders 📦</h2>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {orders.length === 0 && !error ? (
        <div className="text-center py-5">
          <h4>No Orders Found!</h4>
          <p className="text-muted">
            You have not placed any orders yet.
          </p>

          <button
            className="btn btn-primary"
            onClick={() => navigate("/")}
          >
            Start Shopping
          </button>
        </div>
      ) : (
        orders.map((order) => (
          <div
            className="card shadow-sm border-0 mb-4"
            key={order._id}
          >
            <div className="card-body p-4">
              <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
                <div>
                  <h5 className="fw-bold">
                    Order #{order._id}
                  </h5>

                  <small className="text-muted">
                    Date:{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </small>
                </div>

                <span className="badge bg-success align-self-start p-2">
                  {order.orderStatus}
                </span>
              </div>

              <hr />

              {order.orderItems.map((item, index) => (
                <div
                  className="d-flex justify-content-between mb-3"
                  key={item._id || index}
                >
                  <div>
                    <strong>{item.name}</strong>
                    <p className="text-muted mb-0">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <strong>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}

              <hr />

              <div className="d-flex justify-content-between">
                <strong>Total Amount</strong>
                <strong className="text-success">
                  ₹{order.totalAmount.toLocaleString("en-IN")}
                </strong>
              </div>

              <p className="mt-3 mb-0">
                <strong>Payment:</strong> {order.paymentMethod}
              </p>

              <p className="mb-0">
                <strong>Payment Status:</strong> {order.paymentStatus}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default MyOrders;
