
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "./CartContext";

function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartCount, clearCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [orderId, setOrderId] = useState("");

  const token = localStorage.getItem("shopkartToken");

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/auth/addresses",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const addressList =
          response.data.addresses ||
          response.data.user?.address ||
          response.data.user?.addresses ||
          [];

        setAddresses(addressList);

        if (addressList.length > 0) {
          setSelectedAddress(addressList[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Addresses load nahi ho paaye."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, [token, navigate]);

  // PLACE ORDER
  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setError("Please select a delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (paymentMethod !== "COD") {
      setError("Online payment abhi available nahi hai.");
      return;
    }

    try {
      setPlacingOrder(true);
      setError("");

      const response = await axios.post(
        "http://localhost:5000/api/orders/place",
        {
          addressId: selectedAddress,
          paymentMethod: "COD",
          items: cartItems.map((item) => ({
            productId: item._id,
            quantity: item.quantity
          }))
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setOrderId(response.data.order._id);
        setSuccess("Your order has been placed successfully!");

        clearCart();
      } else {
        setError(response.data.message || "Order place nahi hua.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Order place karte waqt error aaya."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // ORDER SUCCESS SCREEN
  if (success) {
    return (
      <div className="container py-5 text-center">
        <div className="card shadow-sm border-0 mx-auto p-4" style={{ maxWidth: "550px" }}>
          <div className="display-1 text-success">✓</div>

          <h2 className="fw-bold text-success mt-3">
            Order Placed Successfully!
          </h2>

          <p className="text-muted mt-3">
            Thank you for shopping with ShopKart.
            Your order has been received.
          </p>

          <p>
            <strong>Order ID:</strong> {orderId}
          </p>

          <p className="text-success fw-semibold">
            Payment Method: Cash on Delivery
          </p>

          <button
            className="btn btn-primary mt-3"
            onClick={() => navigate("/")}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container text-center py-5">
        <h3>Your Cart is Empty!</h3>
        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate("/")}
        >
          Shop Now
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading Checkout...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Checkout 🛒</h2>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-3">
                1. Delivery Address
              </h4>

              {addresses.length === 0 ? (
                <div>
                  <p>No saved address found.</p>
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => navigate("/account")}
                  >
                    Add Delivery Address
                  </button>
                </div>
              ) : (
                addresses.map((address) => (
                  <div
                    className="border rounded p-3 mb-3"
                    key={address._id}
                  >
                    <label className="d-flex gap-2">
                      <input
                        type="radio"
                        name="deliveryAddress"
                        checked={selectedAddress === address._id}
                        onChange={() =>
                          setSelectedAddress(address._id)
                        }
                      />

                      <span>
                        <strong>{address.fullName}</strong>
                        <br />
                        {address.phone}
                        <br />
                        {address.street}, {address.city},
                        {address.state} - {address.pincode}
                      </span>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-3">
                2. Payment Method
              </h4>

              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="radio"
                  name="payment"
                  id="cod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                />

                <label className="form-check-label" htmlFor="cod">
                  Cash on Delivery (COD)
                </label>
              </div>

              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="payment"
                  id="online"
                  value="ONLINE"
                  checked={paymentMethod === "ONLINE"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                />

                <label className="form-check-label" htmlFor="online">
                  Online Payment (Coming Soon)
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-4">
                Order Summary
              </h4>

              {cartItems.map((item) => (
                <div
                  className="d-flex justify-content-between mb-3"
                  key={item._id}
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>

                  <strong>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}

              <hr />

              <div className="d-flex justify-content-between mb-3">
                <span>Total Items</span>
                <strong>{cartCount}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Delivery</span>
                <strong className="text-success">FREE</strong>
              </div>

              <hr />

              <div className="d-flex justify-content-between mb-4">
                <h5>Total Amount</h5>

                <h5 className="text-success">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </h5>
              </div>

              <button
                className="btn btn-primary btn-lg w-100"
                disabled={
                  !selectedAddress ||
                  paymentMethod === "ONLINE" ||
                  placingOrder
                }
                onClick={handlePlaceOrder}
              >
                {placingOrder ? "Placing Order..." : "Place Order"}
              </button>

              {paymentMethod === "ONLINE" && (
                <p className="text-warning small mt-2">
                  Online payment abhi available nahi hai.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
